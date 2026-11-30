/**
 * Live attendable public-meeting pins from Legistar (US city/county portals).
 * Geocodes real EventLocation addresses; works nationwide via mapped + resolved clients.
 */

import type { ImpactPin, ImpactPinKind } from "@/data/impactMapData";
import { buildAddressLookupVariants } from "@/lib/addressNormalize";
import {
  DEFAULT_EVENTS_RADIUS_MILES,
  findLegistarSitesNear,
  LEGISTAR_SITES,
  milesBetween,
  resolveLegistarJurisdiction,
  type LegistarSite,
} from "@shared/legistarClients";
import {
  fetchLegistarEvents,
  geocodeZip,
  LEGISTAR_API_BASE,
  type LegistarEvent,
} from "@shared/legistarApi";

export const IMPACT_MAP_REFRESH_MS = 5 * 60 * 1000;
export const IMPACT_MAP_RADIUS_MILES = DEFAULT_EVENTS_RADIUS_MILES;

const geocodeCache = new Map<string, { lat: number; lng: number } | null>();

function kindFromBody(bodyName: string): ImpactPinKind {
  const lower = bodyName.toLowerCase();
  if (/housing|planning|zoning|rent|afford/.test(lower)) return "housing";
  if (/budget|finance|grant|fund|appropriation/.test(lower)) return "funding-win";
  if (/volunteer|service|park|recreation|youth advisory/.test(lower)) return "volunteer";
  return "project";
}

function isPlaceholderMeeting(event: LegistarEvent): boolean {
  return (event.EventComment || "").toLowerCase().includes("no meeting");
}

function isVirtualVenue(venue: string): boolean {
  const v = venue.toLowerCase();
  return /virtual|zoom|online|remote|telecon|webinar|teams/.test(v);
}

async function geocodeUSAddress(query: string): Promise<{ lat: number; lng: number } | null> {
  const trimmed = query.trim();
  if (!trimmed) return null;

  const cacheKey = trimmed.toLowerCase();
  if (geocodeCache.has(cacheKey)) return geocodeCache.get(cacheKey) ?? null;

  for (const q of buildAddressLookupVariants(trimmed).slice(0, 4)) {
    try {
      const url =
        `https://geocoding.geo.census.gov/geocoder/locations/onelineaddress` +
        `?address=${encodeURIComponent(q)}` +
        `&benchmark=Public_AR_Current&format=json`;
      const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
      if (!res.ok) continue;
      const data = (await res.json()) as {
        result?: { addressMatches?: Array<{ coordinates?: { x: number; y: number } }> };
      };
      const coords = data.result?.addressMatches?.[0]?.coordinates;
      if (coords && typeof coords.x === "number" && typeof coords.y === "number") {
        const point = { lat: coords.y, lng: coords.x };
        geocodeCache.set(cacheKey, point);
        return point;
      }
    } catch {
      // try next variant
    }
  }

  geocodeCache.set(cacheKey, null);
  return null;
}

async function geocodeVenue(
  venue: string,
  city: string,
  state: string,
): Promise<{ lat: number; lng: number } | null> {
  const v = venue.trim();
  if (!v || isVirtualVenue(v)) return null;

  const queries = [
    `${v}, ${city}, ${state}`,
    v.includes(city) ? `${v}, ${state}` : `${v}, ${city}, ${state}, USA`,
    `${siteCityHallLabel(city)}, ${city}, ${state}`,
  ];

  for (const q of queries) {
    const hit = await geocodeUSAddress(q);
    if (hit) return hit;
  }
  return null;
}

function siteCityHallLabel(city: string): string {
  return `City Hall, ${city}`;
}

function jitter(index: number, base: { lat: number; lng: number }): { lat: number; lng: number } {
  const angle = (index % 8) * (Math.PI / 4);
  const r = 0.0015 * (1 + (index % 3));
  return {
    lat: base.lat + Math.sin(angle) * r,
    lng: base.lng + Math.cos(angle) * r,
  };
}

