/**
 * Legistar Web API — official local government meeting calendars (Granicus).
 * Docs: https://webapi.legistar.com/
 *
 * Live nearby search: geocode ZIP → find Legistar sites within radius → fetch in parallel.
 */

import type { CivicEventCategory, FilteredCivicEvent } from "./civicEventsTypes";
import {
  DEFAULT_EVENTS_RADIUS_MILES,
  findLegistarSitesNear,
  resolveLegistarJurisdiction,
  type LegistarJurisdiction,
} from "./legistarClients";

export type { FilteredCivicEvent } from "./civicEventsTypes";
export {
  resolveLegistarJurisdiction,
  DEFAULT_EVENTS_RADIUS_MILES,
  type LegistarJurisdiction,
} from "./legistarClients";

export const LEGISTAR_API_BASE = "https://webapi.legistar.com/v1";

export interface LegistarEvent {
  EventId: number;
  EventBodyName?: string;
  EventDate?: string;
  EventTime?: string;
  EventLocation?: string;
  EventComment?: string;
  EventInSiteURL?: string;
  EventAgendaStatusName?: string;
}

export interface LegistarFetchResult {
  events: FilteredCivicEvent[];
  jurisdiction: LegistarJurisdiction;
  sitesQueried?: string[];
  sitesMatched?: string[];
  radiusMiles?: number;
}

export interface GeoPoint {
  lat: number;
  lng: number;
  city?: string;
  state?: string;
}

