/**
 * Browser Officials path — works on Firebase Hosting without Blaze Cloud Functions.
 *
 * Spec (CA school boards): resolve address → local district + county board, pull people from
 * official pages (via CORS relay / Archive when needed), show name / role / website.
 */

import { queryDivisionsByAddress } from "./civicApi";
import {
  loadCaEducationPack,
  parseStreetLine,
  preferQueryZip,
  resolveCaSchoolDistrictsFromCde,
} from "./californiaEducation";
import { loadCaOfficialsPack, officialsFromCaPack } from "./caOfficialsPack";
import { fetchJsonWithCors, withDeadline } from "./corsFetch";
import {
  fetchCityOfficialsLive,
  fetchCountyEducationBoardLive,
  fetchCountyOfficialsLive,
  fetchGovernorLive,
  fetchSchoolBoardLive,
  type LiveRosterPerson,
} from "./liveOfficialRosters";
import type { LocalGeography } from "./localGeography";
import type { LocalOfficial, LocalOfficialsResult } from "./localOfficialsLookup";
import { stateNameFromCode } from "./usStates";

async function fetchJson<T>(url: string, opts?: { forceProxy?: boolean }): Promise<T | null> {
  return fetchJsonWithCors<T>(url, opts);
}

async function geocodeNominatim(address: string): Promise<LocalGeography | null> {
  const url =
    `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}` +
    `&format=json&addressdetails=1&limit=1`;
  const rows = await fetchJson<
    Array<{
      lat?: string;
      lon?: string;
      address?: Record<string, string>;
    }>
  >(url);
  const hit = rows?.[0];
  if (!hit?.address) return null;
  const a = hit.address;
  const city = a.city || a.town || a.village || a.municipality || a.suburb || "";
  const county = (a.county || "").replace(/\s+County$/i, "");
  let state =
    (a["ISO3166-2-lvl4"] || a["ISO3166-2-lvl5"] || "").split("-")[1]?.toUpperCase() || "";
  if (!state && a.state) {
    if (a.state.length === 2) state = a.state.toUpperCase();
    else if (/california/i.test(a.state)) state = "CA";
  }
  if (!state) state = "CA";
  const zip = (a.postcode || "").replace(/\D/g, "").slice(0, 5);
  if (!city) return null;
  return {
    query: address,
    city,
    county,
    state,
    zip,
    lat: hit.lat ? Number(hit.lat) : null,
    lng: hit.lon ? Number(hit.lon) : null,
    schoolDistricts: [],
    placeName: city,
    countyName: county ? `${county} County` : undefined,
    stateName: a.state,
    ocdIds: [],
    sources: ["OpenStreetMap Nominatim"],
  };
}