function meetingSummary(
  event: LegistarEvent,
  site: LegistarSite,
  venueLabel: string,
  distanceMiles?: number,
): string {
  const parts: string[] = [];
  if (event.EventDate) {
    const d = new Date(event.EventDate);
    if (!Number.isNaN(d.getTime())) {
      parts.push(
        d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
      );
    }
  }
  if (event.EventTime?.trim()) parts.push(event.EventTime.trim());
  parts.push(venueLabel);
  const comment = event.EventComment?.trim();
  if (comment && !comment.toLowerCase().includes("no meeting")) {
    parts.push(comment.length <= 100 ? comment : `${comment.slice(0, 97)}…`);
  } else {
    parts.push("Open to the public — agendas on Legistar.");
  }
  if (distanceMiles != null) parts.push(`${distanceMiles.toFixed(0)} mi from your address`);
  return parts.join(" · ");
}

async function resolvePinCoordinates(
  event: LegistarEvent,
  site: LegistarSite,
  index: number,
): Promise<{ lat: number; lng: number; venueLabel: string }> {
  const venueRaw = event.EventLocation?.trim() || "";
  const venueLabel = venueRaw || site.label;

  if (venueRaw && !isVirtualVenue(venueRaw)) {
    const geocoded = await geocodeVenue(venueRaw, site.city, site.state);
    if (geocoded) {
      const distFromSite = milesBetween(geocoded, site);
      if (distFromSite <= 120) {
        return { ...jitter(index, geocoded), venueLabel };
      }
    }
  }

  return { ...jitter(index, site), venueLabel };
}

async function legistarEventToImpactPin(
  event: LegistarEvent,
  site: LegistarSite,
  index: number,
  distanceMiles?: number,
): Promise<ImpactPin> {
  const body = event.EventBodyName || "Public meeting";
  const coords = await resolvePinCoordinates(event, site, index);

  return {
    id: `legistar-${site.client}-${event.EventId}`,
    title: `${body} (${site.city}, ${site.state})`,
    kind: kindFromBody(body),
    zip: "",
    city: site.city,
    state: site.state,
    lat: coords.lat,
    lng: coords.lng,
    summary: meetingSummary(event, site, coords.venueLabel, distanceMiles),
    org: site.label,
    venue: coords.venueLabel,
    eventDate: event.EventDate ? String(event.EventDate).slice(0, 10) : undefined,
    eventTime: event.EventTime?.trim(),
    url: event.EventInSiteURL,
    legistarClient: site.client,
    source: "legistar",
    distanceMiles,
  };
}

function siteFromJurisdiction(
  client: string,
  label: string,
  city: string,
  state: string,
  lat: number,
  lng: number,
): LegistarSite {
  return { client, label, city, state, lat, lng };
}

async function quickImpactPin(
  event: LegistarEvent,
  site: LegistarSite,
  index: number,
  distanceMiles?: number,
): Promise<ImpactPin> {
  const body = event.EventBodyName || "Public meeting";
  const venueLabel = event.EventLocation?.trim() || site.label;
  const coords = jitter(index, site);
  return {
    id: `legistar-${site.client}-${event.EventId}`,
    title: `${body} (${site.city}, ${site.state})`,
    kind: kindFromBody(body),
    zip: "",
    city: site.city,
    state: site.state,
    lat: coords.lat,
    lng: coords.lng,
    summary: meetingSummary(event, site, venueLabel, distanceMiles),
    org: site.label,
    venue: venueLabel,
    eventDate: event.EventDate ? String(event.EventDate).slice(0, 10) : undefined,
    eventTime: event.EventTime?.trim(),
    url: event.EventInSiteURL,
    legistarClient: site.client,
    source: "legistar",
    distanceMiles,
  };
}

async function fetchSitePins(
  site: LegistarSite,
  limit = 12,
  distanceMiles?: number,
  geocodeVenues = true,
): Promise<ImpactPin[]> {
  try {
    const raw = await fetchLegistarEvents(site.client, { limit });
    const events = raw.filter((e) => !isPlaceholderMeeting(e));
    if (!geocodeVenues) {
      return Promise.all(events.map((e, i) => quickImpactPin(e, site, i, distanceMiles)));
    }
    const pins: ImpactPin[] = [];
    for (let i = 0; i < events.length; i++) {
      pins.push(await legistarEventToImpactPin(events[i], site, i, distanceMiles));
    }
    return pins;
  } catch {
    return [];
  }
}

/** Probe whether a Legistar client slug responds (for any US city not in our static list). */
async function probeLegistarClient(client: string): Promise<boolean> {
  try {
    const url = `${LEGISTAR_API_BASE}/${encodeURIComponent(client)}/events?$top=1`;
    const res = await fetch(url, { signal: AbortSignal.timeout(8000), cache: "no-store" });
    return res.ok;
  } catch {
    return false;
  }
}

