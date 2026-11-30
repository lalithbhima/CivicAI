/**
 * Nationwide HUD affordable housing — LIHTC + assisted multifamily (ArcGIS open data).
 * Safe to run in Node (server / Cloud Functions) and browser (LIHTC + ArcGIS geocode only).
 */

const LIHTC_QUERY =
  "https://services.arcgis.com/VTyQ9soqVukalItT/ArcGIS/rest/services/LIHTC/FeatureServer/0/query";
const ASSISTED_QUERY =
  "https://egis.hud.gov/arcgis/rest/services/hrl/HudResourceLocator/MapServer/2/query";
const ARCGIS_GEOCODE =
  "https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates";

export type HousingProgramSource = "HUD LIHTC" | "HUD Assisted Housing";

/** Verified HUD rental property — not a private home sale listing. */
export type HousingAvailability = "active-rental";

export interface HousingListing {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  totalUnits: number | null;
  lowIncomeUnits: number | null;
  yearPlaced: string | null;
  contact: string | null;
  phone: string | null;
  lat: number | null;
  lng: number | null;
  source: HousingProgramSource;
  distanceMiles?: number | null;
  /** HUD program still active — address verified from federal records */
  availability: HousingAvailability;
}

export interface HousingSearchResult {
  listings: HousingListing[];
  areaLabel: string;
  radiusMiles: number;
  note?: string;
  live?: boolean;
}

interface ArcGisFeature {
  attributes?: Record<string, string | number | null>;
  geometry?: { x?: number; y?: number };
}

interface ArcGisResponse {
  features?: ArcGisFeature[];
  error?: { message?: string; details?: string[] };
}

export interface GeocodedAddress {
  lat: number;
  lng: number;
  city: string;
  state: string;
  zip: string;
  label: string;
}

function trim(v: unknown): string {
  return v != null ? String(v).trim() : "";
}