async function attachCensusSchools(geo: LocalGeography): Promise<void> {
  const mapFromGeographies = (
    g: Record<string, Array<{ NAME?: string; GEOID?: string; BASENAME?: string }>>,
  ) => {
    const map = (layer: string, kind: "unified" | "elementary" | "secondary") =>
      (g[layer] || [])
        .map((r) => ({
          name: (r.NAME || r.BASENAME || "").trim(),
          geoid: (r.GEOID || "").trim(),
          kind,
        }))
        .filter((r) => r.name.length > 2);
    const schools = [
      ...map("Unified School Districts", "unified"),
      ...map("Elementary School Districts", "elementary"),
      ...map("Secondary School Districts", "secondary"),
    ];
    const seen = new Set<string>();
    return schools.filter((s) => {
      const k = s.name.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  };

  let geographies: Record<string, Array<{ NAME?: string; GEOID?: string; BASENAME?: string }>> | null =
    null;

  if (geo.lat != null && geo.lng != null) {
    const coordUrl =
      `https://geocoding.geo.census.gov/geocoder/geographies/coordinates` +
      `?x=${geo.lng}&y=${geo.lat}&benchmark=Public_AR_Current&vintage=Current_Current&layers=all&format=json`;
    const data = await fetchJson<{
      result?: { geographies?: Record<string, Array<{ NAME?: string; GEOID?: string; BASENAME?: string }>> };
    }>(coordUrl, { forceProxy: typeof window !== "undefined" });
    geographies = data?.result?.geographies || null;
  }

  if (!geographies) {
    const address = [geo.line1, geo.city, geo.state, geo.zip].filter(Boolean).join(", ");
    const censusUrl =
      `https://geocoding.geo.census.gov/geocoder/geographies/onelineaddress` +
      `?address=${encodeURIComponent(address)}` +
      `&benchmark=Public_AR_Current&vintage=Current_Current&layers=all&format=json`;
    const data = await fetchJson<{
      result?: {
        addressMatches?: Array<{
          geographies?: Record<string, Array<{ NAME?: string; GEOID?: string; BASENAME?: string }>>;
        }>;
      };
    }>(censusUrl, { forceProxy: typeof window !== "undefined" });
    geographies = data?.result?.addressMatches?.[0]?.geographies || null;
  }

  if (!geographies) return;
  geo.schoolDistricts = mapFromGeographies(geographies);
  if (geo.schoolDistricts.length && !geo.sources.includes("U.S. Census Geocoder")) {
    geo.sources.push("U.S. Census Geocoder");
  }
  if (!geo.county) {
    const c = (geographies["Counties"]?.[0]?.NAME || "").replace(/\s+County$/i, "");
    if (c) {
      geo.county = c;
      geo.countyName = `${c} County`;
    }
  }
}

async function enrichWithCivic(geo: LocalGeography): Promise<LocalGeography> {
  try {
    const civic = await queryDivisionsByAddress(
      [geo.line1, geo.city, geo.state, geo.zip].filter(Boolean).join(", "),
    );
    const norm = civic.normalizedInput;
    if (norm?.city) geo.city = norm.city;
    if (norm?.state) geo.state = norm.state.toUpperCase().slice(0, 2);
    if (norm?.zip) geo.zip = norm.zip.replace(/\D/g, "").slice(0, 5);
    if (norm?.line1) geo.line1 = norm.line1;
    geo.ocdIds = Object.keys(civic.divisions || {});
    for (const [id, meta] of Object.entries(civic.divisions || {})) {
      const name = (meta.name || "").trim();
      if (/\/county:/.test(id) && name) {
        geo.county = name.replace(/\s+County$/i, "");
        geo.countyName = /county/i.test(name) ? name : `${name} County`;
      }
      if (/\/place:/.test(id) && name) geo.placeName = name.replace(/\s+city$/i, "");
    }
    if (!geo.sources.includes("Google Civic divisionsByAddress")) {
      geo.sources.push("Google Civic divisionsByAddress");
    }
  } catch {
    /* optional */
  }
  return geo;
}

function fromLive(
  row: LiveRosterPerson,
  scope: LocalOfficial["scope"],
  geo: LocalGeography,
  id: number,
  level: LocalOfficial["level"] = "Local",
): LocalOfficial {
  const cityLabel = geo.placeName || geo.city;
  return {
    id,
    name: row.name,
    title: row.title,
    office: row.office,
    level,
    phone: row.phone || "",
    email: row.email || "",
    address: `${cityLabel}, ${geo.state}${geo.zip ? ` ${geo.zip}` : ""}`,
    party: row.party || "Nonpartisan",
    termEnd: "Current term",
    photo: scope.startsWith("school") ? "🎓" : scope === "county" ? "🏛️" : scope === "state" ? "⭐" : "🏙️",
    website: row.website,
    regionLabel: scope.includes("county") ? geo.countyName || `${geo.county} County` : cityLabel,
    scope,
    source: row.source,
    verifiedAt: new Date().toISOString(),
  };
}

async function fetchCiviqState(geo: LocalGeography, idStart: number): Promise<LocalOfficial[]> {
  const params = new URLSearchParams({
    street: geo.line1 || "City Hall",
    city: geo.city,
    state: geo.state,
  });
  if (geo.zip) params.set("zip", geo.zip);
  const url = `https://civdotiq.org/api/state-legislators-by-address?${params}`;
  const data = await fetchJson<{
    legislators?: {
      senator?: Record<string, unknown> | Record<string, unknown>[];
      representative?: Record<string, unknown> | Record<string, unknown>[];
      senators?: Record<string, unknown>[];
      representatives?: Record<string, unknown>[];
    };
  }>(url, { forceProxy: typeof window !== "undefined" });
  if (!data?.legislators) return [];
  const legs = data.legislators;
  const people: Record<string, unknown>[] = [];
  const push = (v: unknown) => {
    if (!v) return;
    if (Array.isArray(v)) people.push(...v);
    else if (typeof v === "object") people.push(v as Record<string, unknown>);
  };
  push(legs.senator);
  push(legs.senators);
  push(legs.representative);
  push(legs.representatives);
  const out: LocalOfficial[] = [];
  let id = idStart;
  const seen = new Set<string>();
  for (const p of people) {
    const name = String(p.name || "").trim();
    if (!name || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    const chamber = String(p.chamber || "");
    const district = p.district != null ? String(p.district) : "";
    let title = `${stateNameFromCode(geo.state)} Legislator`;
    if (chamber === "upper") title = `${stateNameFromCode(geo.state)} State Senator`;
    if (chamber === "lower") {
      title =
        geo.state === "CA"
          ? `${stateNameFromCode(geo.state)} Assemblymember`
          : `${stateNameFromCode(geo.state)} State Representative`;
    }
    if (district) title += ` — District ${district}`;
    const oid = typeof p.id === "string" ? p.id : "";
    const website = oid.startsWith("ocd-person/")
      ? `https://openstates.org/person/${oid.replace("ocd-person/", "")}/`
      : undefined;
    out.push({
      id: id++,
      name,
      title,
      office: `${stateNameFromCode(geo.state)} Legislature`,
      level: "State",
      phone: "",
      email: String(p.email || ""),
      address: `${geo.city}, ${geo.state}${geo.zip ? ` ${geo.zip}` : ""}`,
      party: String(p.party || "Unknown"),
      termEnd: "Current term",
      photo: typeof p.photo_url === "string" ? p.photo_url : "🏛️",
      website,
      imageUrl: typeof p.photo_url === "string" ? p.photo_url : undefined,
      regionLabel: `${geo.city}, ${geo.state}`,
      scope: "state",
      source: "CIV.IQ / OpenStates (live)",
      verifiedAt: new Date().toISOString(),
    });
  }
  return out;
}

export async function lookupLocalOfficialsInBrowser(
  addressQuery: string,
): Promise<LocalOfficialsResult> {
  const q = addressQuery.trim().replace(/\s+/g, " ");
  if (q.length < 3) throw new Error("Enter a city or street address first.");

  let geo = await geocodeNominatim(q);
  if (!geo) {
    const m = q.match(/^([^,]+),\s*([A-Za-z]{2})\b/);
    if (m) {
      geo = {
        query: q,
        city: m[1].trim(),
        county: "",
        state: m[2].toUpperCase(),
        zip: (q.match(/\b(\d{5})\b/) || [])[1] || "",
        lat: null,
        lng: null,
        schoolDistricts: [],
        placeName: m[1].trim(),
        sources: ["Address text"],
        ocdIds: [],
      };
    }
  }
  if (!geo) throw new Error("Could not resolve that U.S. address. Try a full city or street address.");

  geo = await enrichWithCivic(geo);
  preferQueryZip(geo, q);
  if (!geo.line1) geo.line1 = parseStreetLine(q);
  await attachCensusSchools(geo);

  if (geo.state === "CA" && !geo.schoolDistricts.length) {
    const pack = await loadCaEducationPack();
    if (pack) {
      geo.schoolDistricts = resolveCaSchoolDistrictsFromCde(geo, pack);
      if (geo.schoolDistricts.length && !geo.sources.includes("California CDE directory")) {
        geo.sources.push("California CDE directory");
      }
    }
  }

  // California: primary path is the complete CA Officials Pack JSON (instant, accurate).
  if (geo.state === "CA") {
    const caPack = await loadCaOfficialsPack();
    if (caPack) {
      if (!geo.schoolDistricts.length) {
        const cityKey = (geo.placeName || geo.city).toLowerCase().trim();
        const mapped = caPack.cityToDistricts[cityKey] || [];
        if (mapped.length) {
          geo.schoolDistricts = mapped.slice(0, 2).map((name) => ({
            name: /school district/i.test(name) ? name : `${name} School District`,
            geoid: caPack.schoolDistricts[name]?.cd || "",
            kind: "unified" as const,
          }));
        }
      }

      const fromPack = officialsFromCaPack(caPack, geo);
      const all: LocalOfficial[] = [];
      let id = 70000;
      for (const row of fromPack.state) {
        all.push(fromLive(row, "state", geo, id++, "State"));
      }
      // State legislators remain address-specific (live OpenStates) — pack has statewide offices.
      const stateLegs = await withDeadline(
        fetchCiviqState(geo, 70500).catch(() => [] as LocalOfficial[]),
        6000,
        [],
      );
      all.push(...stateLegs);
      for (const row of fromPack.city) all.push(fromLive(row, "city", geo, id++));
      for (const row of fromPack.county) all.push(fromLive(row, "county", geo, id++));
      for (const row of fromPack.schoolCity) all.push(fromLive(row, "school-city", geo, id++));
      for (const row of fromPack.schoolCounty) all.push(fromLive(row, "school-county", geo, id++));

      // Fill any empty scopes with short live fetches (never hang).
      const have = new Set(all.map((o) => o.scope));
      const fillJobs: Array<Promise<void>> = [];
      if (!have.has("city")) {
        fillJobs.push(
          withDeadline(fetchCityOfficialsLive(geo).catch(() => [] as LiveRosterPerson[]), 5000, []).then(
            (rows) => {
              for (const row of rows) all.push(fromLive(row, "city", geo, id++));
            },
          ),
        );
      }
      if (!have.has("county")) {
        fillJobs.push(
          withDeadline(fetchCountyOfficialsLive(geo).catch(() => [] as LiveRosterPerson[]), 5000, []).then(
            (rows) => {
              for (const row of rows) all.push(fromLive(row, "county", geo, id++));
            },
          ),
        );
      }
      if (!have.has("school-city")) {
        fillJobs.push(
          withDeadline(fetchSchoolBoardLive(geo).catch(() => [] as LiveRosterPerson[]), 6000, []).then(
            (rows) => {
              for (const row of rows) all.push(fromLive(row, "school-city", geo, id++));
            },
          ),
        );
      }
      if (!have.has("school-county")) {
        fillJobs.push(
          withDeadline(
            fetchCountyEducationBoardLive(geo).catch(() => [] as LiveRosterPerson[]),
            6000,
            [],
          ).then((rows) => {
            for (const row of rows) all.push(fromLive(row, "school-county", geo, id++));
          }),
        );
      }
      if (!have.has("state") && !fromPack.state.length) {
        fillJobs.push(
          withDeadline(fetchGovernorLive(geo.state).catch(() => null), 4000, null).then((gov) => {
            if (gov) all.push(fromLive(gov, "state", geo, id++, "State"));
          }),
        );
      }
      await Promise.all(fillJobs);

      all.forEach((o, i) => {
        o.id = 70000 + i;
      });

      const sources = new Set([...geo.sources, ...fromPack.sources]);
      for (const o of all) sources.add(o.source);

      return {
        geography: geo,
        officials: all,
        verifiedAt: new Date().toISOString(),
        note: [
          `Geography: ${[geo.city, geo.county ? `${geo.county} County` : "", geo.state, geo.zip].filter(Boolean).join(", ")}`,
          geo.schoolDistricts.length
            ? `School districts: ${geo.schoolDistricts.map((s) => s.name).join("; ")}`
            : null,
          `Live sources: ${[...sources].join(" · ")}`,
        ]
          .filter(Boolean)
          .join(" · "),
      };
    }
  }

  const caPackEdu = geo.state === "CA" ? await loadCaEducationPack() : null;

  const emptyLive: LiveRosterPerson[] = [];
  const [city, county, governor, stateLegs, schoolCity, schoolCounty] = await withDeadline(
    Promise.all([
      fetchCityOfficialsLive(geo).catch(() => emptyLive),
      fetchCountyOfficialsLive(geo).catch(() => emptyLive),
      fetchGovernorLive(geo.state).catch(() => null),
      fetchCiviqState(geo, 70500).catch(() => [] as LocalOfficial[]),
      fetchSchoolBoardLive(geo).catch(() => emptyLive),
      fetchCountyEducationBoardLive(geo, caPackEdu).catch(() => emptyLive),
    ]),
    18000,
    [emptyLive, emptyLive, null, [] as LocalOfficial[], emptyLive, emptyLive],
  );

  const all: LocalOfficial[] = [];
  let id = 70000;
  if (governor) all.push(fromLive(governor, "state", geo, id++, "State"));
  all.push(...stateLegs);
  for (const row of city) all.push(fromLive(row, "city", geo, id++));
  for (const row of county) all.push(fromLive(row, "county", geo, id++));
  for (const row of schoolCity) all.push(fromLive(row, "school-city", geo, id++));
  for (const row of schoolCounty) all.push(fromLive(row, "school-county", geo, id++));

  // Never call Gemini here — officials come from live gov sources / CA JSON pack only.

  all.forEach((o, i) => {
    o.id = 70000 + i;
  });

  const sources = new Set(geo.sources);
  for (const o of all) sources.add(o.source);

  return {
    geography: geo,
    officials: all,
    verifiedAt: new Date().toISOString(),
    note: [
      `Geography: ${[geo.city, geo.county ? `${geo.county} County` : "", geo.state, geo.zip].filter(Boolean).join(", ")}`,
      geo.schoolDistricts.length
        ? `School districts: ${geo.schoolDistricts.map((s) => s.name).join("; ")}`
        : null,
      `Live sources: ${[...sources].join(" · ")}`,
    ]
      .filter(Boolean)
      .join(" · "),
  };
}