async function expandSitesForPoint(
  lat: number,
  lng: number,
  city?: string,
  state?: string,
  zip?: string,
  radiusMiles = IMPACT_MAP_RADIUS_MILES,
): Promise<Array<LegistarSite & { distanceMiles: number }>> {
  const nearby = findLegistarSitesNear(lat, lng, radiusMiles);
  const seen = new Set(nearby.map((s) => s.client));

  const jur = resolveLegistarJurisdiction(city || "", state || "", zip);
  if (jur && !seen.has(jur.client)) {
    const mapped = LEGISTAR_SITES.find((s) => s.client === jur.client);
    if (mapped) {
      nearby.push({ ...mapped, distanceMiles: milesBetween({ lat, lng }, mapped) });
      seen.add(jur.client);
    } else if (await probeLegistarClient(jur.client)) {
      nearby.push({
        ...siteFromJurisdiction(jur.client, jur.label, city || "", state || "", lat, lng),
        distanceMiles: 0,
      });
      seen.add(jur.client);
    }
  }

  return nearby.sort((a, b) => a.distanceMiles - b.distanceMiles);
}

/** All mapped Legistar jurisdictions — upcoming public meetings nationwide. */
export async function fetchAllLegistarImpactPins(): Promise<ImpactPin[]> {
  const batchSize = 10;
  const limitPerSite = 10;
  const all: ImpactPin[] = [];

  for (let i = 0; i < LEGISTAR_SITES.length; i += batchSize) {
    const batch = LEGISTAR_SITES.slice(i, i + batchSize);
    const chunks = await Promise.all(
      batch.map((site) => fetchSitePins(site, limitPerSite, undefined, false)),
    );
    all.push(...chunks.flat());
  }

  return all.sort((a, b) => (a.eventDate || "").localeCompare(b.eventDate || ""));
}

export interface NearbyImpactFetchResult {
  pins: ImpactPin[];
  center: { lat: number; lng: number; city?: string; state?: string } | null;
  sitesMatched: number;
  radiusMiles: number;
}

/** Meetings within radius of any US address — Legistar live + geocoded venues. */
export async function fetchNearbyLegistarImpactPins(opts: {
  zip: string;
  city?: string;
  state?: string;
  addressQuery?: string;
  radiusMiles?: number;
  maxSites?: number;
  limitPerSite?: number;
}): Promise<NearbyImpactFetchResult> {
  const radiusMiles = opts.radiusMiles ?? IMPACT_MAP_RADIUS_MILES;
  const maxSites = opts.maxSites ?? 32;
  const limitPerSite = opts.limitPerSite ?? 14;
  const zip = opts.zip.replace(/\D/g, "").slice(0, 5);

  let center: { lat: number; lng: number; city?: string; state?: string } | null = null;

  if (opts.addressQuery?.trim()) {
    const fromAddress = await geocodeUSAddress(opts.addressQuery.trim());
    if (fromAddress) {
      center = {
        lat: fromAddress.lat,
        lng: fromAddress.lng,
        city: opts.city,
        state: opts.state,
      };
    }
  }

  if (!center && zip.length === 5) {
    const geo = await geocodeZip(zip);
    if (geo) center = { lat: geo.lat, lng: geo.lng, city: geo.city, state: geo.state };
  }

  if (!center) {
    return { pins: [], center: null, sitesMatched: 0, radiusMiles };
  }

  const sites = (
    await expandSitesForPoint(
      center.lat,
      center.lng,
      opts.city || center.city,
      opts.state || center.state,
      zip,
      radiusMiles,
    )
  ).slice(0, maxSites);

  if (!sites.length) {
    return { pins: [], center, sitesMatched: 0, radiusMiles };
  }

  const batches = await Promise.all(
    sites.map((site) => fetchSitePins(site, limitPerSite, site.distanceMiles, true)),
  );

  const pins = batches
    .flat()
    .sort((a, b) => (a.distanceMiles ?? 999) - (b.distanceMiles ?? 999) || (a.eventDate || "").localeCompare(b.eventDate || ""));

  return {
    pins,
    center,
    sitesMatched: sites.filter((_, i) => batches[i].length > 0).length,
    radiusMiles,
  };
}