function formatDisplayDate(iso?: string): string {
  if (!iso) return "Date TBD";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function isPlaceholderMeeting(event: LegistarEvent): boolean {
  const comment = (event.EventComment || "").toLowerCase();
  return comment.includes("no meeting");
}

function categoryForBody(bodyName: string): CivicEventCategory {
  const lower = bodyName.toLowerCase();
  if (lower.includes("council") || lower.includes("commission") || lower.includes("committee")) {
    return "Community";
  }
  if (lower.includes("budget") || lower.includes("planning") || lower.includes("legislation")) {
    return "Education";
  }
  return "Community";
}

function meetingDescription(event: LegistarEvent, label: string): string {
  const body = event.EventBodyName || "Public meeting";
  const comment = event.EventComment?.trim();
  if (comment && !comment.toLowerCase().includes("no meeting")) {
    return comment.length <= 220 ? comment : `${comment.slice(0, 217)}…`;
  }
  return `Official ${label} ${body} — open to the public. Agendas and video on the city Legistar portal.`;
}

export function legistarEventToCivicEvent(
  event: LegistarEvent,
  jurisdictionLabel: string,
  opts?: { distanceMiles?: number; cityLabel?: string },
): FilteredCivicEvent {
  const body = event.EventBodyName || "Public Meeting";
  const distance =
    opts?.distanceMiles != null ? ` · ${opts.distanceMiles.toFixed(0)} mi away` : "";

  return {
    id: `legistar-${event.EventId}-${jurisdictionLabel.replace(/\W+/g, "").slice(0, 24)}`,
    title: `${body}${opts?.cityLabel ? ` (${opts.cityLabel})` : ""}`,
    description: meetingDescription(event, jurisdictionLabel) + distance,
    date: formatDisplayDate(event.EventDate),
    dateIso: event.EventDate ? String(event.EventDate).slice(0, 10) : undefined,
    time: event.EventTime?.trim() || "See agenda",
    location: event.EventLocation?.trim() || opts?.cityLabel || jurisdictionLabel,
    category: categoryForBody(body),
    url: event.EventInSiteURL,
    isVirtual: false,
    ageAppropriate: true,
    source: "legistar",
  };
}

function todayFilterDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export async function geocodeZip(zip: string): Promise<GeoPoint | null> {
  const cleaned = zip.replace(/\D/g, "").slice(0, 5);
  if (cleaned.length !== 5) return null;
  try {
    const res = await fetch(`https://api.zippopotam.us/us/${cleaned}`, {
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      places?: {
        latitude: string;
        longitude: string;
        "place name": string;
        "state abbreviation": string;
      }[];
    };
    const place = data.places?.[0];
    if (!place) return null;
    return {
      lat: Number(place.latitude),
      lng: Number(place.longitude),
      city: place["place name"],
      state: place["state abbreviation"],
    };
  } catch {
    return null;
  }
}

export async function fetchLegistarEvents(
  client: string,
  options?: { limit?: number; daysAhead?: number },
): Promise<LegistarEvent[]> {
  const limit = options?.limit ?? 25;
  const daysAhead = options?.daysAhead ?? 90;
  const start = todayFilterDate();
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + daysAhead);
  const end = endDate.toISOString().slice(0, 10);

  const params = new URLSearchParams({
    $top: String(Math.min(limit * 2, 80)),
    $orderby: "EventDate asc",
    $filter: `EventDate ge datetime'${start}' and EventDate le datetime'${end}'`,
  });

  const url = `${LEGISTAR_API_BASE}/${encodeURIComponent(client)}/events?${params}`;
  const raw = (await fetchLegistarJson(url, client)) as LegistarEvent[];
  if (!Array.isArray(raw)) {
    throw new Error(`Legistar returned unexpected data for ${client}`);
  }

  return raw.filter((e) => !isPlaceholderMeeting(e)).slice(0, limit);
}

/** Direct Legistar fetch; in the browser use JSONP (Legistar supports `callback=`) to bypass CORS. */
async function fetchLegistarJson(url: string, client: string): Promise<unknown> {
  if (typeof window !== "undefined") {
    try {
      return await fetchLegistarJsonp(url);
    } catch {
      // fall through to direct fetch (may work on some hosts / during SSR tools)
    }
  }

  const res = await fetch(url, {
    signal: AbortSignal.timeout(15000),
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Legistar ${res.status} for ${client}: ${text.slice(0, 120) || res.statusText}`);
  }
  return res.json();
}

function fetchLegistarJsonp(url: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const cbName = `__civicLegistar_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    const script = document.createElement("script");
    let settled = false;

    const cleanup = () => {
      window.clearTimeout(timer);
      try {
        delete (window as unknown as Record<string, unknown>)[cbName];
      } catch {
        (window as unknown as Record<string, unknown>)[cbName] = undefined;
      }
      script.remove();
    };

    const finish = (fn: () => void) => {
      if (settled) return;
      settled = true;
      cleanup();
      fn();
    };

    const timer = window.setTimeout(() => {
      finish(() => reject(new Error("Legistar JSONP timeout")));
    }, 15000);

    (window as unknown as Record<string, unknown>)[cbName] = (data: unknown) => {
      finish(() => resolve(data));
    };

    script.onerror = () => {
      finish(() => reject(new Error("Legistar JSONP network error")));
    };

    const u = new URL(url);
    u.searchParams.set("callback", cbName);
    script.src = u.toString();
    document.head.appendChild(script);
  });
}

/**
 * Live Legistar meetings from every mapped city hall within `radiusMiles` of the ZIP.
 */
export async function fetchNearbyLegistarMeetings(opts: {
  zip: string;
  city?: string;
  state?: string;
  radiusMiles?: number;
  maxSites?: number;
  limitPerSite?: number;
  maxEvents?: number;
}): Promise<LegistarFetchResult> {
  const radiusMiles = opts.radiusMiles ?? DEFAULT_EVENTS_RADIUS_MILES;
  const maxSites = opts.maxSites ?? 20;
  const limitPerSite = opts.limitPerSite ?? 10;
  const maxEvents = opts.maxEvents ?? 60;

  const geo = await geocodeZip(opts.zip);
  if (!geo) {
    return fetchLegistarMeetingsForLocation(opts.city || "Sacramento", opts.state || "CA", opts.zip);
  }

  const nearby = findLegistarSitesNear(geo.lat, geo.lng, radiusMiles).slice(0, maxSites);
  if (!nearby.length) {
    throw new Error(`No Legistar cities mapped within ${radiusMiles} miles of ZIP ${opts.zip}.`);
  }

  const batches = await Promise.all(
    nearby.map(async (site) => {
      try {
        const raw = await fetchLegistarEvents(site.client, { limit: limitPerSite });
        return raw.map((e) => ({
          sortKey: e.EventDate || "",
          event: legistarEventToCivicEvent(e, site.label, {
            distanceMiles: site.distanceMiles,
            cityLabel: site.city,
          }),
        }));
      } catch {
        return [] as Array<{ sortKey: string; event: FilteredCivicEvent }>;
      }
    }),
  );

  const events = batches
    .flat()
    .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
    .map((x) => x.event)
    .slice(0, maxEvents);

  const matched = nearby.filter((_, i) => batches[i].length > 0);
  const primary = matched[0] || nearby[0];

  return {
    events,
    jurisdiction: {
      client: primary.client,
      label:
        matched.length > 1
          ? `${matched.length} cities within ${radiusMiles} mi`
          : primary.label,
      regionalFallback:
        matched.length !== 1 || primary.city.toLowerCase() !== (opts.city || "").toLowerCase(),
      regionalNote: `Live Legistar meetings within ${radiusMiles} miles of ZIP ${opts.zip}${
        geo.city ? ` (${geo.city}, ${geo.state})` : ""
      }.`,
      distanceMiles: primary.distanceMiles,
    },
    sitesQueried: nearby.map((s) => s.client),
    sitesMatched: matched.map((s) => s.client),
    radiusMiles,
  };
}

export async function fetchLegistarMeetingsForLocation(
  city: string,
  state: string,
  zip?: string,
): Promise<LegistarFetchResult> {
  if (zip && zip.replace(/\D/g, "").length === 5) {
    try {
      return await fetchNearbyLegistarMeetings({ zip, city, state });
    } catch {
      // fall through to single city
    }
  }

  const jurisdiction = resolveLegistarJurisdiction(city, state, zip);
  if (!jurisdiction) {
    throw new Error(`No Legistar jurisdiction mapped for ${city}, ${state}`);
  }

  let raw: LegistarEvent[];
  try {
    raw = await fetchLegistarEvents(jurisdiction.client);
  } catch (err) {
    if (jurisdiction.regionalFallback) throw err;
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("not set up") || msg.includes("Legistar 500")) {
      throw new Error(`${city} is not on the public Legistar API. Try a nearby major city.`);
    }
    throw err;
  }

  const events = raw.map((e) => legistarEventToCivicEvent(e, jurisdiction.label));
  return { events, jurisdiction };
}
