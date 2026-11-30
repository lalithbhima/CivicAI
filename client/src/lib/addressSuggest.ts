/** US city + street address suggestions while typing. */

import {
  addressesEquivalent,
  buildAddressLookupVariants,
  normalizeUsAddressQuery,
} from "@/lib/addressNormalize";

export interface AddressSuggestion {
  id: string;
  label: string;
  query: string;
  kind: "city" | "address" | "place";
  city?: string;
  state?: string;
  zip?: string;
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

function stateCode(name?: string): string {
  if (!name) return "";
  const t = name.trim();
  if (/^[A-Za-z]{2}$/.test(t)) return t.toUpperCase();
  return STATE_NAME_TO_CODE[t.toLowerCase()] || "";
}

interface PhotonProps {
  osm_id?: number;
  osm_type?: string;
  name?: string;
  street?: string;
  housenumber?: string;
  city?: string;
  town?: string;
  village?: string;
  locality?: string;
  state?: string;
  postcode?: string;
  country?: string;
  countrycode?: string;
  type?: string;
  osm_key?: string;
  osm_value?: string;
}

function placeCity(p: PhotonProps): string {
  return p.city || p.town || p.village || p.locality || "";
}

function classifyPhoton(p: PhotonProps): AddressSuggestion["kind"] {
  const t = (p.type || p.osm_value || "").toLowerCase();
  // House icon = real street address with a house number (not a bare street name)
  if (p.housenumber && (p.street || p.name)) return "address";
  if (["city", "town", "village", "hamlet", "municipality"].includes(t)) return "city";
  if (p.osm_key === "place" && ["city", "town", "village", "hamlet"].includes(p.osm_value || "")) {
    return "city";
  }
  return "place";
}

function fromPhoton(p: PhotonProps, index: number): AddressSuggestion | null {
  const cc = (p.countrycode || "").toLowerCase();
  if (cc && cc !== "us") return null;
  if (p.country && !/united states|usa/i.test(p.country) && cc !== "us") return null;

  const kind = classifyPhoton(p);
  const city = placeCity(p) || (kind === "city" ? p.name || "" : "");
  const state = stateCode(p.state);
  const zip = (p.postcode || "").replace(/\D/g, "").slice(0, 5);

  let label = "";
  if (kind === "address" && (p.street || p.housenumber)) {
    const streetLine = [p.housenumber, p.street].filter(Boolean).join(" ").trim();
    label = [streetLine, city, state && zip ? `${state} ${zip}` : state || zip].filter(Boolean).join(", ");
  } else {
    label = [p.name && p.name !== city ? p.name : null, city || p.name, state].filter(Boolean).join(", ");
  }
  if (!label || label.length < 3) return null;

  return {
    id: `ph-${p.osm_type || "x"}-${p.osm_id || index}`,
    label,
    query: label,
    kind,
    city: city || undefined,
    state: state || undefined,
    zip: zip.length === 5 ? zip : undefined,
  };
}

async function fetchPhoton(q: string, signal: AbortSignal): Promise<AddressSuggestion[]> {
  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&lang=en&limit=12`;
  const res = await fetch(url, { signal, headers: { Accept: "application/json" } });
  if (!res.ok) return [];
  const data = (await res.json()) as { features?: { properties?: PhotonProps }[] };
  return (data.features || [])
    .map((f, i) => fromPhoton(f.properties || {}, i))
    .filter((s): s is AddressSuggestion => Boolean(s));
}

interface NominatimHit {
  place_id?: number;
  display_name?: string;
  type?: string;
  class?: string;
  address?: {
    house_number?: string;
    road?: string;
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
    county?: string;
    state?: string;
    postcode?: string;
    country_code?: string;
  };
}

function fromNominatim(hit: NominatimHit, index: number): AddressSuggestion | null {
  const a = hit.address;
  if (!a) return null;
  if ((a.country_code || "").toLowerCase() !== "us") return null;

  const city = a.city || a.town || a.village || a.municipality || "";
  const state = stateCode(a.state);
  const zip = (a.postcode || "").replace(/\D/g, "").slice(0, 5);
  const street = [a.house_number, a.road].filter(Boolean).join(" ").trim();

  // Require house number — bare roads are not selectable house locations
  const isAddress = Boolean(a.house_number && a.road);
  const isCity =
    ["city", "town", "village", "administrative"].includes((hit.type || "").toLowerCase()) && !isAddress;

  let label = "";
  if (isAddress) {
    label = [street, city, state && zip ? `${state} ${zip}` : state || zip].filter(Boolean).join(", ");
  } else {
    label = [city || hit.display_name?.split(",")[0], state].filter(Boolean).join(", ");
  }
  if (!label || label.length < 3) return null;

  return {
    id: `nm-${hit.place_id || index}`,
    label,
    query: label,
    kind: isAddress ? "address" : isCity ? "city" : "place",
    city: city || undefined,
    state: state || undefined,
    zip: zip.length === 5 ? zip : undefined,
  };
}

async function fetchNominatim(q: string, signal: AbortSignal): Promise<AddressSuggestion[]> {
  const url =
    `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}` +
    `&format=json&addressdetails=1&limit=10&countrycodes=us`;
  const res = await fetch(url, {
    signal,
    headers: {
      Accept: "application/json",
    },
  });
  if (!res.ok) return [];
  const data = (await res.json()) as NominatimHit[];
  return (data || []).map((h, i) => fromNominatim(h, i)).filter((s): s is AddressSuggestion => Boolean(s));
}

function dedupe(list: AddressSuggestion[]): AddressSuggestion[] {
  const seen = new Set<string>();
  const out: AddressSuggestion[] = [];
  for (const s of list) {
    const key = s.query.toLowerCase().replace(/\s+/g, " ");
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(s);
  }
  return out;
}

/** Live US address / city suggestions for the typeahead dropdown. */
export async function suggestAddresses(
  raw: string,
  signal?: AbortSignal,
): Promise<AddressSuggestion[]> {
  const q = raw.trim();
  if (q.length < 2) return [];

  const sig = signal ?? new AbortController().signal;
  const queries = buildAddressLookupVariants(q).slice(0, 3);
  try {
    const settled = await Promise.allSettled(
      queries.flatMap((query) => [fetchPhoton(query, sig), fetchNominatim(query, sig)]),
    );
    const merged: AddressSuggestion[] = [];
    for (const r of settled) {
      if (r.status === "fulfilled") merged.push(...r.value);
    }

    const looksLikeStreet =
      /\d/.test(q) ||
      /\b(st|street|ave|avenue|rd|road|blvd|dr|drive|ln|lane|way|ct|court)\b/i.test(q);

    const normalizedQuery = normalizeUsAddressQuery(q);

    return dedupe(merged)
      .filter((s) => s.kind === "address" || s.kind === "city")
      .sort((a, b) => {
        const aExact =
          addressesEquivalent(a.label, q) || addressesEquivalent(a.label, normalizedQuery) ? 1 : 0;
        const bExact =
          addressesEquivalent(b.label, q) || addressesEquivalent(b.label, normalizedQuery) ? 1 : 0;
        if (aExact !== bExact) return bExact - aExact;
        if (looksLikeStreet) {
          if (a.kind === "address" && b.kind !== "address") return -1;
          if (b.kind === "address" && a.kind !== "address") return 1;
        } else {
          if (a.kind === "city" && b.kind !== "city") return -1;
          if (b.kind === "city" && a.kind !== "city") return 1;
        }
        // Prefer rows that already include a ZIP
        if (a.zip && !b.zip) return -1;
        if (b.zip && !a.zip) return 1;
        return a.label.localeCompare(b.label);
      })
      .slice(0, 8);
  } catch (err) {
    if ((err as Error)?.name === "AbortError") return [];
    return [];
  }
}
