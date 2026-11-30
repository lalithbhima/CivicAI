import type { UserLocation } from "@/lib/userLocation";
import {
  DEFAULT_EVENTS_RADIUS_MILES,
  findLegistarSitesNear,
  locationCacheKey,
  milesBetween,
} from "@shared/legistarClients";
import { fetchNearbyLegistarMeetings, geocodeZip } from "@shared/legistarApi";
import type { FilteredCivicEvent } from "@shared/civicEventsTypes";
import { readJsonResponse } from "@shared/qrParse";

export type { FilteredCivicEvent };

interface NearbyEventsResponse {
  events?: FilteredCivicEvent[];
  message?: string;
  jurisdiction?: string;
  regionalFallback?: boolean;
  sitesMatched?: string[];
  sitesQueried?: string[];
  radiusMiles?: number;
  live?: boolean;
}

interface CacheEntry {
  events: FilteredCivicEvent[];
  jurisdiction: string;
  regionalFallback?: boolean;
  message?: string;
  client?: string;
  lat?: number;
  lng?: number;
  city?: string;
  state?: string;
}

interface LegistarCacheFile {
  fetchedAt: string;
  jurisdictions: Record<string, CacheEntry>;
}

const DEV_API_PORTS = [5001, 5000, 5002, 5003];

/** Soft-refresh interval — matches server Cache-Control (5 minutes). */
export const EVENTS_LIVE_REFRESH_MS = 5 * 60 * 1000;

function eventsQuery(location: UserLocation): string {
  return new URLSearchParams({
    zip: location.zip,
    state: location.state,
    city: location.city,
    radius: String(DEFAULT_EVENTS_RADIUS_MILES),
  }).toString();
}

function isJsonResponse(res: Response): boolean {
  return (res.headers.get("content-type") || "").includes("application/json");
}

async function tryEventsUrl(url: string): Promise<NearbyEventsResponse | null> {
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(45000),
      cache: "no-store",
    });
    if (!isJsonResponse(res) || !res.ok) return null;
    return readJsonResponse<NearbyEventsResponse>(res);
  } catch {
    return null;
  }
}

async function fetchViaEventsProxy(location: UserLocation): Promise<NearbyEventsResponse | null> {
  const qs = eventsQuery(location);
  const bases: string[] = [];

  const configured = import.meta.env.VITE_EVENTS_API_URL;
  if (typeof configured === "string" && configured.trim()) {
    bases.push(configured.replace(/\/$/, ""));
  }

  if (typeof window !== "undefined" && window.location?.origin) {
    bases.push(window.location.origin);
  }

  if (import.meta.env.DEV && typeof window !== "undefined") {
    const host = window.location.hostname || "localhost";
    for (const port of DEV_API_PORTS) {
      bases.push(`http://${host}:${port}`);
    }
  }

  const tried = new Set<string>();
  for (const base of bases) {
    const key = base.replace(/\/$/, "");
    if (tried.has(key)) continue;
    tried.add(key);
    const data = await tryEventsUrl(`${key}/api/events/nearby?${qs}`);
    if (data?.events?.length) return { ...data, live: true };
  }

  return null;
}

let cachePromise: Promise<LegistarCacheFile | null> | null = null;

