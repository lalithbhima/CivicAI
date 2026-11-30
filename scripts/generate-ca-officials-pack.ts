/**
 * Generate complete California officials pack from live public sources.
 *
 * Sources:
 *  - Wikipedia (governor, county supervisors, city mayors)
 *  - Ballotpedia elections tables (school boards)
 *  - CDE directory (districts + counties)
 *  - CDE COE board URLs (county education boards)
 *  - Official .gov pages when reachable
 *
 * Usage: npx tsx scripts/generate-ca-officials-pack.ts
 * Optional: --cities-only | --counties-only | --schools-only | --resume
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  fetchCityOfficialsLive,
  fetchCountyEducationBoardLive,
  fetchCountyOfficialsLive,
  fetchGovernorLive,
  fetchSchoolBoardLive,
} from "../shared/liveOfficialRosters";
import type { LocalGeography } from "../shared/localGeography";
import type {
  CaOfficialsPack,
  CaPackCity,
  CaPackCounty,
  CaPackDistrict,
  CaPackOfficial,
} from "../shared/caOfficialsPack";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const outPath = path.join(root, "client/public/data/ca-officials-pack.json");
const UA =
  "Mozilla/5.0 (compatible; CivicAI/1.0; +https://civicai-31f76.web.app; civic-education)";

const args = new Set(process.argv.slice(2));
const citiesOnly = args.has("--cities-only");
const countiesOnly = args.has("--counties-only");
const schoolsOnly = args.has("--schools-only");
const resume = args.has("--resume");

async function fetchText(url: string, timeoutMs = 20000): Promise<string | null> {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "text/html,application/json" },
      signal: AbortSignal.timeout(timeoutMs),
      redirect: "follow",
    });
    if (!res.ok) return null;
    const t = await res.text();
    return t.length > 40 ? t : null;
  } catch {
    return null;
  }
}

function normKey(s: string): string {
  return s
    .toLowerCase()
    .replace(/\s+county$/i, "")
    .replace(/\s+city$/i, "")
    .replace(/†/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function districtKey(name: string): string {
  return name.replace(/\s+School District$/i, "").trim();
}

function geoBase(partial: Partial<LocalGeography> & { city: string; state: string }): LocalGeography {
  return {
    query: partial.query || `${partial.city}, CA`,
    line1: partial.line1,
    city: partial.city,
    county: partial.county || "",
    state: "CA",
    zip: partial.zip || "",
    lat: partial.lat ?? null,
    lng: partial.lng ?? null,
    schoolDistricts: partial.schoolDistricts || [],
    placeName: partial.placeName || partial.city,
    countyName: partial.countyName || (partial.county ? `${partial.county} County` : undefined),
    sources: partial.sources || ["CA pack generator"],
    ocdIds: [],
  };
}

function toPackOfficial(
  p: { name: string; title: string; office: string; website?: string; phone?: string; email?: string; party?: string; source: string },
  scope: CaPackOfficial["scope"],
): CaPackOfficial {
  return {
    name: p.name,
    title: p.title,
    office: p.office,
    website: p.website,
    phone: p.phone,
    email: p.email,
    party: p.party,
    source: p.source,
    scope,
  };
}

async function loadMunicipalities(): Promise<Array<{ name: string; county: string; type: string }>> {
  const json = await fetchText(
    "https://en.wikipedia.org/w/api.php?action=parse&page=List_of_municipalities_in_California&prop=text&format=json&formatversion=2",
    30000,
  );
  if (!json) throw new Error("Could not load CA municipalities list");
  const parsed = JSON.parse(json) as { parse?: { text?: string } };
  const html = parsed.parse?.text || "";
  const rows = [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)];
  const out: Array<{ name: string; county: string; type: string }> = [];
  const seen = new Set<string>();
  for (const row of rows) {
    const cells = [...row[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((c) =>
      c[1]
        .replace(/<[^>]+>/g, "")
        .replace(/†/g, "")
        .replace(/\s+/g, " ")
        .trim(),
    );
    if (cells.length < 3) continue;
    const name = cells[0];
    const type = cells[1];
    const county = cells[2];
    if (!name || /^(city|name|municipality)$/i.test(name)) continue;
    if (!/city|town/i.test(type)) continue;
    if (!county || /county|population/i.test(county) && county.length > 40) continue;
    // County column should look like a CA county name
    if (/\d/.test(county) || county.length > 30) continue;
    const key = normKey(name);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ name, county, type });
  }
  return out;
}

async function loadCdeDistricts(): Promise<
  Array<{ name: string; county: string; city: string; type: string; cd: string }>
> {
  const raw =
    (await fetchText("https://www.cde.ca.gov/schooldirectory/report?rid=dl2&tp=txt", 40000)) ||
    (await fs.readFile(path.join(root, "scripts/.cache-pubdistricts.txt"), "utf8").catch(() => ""));
  if (!raw) throw new Error("Could not load CDE districts");
  await fs.writeFile(path.join(root, "scripts/.cache-pubdistricts.txt"), raw);
  const lines = raw.split(/\r?\n/).slice(1);
  const out: Array<{ name: string; county: string; city: string; type: string; cd: string }> = [];
  for (const line of lines) {
    const p = line.split("\t");
    if (p.length < 21) continue;
    const cd = p[0]?.trim();
    const county = p[1]?.trim();
    const name = p[2]?.trim();
    const city = p[4]?.trim();
    const dtype = p[19]?.trim();
    const status = p[20]?.trim();
    if (!county || !name || status !== "Active") continue;
    if (/County Office of Education/i.test(name)) continue;
    if (!/(Unified|Elementary|High School|Secondary)/i.test(dtype)) continue;
    out.push({
      name,
      county,
      city,
      type: dtype.replace(/\s+School District$/i, " School District"),
      cd,
    });
  }
  return out;
}

async function loadCoeSites(): Promise<Record<string, { site: string; boardUrls: string[] }>> {
  try {
    const raw = await fs.readFile(path.join(root, "client/public/data/ca-coe-boards.json"), "utf8");
    return (JSON.parse(raw) as { counties: Record<string, { site: string; boardUrls: string[] }> })
      .counties;
  } catch {
    return {};
  }
}

async function mapPool<T, R>(
  items: T[],
  concurrency: number,
  fn: (item: T, index: number) => Promise<R>,
  label: string,
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  let done = 0;
  async function worker() {
    while (true) {
      const i = next++;
      if (i >= items.length) return;
      results[i] = await fn(items[i], i);
      done++;
      if (done % 10 === 0 || done === items.length) {
        console.log(`  ${label}: ${done}/${items.length}`);
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => worker()));
  return results;
}

async function withTimeout<T>(p: Promise<T>, ms: number, fallback: T): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((resolve) => setTimeout(() => resolve(fallback), ms)),
  ]);
}

async function emptyPack(): Promise<CaOfficialsPack> {
  return {
    generatedAt: new Date().toISOString(),
    version: 1,
    state: { code: "CA", name: "California", officials: [] },
    counties: {},
    cities: {},
    schoolDistricts: {},
    cityToDistricts: {},
    countyToDistricts: {},
    stats: {
      cities: 0,
      counties: 0,
      schoolDistricts: 0,
      citiesWithOfficials: 0,
      countiesWithSupervisors: 0,
      countiesWithEducationBoard: 0,
      districtsWithBoards: 0,
      totalOfficials: 0,
    },
  };
}

async function loadResume(): Promise<CaOfficialsPack | null> {
  if (!resume) return null;
  try {
    const raw = await fs.readFile(outPath, "utf8");
    return JSON.parse(raw) as CaOfficialsPack;
  } catch {
    return null;
  }
}

function computeStats(pack: CaOfficialsPack): CaOfficialsPack["stats"] {
  let total = pack.state.officials.length;
  let citiesWith = 0;
  let countiesWith = 0;
  let countiesEd = 0;
  let distsWith = 0;
  for (const c of Object.values(pack.cities)) {
    total += c.officials.length;
    if (c.officials.length) citiesWith++;
  }
  for (const c of Object.values(pack.counties)) {
    total += c.officials.length + c.educationBoard.length;
    if (c.officials.length) countiesWith++;
    if (c.educationBoard.length) countiesEd++;
  }
  for (const d of Object.values(pack.schoolDistricts)) {
    total += d.officials.length;
    if (d.officials.length) distsWith++;
  }
  return {
    cities: Object.keys(pack.cities).length,
    counties: Object.keys(pack.counties).length,
    schoolDistricts: Object.keys(pack.schoolDistricts).length,
    citiesWithOfficials: citiesWith,
    countiesWithSupervisors: countiesWith,
    countiesWithEducationBoard: countiesEd,
    districtsWithBoards: distsWith,
    totalOfficials: total,
  };
}

async function save(pack: CaOfficialsPack) {
  pack.generatedAt = new Date().toISOString();
  pack.stats = computeStats(pack);
  await fs.mkdir(path.dirname(outPath), { recursive: true });
  await fs.writeFile(outPath, JSON.stringify(pack, null, 2));
  console.log(
    `Saved ${outPath} — officials=${pack.stats.totalOfficials} cities=${pack.stats.citiesWithOfficials}/${pack.stats.cities} counties=${pack.stats.countiesWithSupervisors}/${pack.stats.counties} edBoards=${pack.stats.countiesWithEducationBoard} districts=${pack.stats.districtsWithBoards}/${pack.stats.schoolDistricts}`,
  );
}

async function main() {
  console.log("Loading CA municipalities, CDE districts, COE sites...");
  const [municipalities, districts, coeSites, prior] = await Promise.all([
    loadMunicipalities(),
    loadCdeDistricts(),
    loadCoeSites(),
    loadResume(),
  ]);
  // Merge legacy education rosters cache if present
  try {
    const legacyRaw = await fs.readFile(
      path.join(root, "client/public/data/ca-education-rosters.json"),
      "utf8",
    );
    const legacy = JSON.parse(legacyRaw) as {
      countyBoards?: Record<string, { officials: CaPackOfficial[]; fetchedAt: string }>;
      districtBoards?: Record<string, { officials: CaPackOfficial[]; fetchedAt: string }>;
    };
    if (prior) {
      for (const [county, rec] of Object.entries(legacy.countyBoards || {})) {
        const key = normKey(county);
        if (!prior.counties[key]?.educationBoard?.length && rec.officials?.length) {
          prior.counties[key] ||= { name: county, officials: [], educationBoard: [] };
          prior.counties[key].educationBoard = rec.officials.map((o) => ({
            ...o,
            scope: "school-county" as const,
          }));
        }
      }
      for (const [dist, rec] of Object.entries(legacy.districtBoards || {})) {
        const key = districtKey(dist);
        if (!prior.schoolDistricts[key]?.officials?.length && rec.officials?.length) {
          prior.schoolDistricts[key] ||= {
            name: dist,
            county: "",
            officials: [],
          };
          prior.schoolDistricts[key].officials = rec.officials.map((o) => ({
            ...o,
            scope: "school-city" as const,
          }));
        }
      }
    }
  } catch {
    /* no legacy file */
  }

  console.log(`Cities: ${municipalities.length}, Districts: ${districts.length}, COEs: ${Object.keys(coeSites).length}`);

  const pack = prior || (await emptyPack());

  // Indexes
  const cityToDistricts: Record<string, string[]> = {};
  const countyToDistricts: Record<string, string[]> = {};
  for (const d of districts) {
    const dk = districtKey(d.name);
    pack.schoolDistricts[dk] ||= {
      name: d.name,
      county: d.county,
      city: d.city,
      type: d.type,
      cd: d.cd,
      officials: pack.schoolDistricts[dk]?.officials || [],
    };
    const ck = normKey(d.city);
    const cok = normKey(d.county);
    if (ck) {
      cityToDistricts[ck] ||= [];
      if (!cityToDistricts[ck].includes(dk)) cityToDistricts[ck].push(dk);
    }
    if (cok) {
      countyToDistricts[cok] ||= [];
      if (!countyToDistricts[cok].includes(dk)) countyToDistricts[cok].push(dk);
    }
  }
  pack.cityToDistricts = cityToDistricts;
  pack.countyToDistricts = countyToDistricts;

  // Seed empty counties
  const countyNames = [
    ...new Set([
      ...municipalities.map((m) => m.county),
      ...districts.map((d) => d.county),
      ...Object.keys(coeSites),
    ]),
  ].sort();
  for (const county of countyNames) {
    const key = normKey(county);
    pack.counties[key] ||= {
      name: county.replace(/\s+County$/i, ""),
      officials: pack.counties[key]?.officials || [],
      educationBoard: pack.counties[key]?.educationBoard || [],
      educationWebsite: coeSites[county]?.site || coeSites[pack.counties[key]?.name || ""]?.site,
    };
  }

  // Seed cities
  for (const m of municipalities) {
    const key = normKey(m.name);
    pack.cities[key] ||= {
      name: m.name,
      county: m.county,
      type: m.type,
      officials: pack.cities[key]?.officials || [],
    };
  }

  // ——— STATE ———
  if (!citiesOnly && !countiesOnly && !schoolsOnly) {
    console.log("Fetching statewide officials...");
    const gov = await fetchGovernorLive("CA");
    const stateOfficials: CaPackOfficial[] = [];
    if (gov) stateOfficials.push(toPackOfficial(gov, "state"));
    // Lt. Governor from Wikipedia state page if present
    const wt = await fetchText(
      "https://en.wikipedia.org/w/api.php?action=parse&page=California&prop=wikitext&format=json&formatversion=2",
    );
    if (wt) {
      try {
        const text = (JSON.parse(wt) as { parse?: { wikitext?: string } }).parse?.wikitext || "";
        const lt = text.match(/\|\s*Lieutenant Governor\s*=\s*\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/i);
        if (lt?.[1]) {
          stateOfficials.push({
            name: lt[1].trim(),
            title: "Lieutenant Governor",
            office: "Office of the Lieutenant Governor — California",
            website: "https://ltg.ca.gov",
            source: "Wikipedia (live)",
            scope: "state",
          });
        }
      } catch {
        /* ignore */
      }
    }
    pack.state.officials = stateOfficials;
    await save(pack);
  }

  // ——— COUNTIES ———
  if (!citiesOnly && !schoolsOnly) {
    console.log("Fetching county supervisors + education boards...");
    await mapPool(countyNames, 4, async (county) => {
      const key = normKey(county);
      const existing = pack.counties[key];
      if (resume && existing?.officials?.length >= 3 && existing?.educationBoard?.length >= 3) {
        return null;
      }
      const geo = geoBase({
        city: county.replace(/\s+County$/i, ""),
        county: county.replace(/\s+County$/i, ""),
        countyName: /county$/i.test(county) ? county : `${county} County`,
        placeName: county.replace(/\s+County$/i, ""),
      });

      const [supervisors, edBoard] = await Promise.all([
        existing?.officials?.length >= 3
          ? Promise.resolve(existing.officials)
          : withTimeout(
              fetchCountyOfficialsLive(geo).then((rows) =>
                rows.map((r) => toPackOfficial(r, "county")),
              ),
              30000,
              existing?.officials || [],
            ),
        existing?.educationBoard?.length >= 3
          ? Promise.resolve(existing.educationBoard)
          : withTimeout(
              fetchCountyEducationBoardLive(geo).then((rows) =>
                rows.map((r) => toPackOfficial(r, "school-county")),
              ),
              50000,
              existing?.educationBoard || [],
            ),
      ]);

      pack.counties[key] = {
        name: geo.county,
        officials: supervisors,
        educationBoard: edBoard,
        educationWebsite:
          edBoard[0]?.website || existing?.educationWebsite || coeSites[county]?.site,
        website: supervisors[0]?.website || existing?.website,
        fetchedAt: new Date().toISOString(),
      };
      return null;
    }, "counties");
    await save(pack);
  }

  // ——— CITIES ———
  if (!countiesOnly && !schoolsOnly) {
    console.log("Fetching city officials (mayor / council)...");
    const cityList = municipalities;
    await mapPool(cityList, 4, async (m, i) => {
      const key = normKey(m.name);
      const existing = pack.cities[key];
      if (resume && existing?.officials?.length >= 1) return null;
      const geo = geoBase({
        city: m.name,
        county: m.county,
        placeName: m.name,
        countyName: `${m.county} County`,
      });
      const officials = await withTimeout(
        fetchCityOfficialsLive(geo).then((rows) => rows.map((r) => toPackOfficial(r, "city"))),
        50000,
        existing?.officials || [],
      );
      pack.cities[key] = {
        name: m.name,
        county: m.county,
        type: m.type,
        officials,
        website: officials[0]?.website || existing?.website,
        fetchedAt: new Date().toISOString(),
      };
      if ((i + 1) % 50 === 0) await save(pack);
      return null;
    }, "cities");
    await save(pack);
  }

  // ——— SCHOOL DISTRICTS ———
  // Prefer Unified first (most address-relevant), then others with city match
  if (!citiesOnly && !countiesOnly) {
    console.log("Fetching school district boards (Ballotpedia / official)...");
    const unified = districts.filter((d) => /unified/i.test(d.type));
    const others = districts.filter((d) => !/unified/i.test(d.type));
    // Cap others to keep runtime reasonable; unified first covers most CA addresses
    const schoolQueue = [...unified, ...others];

    await mapPool(schoolQueue, 3, async (d, i) => {
      const dk = districtKey(d.name);
      const existing = pack.schoolDistricts[dk];
      if (resume && existing?.officials?.length >= 3) return null;
      const geo = geoBase({
        city: d.city || d.county,
        county: d.county,
        placeName: d.city || d.name,
        schoolDistricts: [
          {
            name: /school district/i.test(d.name) ? d.name : `${d.name} School District`,
            geoid: d.cd,
            kind: /unified/i.test(d.type)
              ? "unified"
              : /elementary/i.test(d.type)
                ? "elementary"
                : "secondary",
          },
        ],
      });
      const officials = await withTimeout(
        fetchSchoolBoardLive(geo).then((rows) =>
          rows.map((r) => toPackOfficial(r, "school-city")),
        ),
        55000,
        existing?.officials || [],
      );
      pack.schoolDistricts[dk] = {
        name: d.name,
        county: d.county,
        city: d.city,
        type: d.type,
        cd: d.cd,
        officials,
        website: officials[0]?.website || existing?.website,
        fetchedAt: new Date().toISOString(),
      };
      if ((i + 1) % 25 === 0) await save(pack);
      return null;
    }, "schools");
    await save(pack);
  }

  pack.stats = computeStats(pack);
  await save(pack);
  console.log("Done.", pack.stats);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
