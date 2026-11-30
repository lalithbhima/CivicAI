/**
 * Ticketmaster Discovery API v2
 * Free tier: developer.ticketmaster.com — CORS-enabled for browser use.
 * Docs: https://developer.ticketmaster.com/products-and-docs/apis/discovery-api/v2/
 */

import { resolveTicketmasterApiKey } from "./ticketmasterCredentials";

const TM_BASE = "https://app.ticketmaster.com/discovery/v2";

/** Default radius for ZIP-based event search (Ticketmaster Discovery API). */
export const DEFAULT_ZIP_RADIUS_MILES = 100;

export interface TicketmasterEvent {
  id: string;
  name: string;
  description?: string;
  url?: string;
  startDate?: string;
  startTime?: string;
  startDateTime?: string;
  venueName?: string;
  venueAddress?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  classification?: string;
  genre?: string;
  imageUrl?: string;
  isVirtual?: boolean;
}

function resolveApiKey(explicit?: string): string {
  const key = resolveTicketmasterApiKey(explicit);
  if (!key) throw new Error("Ticketmaster API key not configured. Add TICKETMASTER_API_KEY to .env");
  return key;
}

function formatDate(iso?: string): string {
  if (!iso) return "Date TBD";
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("en-US", {
      weekday: "short",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

function formatTime(iso?: string): string {
  if (!iso) return "See event page";
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  } catch {
    return "See event page";
  }
}

function parseEvent(raw: Record<string, unknown>): TicketmasterEvent | null {
  const id = raw.id as string | undefined;
  const name = raw.name as string | undefined;
  if (!id || !name) return null;

  const dates = raw.dates as { start?: { localDate?: string; localTime?: string; dateTime?: string } } | undefined;
  const start = dates?.start;
  const embedded = raw._embedded as { venues?: Array<Record<string, unknown>> } | undefined;
  const venue = embedded?.venues?.[0];
  const addr = venue?.address as { line1?: string } | undefined;
  const cityObj = venue?.city as { name?: string } | undefined;
  const stateObj = venue?.state as { stateCode?: string; name?: string } | undefined;
  const classifications = raw.classifications as Array<{ segment?: { name?: string }; genre?: { name?: string } }> | undefined;
  const cls = classifications?.[0];
  const images = raw.images as Array<{ url?: string; ratio?: string }> | undefined;
  const imageUrl = images?.find((i) => i.ratio === "16_9")?.url || images?.[0]?.url;

  const line1 = addr?.line1 || "";
  const venueName = (venue?.name as string) || "";
  const venueAddress = [venueName, line1, cityObj?.name, stateObj?.stateCode].filter(Boolean).join(", ");

  return {
    id,
    name,
    description: (raw.info as string) || (raw.pleaseNote as string) || undefined,
    url: raw.url as string | undefined,
    startDate: start?.localDate,
    startTime: start?.localTime,
    startDateTime: start?.dateTime,
    venueName,
    venueAddress,
    city: cityObj?.name,
    state: stateObj?.stateCode,
    postalCode: venue?.postalCode as string | undefined,
    classification: cls?.segment?.name,
    genre: cls?.genre?.name,
    imageUrl,
    isVirtual: Boolean((raw.outlets as unknown[])?.length && !venue),
  };
}

export async function searchEventsNearZip(options: {
  postalCode: string;
  stateCode?: string;
  radiusMiles?: number;
  size?: number;
  keyword?: string;
  classificationName?: string;
  apiKey?: string;
}): Promise<TicketmasterEvent[]> {
  const key = resolveApiKey(options.apiKey);
  const qs = new URLSearchParams({
    apikey: key,
    postalCode: options.postalCode,
    countryCode: "US",
    radius: String(options.radiusMiles ?? DEFAULT_ZIP_RADIUS_MILES),
    unit: "miles",
    size: String(Math.min(options.size ?? 40, 50)),
    sort: "date,asc",
  });
  if (options.stateCode) qs.set("stateCode", options.stateCode.toUpperCase());
  if (options.keyword?.trim()) qs.set("keyword", options.keyword.trim());
  if (options.classificationName?.trim()) qs.set("classificationName", options.classificationName.trim());

  const now = new Date();
  qs.set("startDateTime", now.toISOString().replace(/\.\d{3}Z$/, "Z"));

  const res = await fetch(`${TM_BASE}/events.json?${qs}`);
  const data = (await res.json()) as {
    _embedded?: { events?: Array<Record<string, unknown>> };
    fault?: { faultstring?: string; detail?: { errorcode?: string } };
    errors?: Array<{ detail?: string }>;
  };

  if (!res.ok || data.fault) {
    const code = data.fault?.detail?.errorcode;
    if (res.status === 401 || code === "oauth.v2.InvalidApiKey") {
      throw new Error(
        "Invalid Ticketmaster API key. Get a free key at developer.ticketmaster.com and set TICKETMASTER_API_KEY in .env",
      );
    }
    const msg = data.fault?.faultstring || data.errors?.[0]?.detail || `Ticketmaster error (${res.status})`;
    throw new Error(msg);
  }

  return (data._embedded?.events || [])
    .map((e) => parseEvent(e))
    .filter((e): e is TicketmasterEvent => e !== null);
}

/** State-wide search (no ZIP/radius) when local results are empty. */
export async function searchEventsInState(options: {
  stateCode: string;
  size?: number;
  keyword?: string;
  apiKey?: string;
}): Promise<TicketmasterEvent[]> {
  const key = resolveApiKey(options.apiKey);
  const qs = new URLSearchParams({
    apikey: key,
    stateCode: options.stateCode.toUpperCase(),
    countryCode: "US",
    size: String(Math.min(options.size ?? 40, 50)),
    sort: "date,asc",
  });
  if (options.keyword?.trim()) qs.set("keyword", options.keyword.trim());

  const now = new Date();
  qs.set("startDateTime", now.toISOString().replace(/\.\d{3}Z$/, "Z"));

  const res = await fetch(`${TM_BASE}/events.json?${qs}`);
  const data = (await res.json()) as {
    _embedded?: { events?: Array<Record<string, unknown>> };
    fault?: { faultstring?: string; detail?: { errorcode?: string } };
    errors?: Array<{ detail?: string }>;
  };

  if (!res.ok || data.fault) {
    const code = data.fault?.detail?.errorcode;
    if (res.status === 401 || code === "oauth.v2.InvalidApiKey") {
      throw new Error(
        "Invalid Ticketmaster API key. Get a free key at developer.ticketmaster.com and set TICKETMASTER_API_KEY in .env",
      );
    }
    const msg = data.fault?.faultstring || data.errors?.[0]?.detail || `Ticketmaster error (${res.status})`;
    throw new Error(msg);
  }

  return (data._embedded?.events || [])
    .map((e) => parseEvent(e))
    .filter((e): e is TicketmasterEvent => e !== null);
}

async function searchEventsInStateMulti(
  options: Omit<Parameters<typeof searchEventsInState>[0], "keyword" | "size"> & {
    keywords?: string[];
    sizePerQuery?: number;
  },
): Promise<TicketmasterEvent[]> {
  const keywords = options.keywords?.length ? options.keywords : [undefined];
  const size = options.sizePerQuery ?? 25;
  const seen = new Map<string, TicketmasterEvent>();

  for (const keyword of keywords) {
    try {
      const batch = await searchEventsInState({
        stateCode: options.stateCode,
        apiKey: options.apiKey,
        keyword,
        size,
      });
      for (const e of batch) seen.set(e.id, e);
    } catch (err) {
      if (keywords.length === 1) throw err;
    }
  }

  return [...seen.values()];
}

export type EventSearchScope = "zip" | "state";

/** ZIP (100 mi) → state until events are found. */
export async function searchEventsWithLocationFallback(options: {
  postalCode: string;
  stateCode?: string;
  radiusMiles?: number;
  apiKey?: string;
  keywords?: string[];
  sizePerQuery?: number;
}): Promise<{ events: TicketmasterEvent[]; scope: EventSearchScope }> {
  const keywords = options.keywords?.length ? options.keywords : [undefined];
  const sizePerQuery = options.sizePerQuery ?? 20;
  const radiusMiles = options.radiusMiles ?? DEFAULT_ZIP_RADIUS_MILES;
  const base = {
    postalCode: options.postalCode,
    stateCode: options.stateCode,
    apiKey: options.apiKey,
    keywords,
    sizePerQuery,
    radiusMiles,
  };

  const events = await searchEventsNearZipMulti(base);
  if (events.length) return { events, scope: "zip" };

  if (options.stateCode) {
    const stateEvents = await searchEventsInStateMulti({
      stateCode: options.stateCode,
      apiKey: options.apiKey,
      keywords,
      sizePerQuery,
    });
    if (stateEvents.length) return { events: stateEvents, scope: "state" };
  }

  return { events: [], scope: "zip" };
}

/** Merge multiple Discovery API result sets (max 50 per call per docs). */
export async function searchEventsNearZipMulti(
  options: Omit<Parameters<typeof searchEventsNearZip>[0], "keyword" | "size"> & {
    keywords?: string[];
    sizePerQuery?: number;
  },
): Promise<TicketmasterEvent[]> {
  const keywords = options.keywords?.length ? options.keywords : [undefined];
  const size = options.sizePerQuery ?? 25;
  const seen = new Map<string, TicketmasterEvent>();

  for (const keyword of keywords) {
    try {
      const batch = await searchEventsNearZip({
        postalCode: options.postalCode,
        stateCode: options.stateCode,
        radiusMiles: options.radiusMiles,
        apiKey: options.apiKey,
        keyword,
        size,
      });
      for (const e of batch) seen.set(e.id, e);
    } catch (err) {
      if (keywords.length === 1) throw err;
      /* optional keyword searches may return empty — continue */
    }
  }

  return [...seen.values()];
}

export function ticketmasterToDisplayFields(event: TicketmasterEvent) {
  const date = event.startDate
    ? formatDate(event.startDateTime || `${event.startDate}T${event.startTime || "12:00:00"}`)
    : formatDate(event.startDateTime);
  const time = event.startTime || formatTime(event.startDateTime);
  return {
    date,
    time,
    location: event.venueAddress || event.city || "See event page",
  };
}
