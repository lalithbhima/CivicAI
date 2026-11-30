import type { LocalGeography } from "./localGeography";

export interface CaDistrictRecord {
  name: string;
  type: string;
  city: string;
  cd: string;
}

export interface CaCoeRecord {
  site: string;
  boardUrls: string[];
}

export interface CaEducationPack {
  generatedAt: string;
  counties: Record<string, CaCoeRecord>;
  districtsByCounty: Record<string, CaDistrictRecord[]>;
}

export interface CaEducationRosterPerson {
  name: string;
  title: string;
  office: string;
  website?: string;
  source: string;
}

export interface CaEducationRosters {
  generatedAt: string;
  countyBoards: Record<
    string,
    { officials: CaEducationRosterPerson[]; sourceUrl: string; fetchedAt: string }
  >;
  districtBoards: Record<
    string,
    { officials: CaEducationRosterPerson[]; sourceUrl: string; fetchedAt: string }
  >;
}

let packPromise: Promise<CaEducationPack | null> | null = null;
let rostersPromise: Promise<CaEducationRosters | null> | null = null;

async function loadJson<T>(path: string): Promise<T | null> {
  try {
    if (typeof window === "undefined") {
      const fs = await import("node:fs/promises");
      const nodePath = await import("node:path");
      const { fileURLToPath } = await import("node:url");
      const root = nodePath.resolve(nodePath.dirname(fileURLToPath(import.meta.url)), "..");
      const file = nodePath.join(root, "client/public/data", nodePath.basename(path));
      const raw = await fs.readFile(file, "utf8");
      return JSON.parse(raw) as T;
    }
    const base = window.location?.origin || "";
    const url = `${base}${path}`;
    const res = await fetch(url, { cache: "force-cache", signal: AbortSignal.timeout(12000) });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function loadCaEducationPack(): Promise<CaEducationPack | null> {
  if (!packPromise) {
    packPromise = (async () => {
      const [boards, districts] = await Promise.all([
        loadJson<{ generatedAt: string; counties: Record<string, CaCoeRecord> }>(
          "/data/ca-coe-boards.json",
        ),
        loadJson<{ generatedAt: string; districtsByCounty: Record<string, CaDistrictRecord[]> }>(
          "/data/ca-districts-by-county.json",
        ),
      ]);
      if (!boards?.counties || !districts?.districtsByCounty) return null;
      return {
        generatedAt: boards.generatedAt || districts.generatedAt,
        counties: boards.counties,
        districtsByCounty: districts.districtsByCounty,
      };
    })();
  }
  return packPromise;
}

export async function loadCaEducationRosters(): Promise<CaEducationRosters | null> {
  if (!rostersPromise) {
    rostersPromise = loadJson<CaEducationRosters>("/data/ca-education-rosters.json");
  }
  return rostersPromise;
}

function cityToken(city: string): string {
  return city.toLowerCase().replace(/\s+/g, " ").trim();
}

/** When Census geocoder fails in the browser, infer likely CA school districts from CDE directory. */
export function resolveCaSchoolDistrictsFromCde(
  geo: LocalGeography,
  pack: CaEducationPack,
): LocalGeography["schoolDistricts"] {
  if (geo.state !== "CA" || geo.schoolDistricts.length) return geo.schoolDistricts;
  const county = geo.county?.trim();
  if (!county) return [];

  const candidates = pack.districtsByCounty[county] || [];
  if (!candidates.length) return [];

  const city = cityToken(geo.city || geo.placeName || "");
  const scored = candidates
    .map((d) => {
      let score = 0;
      const name = d.name.toLowerCase();
      const adminCity = cityToken(d.city || "");
      if (city && adminCity === city) score += 12;
      if (city && name.includes(city)) score += 10;
      if (/unified/i.test(d.type)) score += 3;
      if (/elementary/i.test(d.type)) score += 1;
      return { d, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  if (!scored.length) {
    const unified = candidates.filter((d) => /unified/i.test(d.type));
    if (unified.length === 1) {
      return [{ name: unified[0].name, geoid: unified[0].cd, kind: "unified" as const }];
    }
    return [];
  }

  const top = scored.slice(0, 3).map(({ d }) => ({
    name: d.name,
    geoid: d.cd,
    kind: (/unified/i.test(d.type)
      ? "unified"
      : /elementary/i.test(d.type)
        ? "elementary"
        : "secondary") as "unified" | "elementary" | "secondary",
  }));

  const seen = new Set<string>();
  return top.filter((s) => {
    const k = s.name.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export function coeBoardUrlsForCounty(
  pack: CaEducationPack,
  county: string,
): { site: string; boardUrls: string[] } | null {
  const key = county.replace(/\s+County$/i, "").trim();
  const rec = pack.counties[key];
  if (!rec?.site) return null;
  return rec;
}

export function preferQueryZip(geo: LocalGeography, query: string): void {
  const qZip = (query.match(/\b(\d{5})(?:-\d{4})?\b/) || [])[1];
  if (qZip) geo.zip = qZip;
}

export function parseStreetLine(query: string): string {
  const first = query.split(",")[0]?.trim() || "";
  if (/\d/.test(first) && first.length > 4) return first;
  return "";
}
