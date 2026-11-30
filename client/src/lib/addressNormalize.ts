/**
 * Normalize US address strings for geocoding and fuzzy matching.
 * Case, spacing, and common suffix abbreviations should not block the same location.
 */

const STREET_SUFFIX_MAP: Record<string, string> = {
  st: "Street",
  street: "Street",
  ave: "Avenue",
  av: "Avenue",
  avenue: "Avenue",
  rd: "Road",
  road: "Road",
  blvd: "Boulevard",
  boulevard: "Boulevard",
  dr: "Drive",
  drive: "Drive",
  ln: "Lane",
  lane: "Lane",
  ct: "Court",
  court: "Court",
  cir: "Circle",
  circle: "Circle",
  pl: "Place",
  place: "Place",
  ter: "Terrace",
  terrace: "Terrace",
  pkwy: "Parkway",
  parkway: "Parkway",
  hwy: "Highway",
  highway: "Highway",
  way: "Way",
};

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

/** Compare addresses ignoring case, spacing, and common suffix abbreviations. */
export function addressesEquivalent(a: string, b: string): boolean {
  const keyA = normalizeAddressKey(a);
  const keyB = normalizeAddressKey(b);
  if (keyA === keyB) return true;
  return (
    normalizeAddressKey(normalizeUsAddressQuery(a)) === normalizeAddressKey(normalizeUsAddressQuery(b))
  );
}

export function normalizeAddressKey(raw: string): string {
  return raw.trim().toLowerCase().replace(/[,\s]+/g, " ");
}

function titleCaseWord(word: string): string {
  if (!word) return word;
  if (/^\d+[a-z]?$/i.test(word)) return word.toUpperCase();
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

function normalizeStateToken(token: string): string {
  const t = token.trim();
  if (!t) return t;
  if (/^[a-z]{2}$/i.test(t)) return t.toUpperCase();
  return STATE_NAME_TO_CODE[t.toLowerCase()] || titleCaseWord(t);
}

/**
 * Clean and standardize a US address string for geocoders.
 * Expands dr/st/ave etc., fixes commas, uppercases state codes.
 */
export function normalizeUsAddressQuery(raw: string): string {
  let q = raw.trim().replace(/\s+/g, " ").replace(/\s*,\s*/g, ", ");
  if (!q) return q;

  const parts = q.split(",").map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) return q;

  if (parts.length >= 1 && /\d/.test(parts[0])) {
    const streetParts = parts[0].split(/\s+/);
    if (streetParts.length >= 2) {
      const last = streetParts[streetParts.length - 1];
      const expanded = STREET_SUFFIX_MAP[last.toLowerCase().replace(/\.$/, "")];
      if (expanded) {
        streetParts[streetParts.length - 1] = expanded;
      }
      parts[0] = streetParts
        .map((w, i) => (i === 0 && /^\d/.test(w) ? w : titleCaseWord(w)))
        .join(" ");
    }
  }

  if (parts.length >= 2) {
    parts[1] = titleCaseWord(parts[1]);
  }

  if (parts.length >= 3) {
    const stateZip = parts[2].split(/\s+/).filter(Boolean);
    if (stateZip.length >= 1) stateZip[0] = normalizeStateToken(stateZip[0]);
    if (stateZip.length >= 2) stateZip[1] = stateZip[1].replace(/\D/g, "").slice(0, 5);
    parts[2] = stateZip.join(" ");
  }

  if (parts.length >= 4) {
    const maybeZip = parts[parts.length - 1].replace(/\D/g, "").slice(0, 5);
    if (maybeZip.length === 5) parts[parts.length - 1] = maybeZip;
  }

  return parts.join(", ");
}

/** Build lookup variants — try normalized forms until one geocodes. */
export function buildAddressLookupVariants(raw: string): string[] {
  const trimmed = raw.trim().replace(/\s+/g, " ");
  if (!trimmed) return [];

  const normalized = normalizeUsAddressQuery(trimmed);
  const variants = new Set<string>([trimmed, normalized]);

  const noZip = trimmed.replace(/,?\s*\d{5}(-\d{4})?\s*$/, "").trim();
  if (noZip && noZip !== trimmed) {
    variants.add(noZip);
    variants.add(normalizeUsAddressQuery(noZip));
  }

  variants.add(`${trimmed}, USA`);
  variants.add(`${normalized}, USA`);

  return Array.from(variants).filter((v) => v.length >= 3);
}

/** Score how well a suggestion matches typed text (case-insensitive). */
export function scoreAddressMatch(typed: string, candidate: string): number {
  const a = normalizeAddressKey(typed);
  const b = normalizeAddressKey(candidate);
  if (a === b) return 100;
  if (b.includes(a) || a.includes(b)) return 80;
  const aParts = new Set(a.split(" "));
  const bParts = b.split(" ");
  let hits = 0;
  for (const p of bParts) {
    if (aParts.has(p)) hits += 1;
  }
  return hits > 0 ? Math.min(70, hits * 12) : 0;
}

export function bestMatchingSuggestion<T extends { label: string; query: string }>(
  typed: string,
  suggestions: T[],
): T | null {
  if (!suggestions.length) return null;
  let best: T | null = null;
  let bestScore = 0;
  for (const s of suggestions) {
    const score = Math.max(scoreAddressMatch(typed, s.label), scoreAddressMatch(typed, s.query));
    if (score > bestScore) {
      bestScore = score;
      best = s;
    }
  }
  return bestScore >= 40 ? best : null;
}