function num(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (v != null && String(v).trim() !== "") {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function normalizeZip(zip: string): string {
  return zip.replace(/\D/g, "").slice(0, 5);
}

/** Require a real street address — filters block centroids / bad geocodes. */
function hasStreetNumber(address: string): boolean {
  return /^\d{1,6}\s+\S/.test(address.trim());
}

function isDeliverableDpv(dpv: string): boolean {
  const code = dpv.trim().toUpperCase();
  return code !== "N";
}

function isVerifiedActiveListing(listing: HousingListing): boolean {
  if (listing.availability !== "active-rental") return false;
  if (!hasStreetNumber(listing.address)) return false;
  if (!listing.city || !listing.state) return false;
  if (normalizeZip(listing.zip).length !== 5) return false;
  if (listing.lat == null || listing.lng == null) return false;
  if (listing.totalUnits != null && listing.totalUnits <= 0) return false;
  return true;
}

const LIHTC_WHERE =
  "N_UNITS > 0 AND PROJ_ADD IS NOT NULL AND PROJ_ADD <> '' AND (DPV <> 'N' OR DPV IS NULL)";
const ASSISTED_WHERE =
  "HAS_ACTIVE_FINANCING_IND = 'Y' AND STD_ADDR IS NOT NULL AND STD_ADDR <> '' AND TOTAL_UNIT > 0";

const LIHTC_OUT_FIELDS =
  "OBJECTID,HUD_ID,PROJECT,PROJ_ADD,PROJ_CTY,PROJ_ST,PROJ_ZIP,STD_ADDR,STD_CITY,STD_ST,STD_ZIP5,DPV,N_UNITS,LI_UNITS,YR_PIS,CONTACT,CO_TEL,LAT,LON";
const ASSISTED_OUT_FIELDS =
  "OBJECTID,PROPERTY_NAME_TEXT,HAS_ACTIVE_FINANCING_IND,STD_ADDR,STD_CITY,STD_ST,STD_ZIP5,TOTAL_UNIT,ASSISTED_UNITS,MGMT_AGENT_NAME,OWNER_AGENT_NAME,MGMT_CONTACT_PHONE_NUM";

function haversineMiles(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const r = 3958.8;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return r * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const STATE_NAME_TO_CODE: Record<string, string> = {
  alabama: "AL",
  alaska: "AK",
  arizona: "AZ",
  arkansas: "AR",
  california: "CA",
  colorado: "CO",
  connecticut: "CT",
  delaware: "DE",
  florida: "FL",
  georgia: "GA",
  hawaii: "HI",
  idaho: "ID",
  illinois: "IL",
  indiana: "IN",
  iowa: "IA",
  kansas: "KS",
  kentucky: "KY",
  louisiana: "LA",
  maine: "ME",
  maryland: "MD",
  massachusetts: "MA",
  michigan: "MI",
  minnesota: "MN",
  mississippi: "MS",
  missouri: "MO",
  montana: "MT",
  nebraska: "NE",
  nevada: "NV",
  "new hampshire": "NH",
  "new jersey": "NJ",
  "new mexico": "NM",
  "new york": "NY",
  "north carolina": "NC",
  "north dakota": "ND",
  ohio: "OH",
  oklahoma: "OK",
  oregon: "OR",
  pennsylvania: "PA",
  "rhode island": "RI",
  "south carolina": "SC",
  "south dakota": "SD",
  tennessee: "TN",
  texas: "TX",
  utah: "UT",
  vermont: "VT",
  virginia: "VA",
  washington: "WA",
  "west virginia": "WV",
  wisconsin: "WI",
  wyoming: "WY",
  "district of columbia": "DC",
};

function stateToCode(raw: string): string {
  const t = raw.trim();
  if (/^[A-Z]{2}$/i.test(t)) return t.toUpperCase();
  return STATE_NAME_TO_CODE[t.toLowerCase()] || t.slice(0, 2).toUpperCase();
}

function extractZip(query: string): string | null {
  const m = query.match(/\b(\d{5})(?:-\d{4})?\b/);
  return m ? m[1] : null;
}

function buildAddressVariants(raw: string): string[] {
  const trimmed = raw.trim().replace(/\s+/g, " ");
  if (!trimmed) return [];
  const variants = new Set<string>([trimmed]);
  if (!/,?\s*usa$/i.test(trimmed)) variants.add(`${trimmed}, USA`);
  const zip = extractZip(trimmed);
  if (zip && !variants.has(`${zip}`)) variants.add(`${zip}`);
  return Array.from(variants);
}

async function geocodeViaArcGis(query: string): Promise<GeocodedAddress | null> {
  for (const q of buildAddressVariants(query)) {
    try {
      const params = new URLSearchParams({
        f: "json",
        singleLine: q,
        maxLocations: "1",
        outFields: "City,Region,Postal,Subregion",
        countryCode: "USA",
      });
      const res = await fetch(`${ARCGIS_GEOCODE}?${params.toString()}`, {
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) continue;
      const data = (await res.json()) as {
        candidates?: Array<{
          address?: string;
          location?: { x: number; y: number };
          score?: number;
          attributes?: { City?: string; Region?: string; Postal?: string; Subregion?: string };
        }>;
      };
      const hit = data.candidates?.[0];
      const loc = hit?.location;
      if (!loc || typeof loc.x !== "number" || typeof loc.y !== "number") continue;
      const attrs = hit.attributes || {};
      const zip = trim(attrs.Postal).replace(/\D/g, "").slice(0, 5) || extractZip(q) || "";
      const city = trim(attrs.City) || trim(attrs.Subregion) || "Your area";
      const state = stateToCode(trim(attrs.Region) || "US");
      return {
        lat: loc.y,
        lng: loc.x,
        city,
        state,
        zip,
        label: trim(hit.address) || q,
      };
    } catch {
      // try next variant
    }
  }
  return null;
}

async function geocodeViaCensus(query: string): Promise<GeocodedAddress | null> {
  for (const q of buildAddressVariants(query)) {
    try {
      const url =
        `https://geocoding.geo.census.gov/geocoder/locations/onelineaddress` +
        `?address=${encodeURIComponent(q)}` +
        `&benchmark=Public_AR_Current&format=json`;
      const res = await fetch(url, { signal: AbortSignal.timeout(12000) });
      if (!res.ok) continue;
      const data = (await res.json()) as {
        result?: {
          addressMatches?: Array<{
            matchedAddress?: string;
            coordinates?: { x: number; y: number };
            addressComponents?: { city?: string; state?: string; zip?: string };
          }>;
        };
      };
      const match = data.result?.addressMatches?.[0];
      const coords = match?.coordinates;
      if (!coords || typeof coords.x !== "number" || typeof coords.y !== "number") continue;
      const comps = match.addressComponents || {};
      const zip = trim(comps.zip).replace(/\D/g, "").slice(0, 5) || extractZip(q) || "";
      return {
        lat: coords.y,
        lng: coords.x,
        city: trim(comps.city) || "Your area",
        state: stateToCode(trim(comps.state) || "US"),
        zip,
        label: trim(match.matchedAddress) || q,
      };
    } catch {
      // try next variant
    }
  }
  return null;
}

async function geocodeViaZipOnly(query: string): Promise<GeocodedAddress | null> {
  const zip = extractZip(query);
  if (!zip) return null;
  try {
    const res = await fetch(`https://api.zippopotam.us/us/${zip}`, {
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      places?: Array<{ latitude: string; longitude: string; "place name": string; "state abbreviation": string }>;
    };
    const place = data.places?.[0];
    if (!place) return null;
    return {
      lat: Number(place.latitude),
      lng: Number(place.longitude),
      city: place["place name"],
      state: place["state abbreviation"],
      zip,
      label: `${place["place name"]}, ${place["state abbreviation"]} ${zip}`,
    };
  } catch {
    return null;
  }
}

/** Geocode a US address — ArcGIS first (browser-safe), then Census/ZIP fallbacks. */
export async function geocodeUsAddress(query: string): Promise<GeocodedAddress | null> {
  const trimmed = query.trim();
  if (trimmed.length < 3) return null;

  return (
    (await geocodeViaArcGis(trimmed)) ||
    (await geocodeViaCensus(trimmed)) ||
    (await geocodeViaZipOnly(trimmed))
  );
}

function mapLihtc(
  f: ArcGisFeature,
  index: number,
  origin?: { lat: number; lng: number },
): HousingListing | null {
  const a = f.attributes || {};
  const name = trim(a.PROJECT);
  if (!name) return null;

  const dpv = trim(a.DPV);
  if (dpv && !isDeliverableDpv(dpv)) return null;

  const address = trim(a.STD_ADDR) || trim(a.PROJ_ADD);
  if (!hasStreetNumber(address)) return null;

  const city = trim(a.STD_CITY) || trim(a.PROJ_CTY);
  const state = trim(a.STD_ST) || trim(a.PROJ_ST);
  const zip = normalizeZip(trim(a.STD_ZIP5) || trim(a.PROJ_ZIP));
  if (!city || !state || zip.length !== 5) return null;

  const totalUnits = num(a.N_UNITS);
  if (totalUnits != null && totalUnits <= 0) return null;

  const lat =
    typeof f.geometry?.y === "number" ? f.geometry.y : num(a.LAT);
  const lng =
    typeof f.geometry?.x === "number" ? f.geometry.x : num(a.LON);
  if (lat == null || lng == null) return null;

  return {
    id: `lihtc-${a.OBJECTID ?? a.HUD_ID ?? index}`,
    name,
    address,
    city,
    state,
    zip,
    totalUnits,
    lowIncomeUnits: num(a.LI_UNITS),
    yearPlaced: trim(a.YR_PIS) || null,
    contact: trim(a.CONTACT) || null,
    phone: trim(a.CO_TEL) || null,
    lat,
    lng,
    source: "HUD LIHTC",
    availability: "active-rental",
    distanceMiles:
      origin && lat != null && lng != null ? haversineMiles(origin.lat, origin.lng, lat, lng) : null,
  };
}

function mapAssisted(
  f: ArcGisFeature,
  index: number,
  origin?: { lat: number; lng: number },
): HousingListing | null {
  const a = f.attributes || {};
  const name = trim(a.PROPERTY_NAME_TEXT);
  if (!name) return null;

  if (trim(a.HAS_ACTIVE_FINANCING_IND).toUpperCase() !== "Y") return null;

  const address = trim(a.STD_ADDR);
  if (!hasStreetNumber(address)) return null;

  const city = trim(a.STD_CITY);
  const state = trim(a.STD_ST);
  const zip = normalizeZip(trim(a.STD_ZIP5));
  if (!city || !state || zip.length !== 5) return null;

  const totalUnits = num(a.TOTAL_UNIT);
  if (totalUnits != null && totalUnits <= 0) return null;

  const lat = typeof f.geometry?.y === "number" ? f.geometry.y : null;
  const lng = typeof f.geometry?.x === "number" ? f.geometry.x : null;
  if (lat == null || lng == null) return null;

  return {
    id: `assisted-${a.OBJECTID ?? index}`,
    name,
    address,
    city,
    state,
    zip,
    totalUnits,
    lowIncomeUnits: num(a.ASSISTED_UNITS),
    yearPlaced: null,
    contact: trim(a.MGMT_AGENT_NAME) || trim(a.OWNER_AGENT_NAME) || null,
    phone: trim(a.MGMT_CONTACT_PHONE_NUM) || null,
    lat,
    lng,
    source: "HUD Assisted Housing",
    availability: "active-rental",
    distanceMiles:
      origin && lat != null && lng != null ? haversineMiles(origin.lat, origin.lng, lat, lng) : null,
  };
}

async function queryHudLayer(
  endpoint: string,
  outFields: string,
  opts:
    | {
        mode: "spatial";
        lat: number;
        lng: number;
        radiusMiles: number;
        limit: number;
        where?: string;
      }
    | { mode: "zip"; zip: string; limit: number; where?: string },
): Promise<ArcGisFeature[]> {
  const params = new URLSearchParams({
    outFields,
    returnGeometry: "true",
    outSR: "4326",
    f: "json",
  });

  if (opts.mode === "spatial") {
    params.set("where", opts.where || "1=1");
    params.set("geometry", `${opts.lng},${opts.lat}`);
    params.set("geometryType", "esriGeometryPoint");
    params.set("inSR", "4326");
    params.set("spatialRel", "esriSpatialRelIntersects");
    params.set("distance", String(opts.radiusMiles));
    params.set("units", "esriSRUnit_StatuteMile");
    params.set("resultRecordCount", String(opts.limit));
  } else {
    const zipClause = `PROJ_ZIP='${opts.zip.replace(/'/g, "''")}'`;
    const extra = opts.where && opts.where !== "1=1" ? ` AND (${opts.where})` : "";
    params.set("where", `${zipClause}${extra}`);
    params.set("resultRecordCount", String(opts.limit));
  }

  const res = await fetch(`${endpoint}?${params.toString()}`, {
    signal: AbortSignal.timeout(20000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`HUD housing request failed (${res.status})`);
  const data = (await res.json()) as ArcGisResponse;
  if (data.error?.message) {
    const detail = data.error.details?.join("; ");
    throw new Error(detail || data.error.message);
  }
  return data.features || [];
}

function dedupeListings(list: HousingListing[]): HousingListing[] {
  const seen = new Set<string>();
  return list.filter((item) => {
    if (!isVerifiedActiveListing(item)) return false;
    const key = [
      item.name.toLowerCase(),
      item.address.toLowerCase(),
      item.city.toLowerCase(),
      item.state.toLowerCase(),
    ].join("|");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export async function searchHudHousingNearAddress(
  addressQuery: string,
  options?: { radiusMiles?: number; limitPerSource?: number; includeAssisted?: boolean },
): Promise<HousingSearchResult> {
  const radiusMiles = options?.radiusMiles ?? 50;
  const displayLimit = options?.limitPerSource ?? 25;
  const fetchLimit = Math.max(displayLimit, 40);
  const includeAssisted = options?.includeAssisted ?? true;

  const geo = await geocodeUsAddress(addressQuery);
  if (!geo) {
    throw new Error("Could not find that U.S. address. Pick a city or street from the suggestions.");
  }

  const origin = { lat: geo.lat, lng: geo.lng };
  const areaLabel = geo.label.includes(geo.city) ? geo.label : `${geo.city}, ${geo.state}`;

  const lihtcSpatial = queryHudLayer(LIHTC_QUERY, LIHTC_OUT_FIELDS, {
    mode: "spatial",
    lat: geo.lat,
    lng: geo.lng,
    radiusMiles,
    limit: fetchLimit,
    where: LIHTC_WHERE,
  }).catch(() => [] as ArcGisFeature[]);

  const lihtcZip =
    geo.zip.length === 5
      ? queryHudLayer(LIHTC_QUERY, LIHTC_OUT_FIELDS, {
          mode: "zip",
          zip: geo.zip,
          limit: fetchLimit,
          where: LIHTC_WHERE,
        }).catch(() => [] as ArcGisFeature[])
      : Promise.resolve([] as ArcGisFeature[]);

  const assisted = includeAssisted
    ? queryHudLayer(ASSISTED_QUERY, ASSISTED_OUT_FIELDS, {
        mode: "spatial",
        lat: geo.lat,
        lng: geo.lng,
        radiusMiles,
        limit: fetchLimit,
        where: ASSISTED_WHERE,
      }).catch(() => [] as ArcGisFeature[])
    : Promise.resolve([] as ArcGisFeature[]);

  const [lihtcFeatures, lihtcZipFeatures, assistedFeatures] = await Promise.all([
    lihtcSpatial,
    lihtcZip,
    assisted,
  ]);

  const listings = dedupeListings([
    ...lihtcFeatures.map((f, i) => mapLihtc(f, i, origin)).filter((x): x is HousingListing => Boolean(x)),
    ...lihtcZipFeatures.map((f, i) => mapLihtc(f, i + 1000, origin)).filter((x): x is HousingListing => Boolean(x)),
    ...assistedFeatures.map((f, i) => mapAssisted(f, i, origin)).filter((x): x is HousingListing => Boolean(x)),
  ]).sort((a, b) => (a.distanceMiles ?? 999) - (b.distanceMiles ?? 999));

  const capped = listings.slice(0, displayLimit);

  return {
    listings: capped,
    areaLabel,
    radiusMiles,
    live: true,
    note:
      capped.length === 0
        ? `No active HUD affordable rental properties with verified addresses found within ${radiusMiles} miles of ${areaLabel}. These are program buildings to contact for rentals — not private homes for sale. Try a nearby city or use the official resource links below.`
        : `Showing ${capped.length} active HUD affordable rental propert${capped.length === 1 ? "y" : "ies"} with verified street addresses within ${radiusMiles} miles of ${areaLabel}. Contact each property for current unit availability — this is not a list of private homes for sale.`,
  };
}
