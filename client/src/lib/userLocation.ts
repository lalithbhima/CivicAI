import { buildAddressLookupVariants, normalizeUsAddressQuery } from "@/lib/addressNormalize";

export interface UserLocation {
  zip: string;
  city: string;
  state: string;
  regionLabel: string;
  /** Optional original address the user typed (for Settings display) */
  addressQuery?: string;
}

const STORAGE_KEY = "civicai-user-location";

export function loadUserLocation(): UserLocation | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserLocation;
    if (!parsed?.zip || parsed.zip.length !== 5) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveUserLocation(location: UserLocation): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(location));
}

export function clearUserLocation(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function formatLocationLabel(loc: UserLocation): string {
  return loc.regionLabel || `${loc.city}, ${loc.state} ${loc.zip}`;
}

/**
 * Resolve city/state from ZIP using free API, with Sacramento-area fallbacks
 */
export async function lookupZip(zip: string): Promise<Omit<UserLocation, "regionLabel" | "addressQuery"> | null> {
  const cleaned = zip.replace(/\D/g, "").slice(0, 5);
  if (cleaned.length !== 5) return null;

  const localFallbacks: Record<string, { city: string; state: string }> = {
    "95630": { city: "Folsom", state: "CA" },
    "95670": { city: "Folsom", state: "CA" },
    "95814": { city: "Sacramento", state: "CA" },
    "95816": { city: "Sacramento", state: "CA" },
    "95822": { city: "Sacramento", state: "CA" },
    "95831": { city: "Sacramento", state: "CA" },
    "95838": { city: "Sacramento", state: "CA" },
    "95815": { city: "Sacramento", state: "CA" },
    "95811": { city: "Sacramento", state: "CA" },
    "95817": { city: "Sacramento", state: "CA" },
    "95818": { city: "Sacramento", state: "CA" },
    "95819": { city: "Sacramento", state: "CA" },
  };

  if (localFallbacks[cleaned]) {
    const fb = localFallbacks[cleaned];
    return { zip: cleaned, city: fb.city, state: fb.state };
  }

  try {
    const res = await fetch(`https://api.zippopotam.us/us/${cleaned}`, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) return { zip: cleaned, city: "Your Area", state: "US" };
    const data = (await res.json()) as {
      places?: { "place name": string; "state abbreviation": string }[];
    };
    const place = data.places?.[0];
    if (!place) return { zip: cleaned, city: "Your Area", state: "US" };
    return {
      zip: cleaned,
      city: place["place name"],
      state: place["state abbreviation"],
    };
  } catch {
    return { zip: cleaned, city: "Your Area", state: "US" };
  }
}

interface CensusMatch {
  matchedAddress?: string;
  addressComponents?: {
    city?: string;
    state?: string;
    zip?: string;
  };
}

/** Census Bureau free geocoder — US addresses → ZIP / city / state */
async function lookupAddressViaCensus(
  query: string,
): Promise<Omit<UserLocation, "regionLabel" | "addressQuery"> | null> {
  for (const q of buildAddressLookupVariants(query)) {
    const url =
      `https://geocoding.geo.census.gov/geocoder/locations/onelineaddress` +
      `?address=${encodeURIComponent(q)}` +
      `&benchmark=Public_AR_Current&format=json`;
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) continue;
    const data = (await res.json()) as {
      result?: { addressMatches?: CensusMatch[] };
    };
    const match = data.result?.addressMatches?.[0];
    const comps = match?.addressComponents;
    const zip = (comps?.zip || "").replace(/\D/g, "").slice(0, 5);
    if (!zip || zip.length !== 5) continue;
    const city = (comps?.city || "Your Area").trim();
    const state = (comps?.state || "US").trim().toUpperCase().slice(0, 2);
    return { zip, city, state };
  }
  return null;
}

