/**
 * Live US civic geography for an address.
 * Sources: U.S. Census Geocoder (city / county / school districts)
 *        + Google Civic divisionsByAddress (OCD-IDs; Representatives API retired Apr 2025)
 */

import { queryDivisionsByAddress, type CivicAddress } from "./civicApi";
import {
  loadCaEducationPack,
  resolveCaSchoolDistrictsFromCde,
} from "./californiaEducation";

export interface LocalGeography {
  query: string;
  line1?: string;
  city: string;
  county: string;
  state: string;
  zip: string;
  lat: number | null;
  lng: number | null;
  schoolDistricts: Array<{ name: string; geoid: string; kind: "unified" | "elementary" | "secondary" | "other" }>;
  placeName?: string;
  countyName?: string;
  stateName?: string;
  ocdIds: string[];
  sources: string[];
}

type CensusGeo = {
  NAME?: string;
  GEOID?: string;
  BASENAME?: string;
};

function firstName(arr?: CensusGeo[]): string {
  return (arr?.[0]?.NAME || arr?.[0]?.BASENAME || "").trim();
}

function mapSchoolLayer(layerName: string, rows: CensusGeo[]): LocalGeography["schoolDistricts"] {
  const kind: LocalGeography["schoolDistricts"][number]["kind"] = /elementary/i.test(layerName)
    ? "elementary"
    : /secondary/i.test(layerName)
      ? "secondary"
      : /unified/i.test(layerName)
        ? "unified"
        : "other";
  return (rows || [])
    .map((r) => ({
      name: (r.NAME || r.BASENAME || "").trim(),
      geoid: (r.GEOID || "").trim(),
      kind,
    }))
    .filter((r) => r.name.length > 2);
}

