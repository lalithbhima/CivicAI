/**
 * Impact map pin types + map link helpers.
 * Live meeting data comes from Legistar via impactMapLegistar.ts.
 */

export type ImpactPinKind = "project" | "volunteer" | "housing" | "funding-win" | "pro-youth";
/** Alias used by ImpactMap page */
export type ImpactKind = ImpactPinKind;

export interface ImpactPin {
  id: string;
  title: string;
  kind: ImpactPinKind;
  zip: string;
  city: string;
  state?: string;
  lat: number;
  lng: number;
  summary: string;
  org?: string;
  /** Legistar meeting venue text */
  venue?: string;
  eventDate?: string;
  eventTime?: string;
  url?: string;
  legistarClient?: string;
  source?: "legistar" | "pro-youth";
  distanceMiles?: number;
  /** PRO Youth spotlight — larger map marker */
  featured?: boolean;
}

export const PRO_YOUTH_HQ = {
  lat: 38.5816,
  lng: -121.4944,
  city: "Sacramento",
  state: "CA",
  zip: "95814",
};

/** PRO Youth HQ pin — always on the map. */
export function buildProYouthFeaturedPins(): ImpactPin[] {
  return [
    {
      id: "pro-youth-hq",
      title: "PRO Youth and Families — Civic Academy HQ",
      kind: "pro-youth",
      featured: true,
      zip: PRO_YOUTH_HQ.zip,
      city: PRO_YOUTH_HQ.city,
      state: PRO_YOUTH_HQ.state,
      lat: PRO_YOUTH_HQ.lat,
      lng: PRO_YOUTH_HQ.lng,
      summary:
        "Home of CIVICAI Civic Academy — youth policy, civics programs, wellness support, and community advocacy.",
      org: "PRO Youth and Families",
      venue: "Sacramento, CA",
      url: "https://www.proyouthandfamilies.org",
      source: "pro-youth",
    },
  ];
}

export function filterImpactPinsByKind(
  pins: ImpactPin[],
  kind: ImpactPinKind | "all",
): ImpactPin[] {
  if (kind === "all") return pins;
  return pins.filter((p) => p.kind === kind);
}

/** Legistar + featured pins — PRO Youth always visible regardless of category filter. */
export function filterMapPins(
  pins: ImpactPin[],
  kind: ImpactPinKind | "all",
): ImpactPin[] {
  const featured = pins.filter((p) => p.featured || p.kind === "pro-youth");
  const rest = pins.filter((p) => !p.featured && p.kind !== "pro-youth");
  const filteredRest = filterImpactPinsByKind(rest, kind);
  const seen = new Set<string>();
  const out: ImpactPin[] = [];
  for (const p of [...featured, ...filteredRest]) {
    if (seen.has(p.id)) continue;
    seen.add(p.id);
    out.push(p);
  }
  return out;
}

export function getImpactPin(pins: ImpactPin[], id: string): ImpactPin | undefined {
  return pins.find((p) => p.id === id);
}

export function googleMapsUrl(pin: ImpactPin): string {
  const label = pin.venue || pin.title;
  const q = encodeURIComponent(`${label} @${pin.lat},${pin.lng}`);
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

export function appleMapsUrl(pin: ImpactPin): string {
  const label = pin.venue || pin.title;
  return `https://maps.apple.com/?ll=${pin.lat},${pin.lng}&q=${encodeURIComponent(label)}`;
}