/** OpenStreetMap Nominatim fallback (US only) */
async function lookupAddressViaNominatim(
  query: string,
): Promise<Omit<UserLocation, "regionLabel" | "addressQuery"> | null> {
  for (const q of buildAddressLookupVariants(query)) {
    const url =
      `https://nominatim.openstreetmap.org/search` +
      `?q=${encodeURIComponent(q)}` +
      `&format=json&addressdetails=1&limit=1&countrycodes=us`;
    const res = await fetch(url, {
      signal: AbortSignal.timeout(10000),
      headers: { Accept: "application/json" },
    });
    if (!res.ok) continue;
    const data = (await res.json()) as Array<{
      address?: {
        postcode?: string;
        city?: string;
        town?: string;
        village?: string;
        hamlet?: string;
        state?: string;
        "ISO3166-2-lvl4"?: string;
      };
    }>;
    const hit = data[0]?.address;
    if (!hit) continue;
    const zip = (hit.postcode || "").replace(/\D/g, "").slice(0, 5);
    if (!zip || zip.length !== 5) continue;
    const city = hit.city || hit.town || hit.village || hit.hamlet || "Your Area";
    let state = "";
    if (hit["ISO3166-2-lvl4"]?.includes("-")) {
      state = hit["ISO3166-2-lvl4"].split("-")[1] || "";
    }
    if (!state && hit.state) {
      state = stateNameToCode(hit.state) || hit.state.slice(0, 2).toUpperCase();
    }
    if (!state) state = "US";
    return { zip, city, state: state.toUpperCase().slice(0, 2) };
  }
  return null;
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

function normalizeStateToken(token: string): string | null {
  const t = token.trim();
  if (/^[A-Za-z]{2}$/.test(t)) return t.toUpperCase();
  return stateNameToCode(t) || null;
}

/** Parse "Folsom, CA", "San Tan Valley, AZ", or "Folsom CA". */
export function parseCityStateQuery(query: string): { city: string; state: string } | null {
  const trimmed = query.trim().replace(/\s+/g, " ");
  if (trimmed.length < 2) return null;

  const commaParts = trimmed.split(",").map((p) => p.trim()).filter(Boolean);
  if (commaParts.length >= 2) {
    const state = normalizeStateToken(commaParts[commaParts.length - 1]);
    const city = commaParts.slice(0, -1).join(", ");
    if (state && city.length >= 2) return { city, state };
  }

  const shortState = trimmed.match(/^(.+?)\s+([A-Za-z]{2})$/);
  if (shortState) {
    return { city: shortState[1].trim(), state: shortState[2].toUpperCase() };
  }

  const words = trimmed.split(/\s+/);
  if (words.length >= 2) {
    const maybeState = words.slice(-2).join(" ");
    const codeFromName = stateNameToCode(maybeState);
    if (codeFromName) {
      return { city: words.slice(0, -2).join(" "), state: codeFromName };
    }
    const codeFromOne = stateNameToCode(words[words.length - 1]);
    if (codeFromOne) {
      return { city: words.slice(0, -1).join(" "), state: codeFromOne };
    }
  }

  return null;
}

function pickRandomZip(zips: string[]): string | null {
  const unique = [...new Set(zips.filter((z) => z.length === 5))];
  if (!unique.length) return null;
  return unique[Math.floor(Math.random() * unique.length)];
}

/** Collect ZIP codes for a US city — used when user enters a general region only. */
async function collectZipsForCity(city: string, state: string): Promise<string[]> {
  const zips: string[] = [];
  const q = `${city}, ${state}, USA`;
  try {
    const url =
      `https://nominatim.openstreetmap.org/search` +
      `?q=${encodeURIComponent(q)}&format=json&addressdetails=1&limit=15&countrycodes=us`;
    const res = await fetch(url, {
      signal: AbortSignal.timeout(10000),
      headers: { Accept: "application/json" },
    });
    if (res.ok) {
      const data = (await res.json()) as Array<{ address?: { postcode?: string } }>;
      for (const hit of data) {
        const zip = (hit.address?.postcode || "").replace(/\D/g, "").slice(0, 5);
        if (zip.length === 5) zips.push(zip);
      }
    }
  } catch {
    /* try zippopotam */
  }

  try {
    const citySlug = encodeURIComponent(city.trim());
    const stateCode = state.toUpperCase().slice(0, 2);
    const res = await fetch(`https://api.zippopotam.us/us/${stateCode}/${citySlug}`, {
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) {
      const data = (await res.json()) as
        | { places?: Array<{ "post code"?: string }>; "post code"?: string }
        | Array<{ places?: Array<{ "post code"?: string }>; "post code"?: string }>;
      const items = Array.isArray(data) ? data : [data];
      for (const item of items) {
        if (item.places?.length) {
          for (const place of item.places) {
            const zip = (place["post code"] || "").replace(/\D/g, "").slice(0, 5);
            if (zip.length === 5) zips.push(zip);
          }
        } else {
          const zip = (item["post code"] || "").replace(/\D/g, "").slice(0, 5);
          if (zip.length === 5) zips.push(zip);
        }
      }
    }
  } catch {
    /* ignore */
  }

  return zips;
}

/** Resolve a city + state to zip/city/state — picks one ZIP when several exist. */
export async function lookupCityRegion(
  city: string,
  state: string,
): Promise<Omit<UserLocation, "regionLabel" | "addressQuery"> | null> {
  const cityName = city.trim();
  const stateCode = normalizeStateToken(state) || state.trim().toUpperCase().slice(0, 2);
  if (!cityName || cityName.length < 2 || !stateCode) return null;

  const zips = await collectZipsForCity(cityName, stateCode);
  const zip = pickRandomZip(zips);
  if (!zip) return null;

  const byZip = await lookupZip(zip);
  if (byZip) {
    return {
      zip: byZip.zip,
      city: cityName,
      state: byZip.state || stateCode,
    };
  }
  return { zip, city: cityName, state: stateCode };
}

/**
 * Resolve a freeform US place (city, address, "City, ST") to zip/city/state.
 * If the user typed only a 5-digit ZIP, falls back to lookupZip.
 */
export async function lookupAddress(
  rawQuery: string,
): Promise<(Omit<UserLocation, "regionLabel"> & { addressQuery: string }) | null> {
  const query = rawQuery.trim().replace(/\s+/g, " ");
  if (query.length < 3) return null;

  // If they typed only a ZIP, keep old behavior
  const digitsOnly = query.replace(/\D/g, "");
  if (/^\d{5}$/.test(digitsOnly) && query.replace(/\s/g, "").length <= 6) {
    const byZip = await lookupZip(digitsOnly);
    if (!byZip) return null;
    return { ...byZip, addressQuery: query };
  }

  // Prefer "City, ST" / street address via Census, then Nominatim
  let resolved: Omit<UserLocation, "regionLabel" | "addressQuery"> | null = null;
  try {
    resolved = await lookupAddressViaCensus(query);
  } catch {
    resolved = null;
  }
  if (!resolved) {
    try {
      resolved = await lookupAddressViaNominatim(query);
    } catch {
      resolved = null;
    }
  }

  // Last try: append USA for vague queries
  if (!resolved && !/,?\s*usa$/i.test(query)) {
    try {
      resolved = await lookupAddressViaCensus(`${query}, USA`);
    } catch {
      resolved = null;
    }
  }

  if (!resolved) {
    const parsed = parseCityStateQuery(query) || parseCityStateQuery(normalizeUsAddressQuery(query));
    if (parsed) {
      resolved = await lookupCityRegion(parsed.city, parsed.state);
    }
  }

  if (!resolved) return null;
  return { ...resolved, addressQuery: query };
}

function stateNameToCode(name: string): string | null {
  return STATE_NAME_TO_CODE[name.trim().toLowerCase()] || null;
}

export function buildRegionLabel(city: string, state: string): string {
  if (city === "Your Area") return `${state} (address on file)`;
  return `${city}, ${state}`;
}