async function censusGeographies(address: string): Promise<{
  city: string;
  county: string;
  state: string;
  zip: string;
  lat: number | null;
  lng: number | null;
  line1?: string;
  schoolDistricts: LocalGeography["schoolDistricts"];
} | null> {
  const url =
    `https://geocoding.geo.census.gov/geocoder/geographies/onelineaddress` +
    `?address=${encodeURIComponent(address)}` +
    `&benchmark=Public_AR_Current&vintage=Current_Current&layers=all&format=json`;
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) return null;
  const data = (await res.json()) as {
    result?: {
      addressMatches?: Array<{
        matchedAddress?: string;
        coordinates?: { x: number; y: number };
        addressComponents?: { city?: string; state?: string; zip?: string; fromAddress?: string; streetName?: string };
        geographies?: Record<string, CensusGeo[]>;
      }>;
    };
  };
  const match = data.result?.addressMatches?.[0];
  if (!match) return null;
  const g = match.geographies || {};
  const comps = match.addressComponents || {};
  const schoolDistricts = [
    ...mapSchoolLayer("Unified School Districts", g["Unified School Districts"]),
    ...mapSchoolLayer("Elementary School Districts", g["Elementary School Districts"]),
    ...mapSchoolLayer("Secondary School Districts", g["Secondary School Districts"]),
  ];
  const seen = new Set<string>();
  const uniqueSchools = schoolDistricts.filter((s) => {
    const key = s.name.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const city =
    firstName(g["Incorporated Places"]).replace(/\s+city$/i, "") ||
    comps.city ||
    "";
  const county = firstName(g["Counties"]).replace(/\s+County$/i, "") || "";
  const state = (comps.state || firstName(g["States"])).slice(0, 2).toUpperCase();
  const zip = (comps.zip || "").replace(/\D/g, "").slice(0, 5);
  const line1 = [comps.fromAddress, comps.streetName].filter(Boolean).join(" ") || undefined;

  return {
    city,
    county,
    state,
    zip,
    lat: typeof match.coordinates?.y === "number" ? match.coordinates.y : null,
    lng: typeof match.coordinates?.x === "number" ? match.coordinates.x : null,
    line1,
    schoolDistricts: uniqueSchools,
  };
}

function parsePlaceCountyFromOcd(divisions: Record<string, { name?: string }>): {
  place?: string;
  county?: string;
  state?: string;
  ocdIds: string[];
} {
  const ocdIds = Object.keys(divisions);
  let place: string | undefined;
  let county: string | undefined;
  let state: string | undefined;
  for (const [id, meta] of Object.entries(divisions)) {
    const name = (meta.name || "").trim();
    if (/\/place:/.test(id)) place = name.replace(/\s+city$/i, "") || place;
    if (/\/county:/.test(id) && !/\/place:/.test(id)) {
      county = name.replace(/\s+County$/i, "") || county;
    }
    if (/\/state:[a-z]{2}$/.test(id)) state = name || state;
  }
  return { place, county, state, ocdIds };
}

/** Resolve city, county, state, ZIP, school districts, and OCD-IDs for a US address. */
export async function resolveLocalGeography(rawQuery: string): Promise<LocalGeography | null> {
  const query = rawQuery.trim().replace(/\s+/g, " ");
  if (query.length < 3) return null;

  const sources: string[] = [];
  let census = await censusGeographies(query).catch(() => null);
  if (census) sources.push("U.S. Census Geocoder");

  let normalized: CivicAddress | undefined;
  let ocdIds: string[] = [];
  let placeName: string | undefined;
  let countyName: string | undefined;
  let stateName: string | undefined;

  try {
    const civic = await queryDivisionsByAddress(query);
    normalized = civic.normalizedInput;
    const parsed = parsePlaceCountyFromOcd(civic.divisions || {});
    ocdIds = parsed.ocdIds;
    placeName = parsed.place;
    countyName = parsed.county;
    stateName = parsed.state;
    sources.push("Google Civic divisionsByAddress");
  } catch {
    /* divisions optional */
  }

  if (!census && normalized) {
    census = {
      city: normalized.city || placeName || "",
      county: countyName || "",
      state: (normalized.state || "").toUpperCase().slice(0, 2),
      zip: (normalized.zip || "").replace(/\D/g, "").slice(0, 5),
      lat: null,
      lng: null,
      line1: normalized.line1,
      schoolDistricts: [],
    };
  }

  if (!census) return null;

  const city = census.city || placeName || normalized?.city || "";
  const county = census.county || countyName || "";
  const state = census.state || (normalized?.state || "").toUpperCase().slice(0, 2);
  let zip = census.zip || (normalized?.zip || "").replace(/\D/g, "").slice(0, 5);

  if (!city || !state) return null;

  const qZip = (query.match(/\b(\d{5})(?:-\d{4})?\b/) || [])[1];
  if (qZip) zip = qZip;

  // If Census missed schools, try a coordinate layers=all lookup
  let schoolDistricts = census.schoolDistricts;
  if (!schoolDistricts.length && census.lat != null && census.lng != null) {
    try {
      const url =
        `https://geocoding.geo.census.gov/geocoder/geographies/coordinates` +
        `?x=${census.lng}&y=${census.lat}&benchmark=Public_AR_Current&vintage=Current_Current&layers=all&format=json`;
      const res = await fetch(url, { signal: AbortSignal.timeout(12000) });
      if (res.ok) {
        const data = (await res.json()) as { result?: { geographies?: Record<string, CensusGeo[]> } };
        const g = data.result?.geographies || {};
        schoolDistricts = [
          ...mapSchoolLayer("Unified School Districts", g["Unified School Districts"]),
          ...mapSchoolLayer("Elementary School Districts", g["Elementary School Districts"]),
          ...mapSchoolLayer("Secondary School Districts", g["Secondary School Districts"]),
        ];
        if (schoolDistricts.length && !sources.includes("U.S. Census Geocoder")) {
          sources.push("U.S. Census Geocoder");
        }
      }
    } catch {
      /* ignore */
    }
  }

  if (state === "CA" && !schoolDistricts.length) {
    const pack = await loadCaEducationPack();
    if (pack) {
      schoolDistricts = resolveCaSchoolDistrictsFromCde(
        {
          query,
          line1: census.line1 || normalized?.line1,
          city,
          county,
          state,
          zip,
          lat: census.lat,
          lng: census.lng,
          schoolDistricts: [],
          placeName: placeName || city,
          countyName: countyName || (county ? `${county} County` : undefined),
          stateName: stateName || state,
          ocdIds,
          sources,
        },
        pack,
      );
      if (schoolDistricts.length && !sources.includes("California CDE directory")) {
        sources.push("California CDE directory");
      }
    }
  }

  return {
    query,
    line1: census.line1 || normalized?.line1,
    city,
    county,
    state,
    zip,
    lat: census.lat,
    lng: census.lng,
    schoolDistricts,
    placeName: placeName || city,
    countyName: countyName || (county ? `${county} County` : undefined),
    stateName: stateName || state,
    ocdIds,
    sources,
  };
}