function loadBuildCache(): Promise<LegistarCacheFile | null> {
  if (!cachePromise) {
    cachePromise = fetch(`/data/legistar-cache.json?t=${Date.now()}`, {
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .catch(() => null);
  }
  return cachePromise;
}

/** Geo-filter multi-city cache within 100 miles of ZIP (offline / failed-network fallback). */
async function lookupCacheNearby(
  location: UserLocation,
): Promise<NearbyEventsResponse | null> {
  const cache = await loadBuildCache();
  if (!cache?.jurisdictions) return null;

  const origin = await geocodeZip(location.zip);
  if (!origin) return null;

  const nearbyKeys = findLegistarSitesNear(origin.lat, origin.lng, DEFAULT_EVENTS_RADIUS_MILES);
  const events: FilteredCivicEvent[] = [];
  const matched: string[] = [];

  for (const site of nearbyKeys) {
    const key = locationCacheKey(site.city, site.state);
    const entry = cache.jurisdictions[key];
    if (!entry?.events?.length) continue;
    matched.push(site.client);
    for (const e of entry.events) {
      events.push({
        ...e,
        title: e.title.includes("(") ? e.title : `${e.title} (${site.city})`,
        description: e.description.includes("mi away")
          ? e.description
          : `${e.description} · ${site.distanceMiles.toFixed(0)} mi away`,
      });
    }
  }

  if (!events.length) {
    for (const entry of Object.values(cache.jurisdictions)) {
      if (entry.lat == null || entry.lng == null || !entry.events?.length) continue;
      const d = milesBetween(origin, { lat: entry.lat, lng: entry.lng });
      if (d > DEFAULT_EVENTS_RADIUS_MILES) continue;
      matched.push(entry.client || entry.city || "city");
      events.push(...entry.events);
    }
  }

  if (!events.length) return null;

  const updated = new Date(cache.fetchedAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return {
    events: events.slice(0, 60),
    jurisdiction:
      matched.length > 1
        ? `${matched.length} cities within ${DEFAULT_EVENTS_RADIUS_MILES} mi`
        : events[0]?.location || location.city,
    regionalFallback: true,
    sitesMatched: matched,
    radiusMiles: DEFAULT_EVENTS_RADIUS_MILES,
    live: false,
    message: `Nearby Legistar meetings (cached ${updated}). Live refresh will retry automatically.`,
  };
}

function formatSuccessMessage(data: NearbyEventsResponse, locationLabel: string): string {
  if (data.message) return data.message;
  const radius = data.radiusMiles ?? DEFAULT_EVENTS_RADIUS_MILES;
  const matched = data.sitesMatched?.length ?? 0;
  if (matched > 1) {
    return `Live Legistar meetings from ${matched} cities within ${radius} miles of ${locationLabel}.`;
  }
  return `Live public meetings within ${radius} miles of ${locationLabel} via Legistar.`;
}

/**
 * Prefer LIVE CIVICAI proxy (Express / Cloud Function), then live Legistar in the browser
 * (CORS relays when needed — same pattern as Voting’s direct Google Civic fetch),
 * then geo-filtered multi-city cache.
 */
export async function fetchLiveEventsNearLocation(
  location: UserLocation,
  locationLabel: string,
): Promise<{ events: FilteredCivicEvent[]; source: "live" | "unavailable"; message?: string }> {
  try {
    const proxy = await fetchViaEventsProxy(location);
    if (proxy?.events?.length) {
      return {
        events: proxy.events,
        source: "live",
        message: formatSuccessMessage(proxy, locationLabel),
      };
    }

    try {
      const direct = await fetchNearbyLegistarMeetings({
        zip: location.zip,
        city: location.city,
        state: location.state,
        radiusMiles: DEFAULT_EVENTS_RADIUS_MILES,
      });
      if (direct.events.length) {
        return {
          events: direct.events,
          source: "live",
          message:
            direct.jurisdiction.regionalNote ||
            formatSuccessMessage(
              {
                events: direct.events,
                jurisdiction: direct.jurisdiction.label,
                sitesMatched: direct.sitesMatched,
                radiusMiles: direct.radiusMiles,
              },
              locationLabel,
            ),
        };
      }
    } catch {
      // CORS / network — try cache
    }

    const cached = await lookupCacheNearby(location);
    if (cached?.events?.length) {
      return {
        events: cached.events,
        source: "live",
        message: formatSuccessMessage(cached, locationLabel),
      };
    }

    return {
      events: [],
      source: "live",
      message: `No upcoming public meetings found within ${DEFAULT_EVENTS_RADIUS_MILES} miles of ${locationLabel}. Showing local curated events.`,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Legistar API unavailable";
    return {
      events: [],
      source: "unavailable",
      message: `${msg} Showing local curated events.`,
    };
  }
}
