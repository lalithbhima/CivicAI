/**
 * Congress.gov API v3 (Library of Congress) via api.data.gov
 * Docs: https://api.congress.gov/
 */

import { resolveDataGovApiKey } from "./dataGovCredentials";

const CONGRESS_API_BASE = "https://api.congress.gov/v3";

export interface CongressMemberSummary {
  bioguideId: string;
  name: string;
  partyName?: string;
  state?: string;
  district?: number;
  depiction?: { imageUrl?: string; attribution?: string };
  terms?: {
    item?: Array<{
      chamber?: string;
      startYear?: number;
      endYear?: number;
      memberType?: string;
    }>;
  };
  url?: string;
  updateDate?: string;
}

export interface CongressMemberDetail extends CongressMemberSummary {
  directOrderName?: string;
  firstName?: string;
  lastName?: string;
  birthYear?: string;
  currentMember?: boolean;
  officialWebsiteUrl?: string;
  state?: string;
  addressInformation?: {
    city?: string;
    district?: string;
    officeAddress?: string;
    phoneNumber?: string;
    zipCode?: number;
  };
  partyHistory?: Array<{ partyName?: string; partyAbbreviation?: string; startYear?: number }>;
  terms?: {
    item?: Array<{
      chamber?: string;
      congress?: number;
      startYear?: number;
      endYear?: number;
      memberType?: string;
      stateCode?: string;
      stateName?: string;
      district?: number;
    }>;
  };
  leadership?: Array<{ type?: string; congress?: number }>;
  sponsoredLegislation?: { count?: number; url?: string };
  cosponsoredLegislation?: { count?: number; url?: string };
}

export interface CongressCommittee {
  name?: string;
  chamber?: string;
  systemCode?: string;
  url?: string;
  updateDate?: string;
}

export interface CongressLegislationItem {
  congress?: number;
  type?: string;
  number?: number;
  title?: string;
  url?: string;
  latestAction?: { actionDate?: string; text?: string };
}

function resolveApiKey(explicit?: string): string {
  if (explicit?.trim()) return explicit.trim();
  if (typeof process !== "undefined" && process.env?.DATA_GOV_API_KEY?.trim()) {
    return process.env.DATA_GOV_API_KEY.trim();
  }
  const viteEnv =
    typeof import.meta !== "undefined" && import.meta.env
      ? (import.meta.env.VITE_DATA_GOV_API_KEY as string | undefined)
      : undefined;
  return resolveDataGovApiKey(viteEnv);
}

function fetchTimeoutSignal(ms: number): AbortSignal | undefined {
  if (typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function") {
    return AbortSignal.timeout(ms);
  }
  return undefined;
}

async function congressFetch<T>(
  path: string,
  params: Record<string, string | number | boolean | undefined> = {},
  apiKey?: string
): Promise<T> {
  const key = resolveApiKey(apiKey);
  if (!key) {
    throw new Error("Congress.gov API key is not configured.");
  }

  // Query param only — avoids CORS preflight in browsers (X-Api-Key header is blocked).
  const qs = new URLSearchParams({ format: "json", api_key: key });
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") qs.set(k, String(v));
  }

  const res = await fetch(`${CONGRESS_API_BASE}${path}?${qs}`, {
    signal: fetchTimeoutSignal(30000),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Congress.gov returned ${res.status}. ${body.slice(0, 160) || res.statusText}`);
  }

  return res.json() as Promise<T>;
}

export async function getCurrentCongress(apiKey?: string) {
  const data = await congressFetch<{ congress?: { number?: number; name?: string; startYear?: string; endYear?: string } }>(
    "/congress/current",
    {},
    apiKey
  );
  return data.congress;
}

export async function listMembers(
  opts: {
    state?: string;
    district?: number;
    congress?: number;
    currentMember?: boolean;
    limit?: number;
    offset?: number;
  } = {},
  apiKey?: string
): Promise<{ members: CongressMemberSummary[]; pagination?: { count?: number; next?: string } }> {
  let path = "/member";
  if (opts.congress && opts.state && opts.district !== undefined) {
    path = `/member/congress/${opts.congress}/${opts.state}/${opts.district}`;
  } else if (opts.congress) {
    path = `/member/congress/${opts.congress}`;
  } else if (opts.state && opts.district !== undefined) {
    path = `/member/${opts.state}/${opts.district}`;
  } else if (opts.state) {
    path = `/member/${opts.state}`;
  }

  const data = await congressFetch<{ members?: CongressMemberSummary[]; pagination?: { count?: number; next?: string } }>(
    path,
    {
      currentMember: opts.currentMember ?? true,
      limit: opts.limit ?? 250,
      offset: opts.offset ?? 0,
    },
    apiKey
  );

  return { members: data.members || [], pagination: data.pagination };
}

export async function getMemberDetail(bioguideId: string, apiKey?: string): Promise<CongressMemberDetail | null> {
  const data = await congressFetch<{ member?: CongressMemberDetail }>(`/member/${bioguideId}`, {}, apiKey);
  return data.member || null;
}

export async function getMemberSponsoredLegislation(
  bioguideId: string,
  limit = 5,
  apiKey?: string
): Promise<CongressLegislationItem[]> {
  const data = await congressFetch<{ sponsoredLegislation?: { bills?: CongressLegislationItem[] } }>(
    `/member/${bioguideId}/sponsored-legislation`,
    { limit },
    apiKey
  );
  return data.sponsoredLegislation?.bills || [];
}

export async function getMemberCosponsoredLegislation(
  bioguideId: string,
  limit = 5,
  apiKey?: string
): Promise<CongressLegislationItem[]> {
  const data = await congressFetch<{ cosponsoredLegislation?: { bills?: CongressLegislationItem[] } }>(
    `/member/${bioguideId}/cosponsored-legislation`,
    { limit },
    apiKey
  );
  return data.cosponsoredLegislation?.bills || [];
}

export async function listCommittees(
  opts: { congress?: number; chamber?: "house" | "senate"; limit?: number; offset?: number } = {},
  apiKey?: string
): Promise<{ committees: CongressCommittee[]; pagination?: { count?: number } }> {
  let path = "/committee";
  if (opts.congress && opts.chamber) {
    path = `/committee/${opts.congress}/${opts.chamber}`;
  } else if (opts.congress) {
    path = `/committee/${opts.congress}`;
  } else if (opts.chamber) {
    path = `/committee/${opts.chamber}`;
  }

  const data = await congressFetch<{ committees?: CongressCommittee[]; pagination?: { count?: number } }>(
    path,
    { limit: opts.limit ?? 250, offset: opts.offset ?? 0 },
    apiKey
  );

  return { committees: data.committees || [], pagination: data.pagination };
}

/** Fetch all current members via /member/congress/{n} */
export async function fetchAllCurrentMembers(apiKey?: string): Promise<CongressMemberSummary[]> {
  const congress = (await getCurrentCongress(apiKey))?.number ?? 119;
  const limit = 250;
  const all: CongressMemberSummary[] = [];
  let offset = 0;

  while (true) {
    const { members } = await listMembers({ congress, currentMember: true, limit, offset }, apiKey);
    all.push(...members);
    if (members.length < limit) break;
    offset += limit;
  }

  return all;
}

export function memberChamber(member: CongressMemberSummary): "Senate" | "House" | "Other" {
  const terms = member.terms?.item || [];
  const latest = terms[terms.length - 1];
  if (latest?.chamber?.includes("Senate")) return "Senate";
  if (latest?.chamber?.includes("House")) return "House";
  if (member.district !== undefined && member.district !== null) return "House";
  return "Other";
}

export function memberDisplayTitle(member: CongressMemberSummary): string {
  const chamber = memberChamber(member);
  if (chamber === "Senate") return "U.S. Senator";
  if (chamber === "House") {
    const d = member.district === 0 ? "At-Large" : `District ${member.district}`;
    return `U.S. Representative — ${d}`;
  }
  return "Member of Congress";
}

export function formatMemberName(listName: string): string {
  if (!listName.includes(",")) return listName;
  const [last, first] = listName.split(",").map((s) => s.trim());
  return `${first} ${last}`;
}

export interface CongressListOptions {
  limit?: number;
  offset?: number;
  [key: string]: string | number | boolean | undefined;
}

export interface CongressListResult<T = Record<string, unknown>> {
  items: T[];
  pagination?: { count?: number; next?: string };
}

function extractListItems(data: Record<string, unknown>, listKey: string): Record<string, unknown>[] {
  if (listKey === "custom:congressionalRecord") {
    const results = data.Results as { Issues?: Record<string, unknown>[] } | undefined;
    return results?.Issues || [];
  }
  if (listKey === "custom:congressCurrent") {
    if (data.congress && typeof data.congress === "object") {
      return [data.congress as Record<string, unknown>];
    }
    return [];
  }
  const raw = data[listKey];
  if (Array.isArray(raw)) return raw as Record<string, unknown>[];
  if (raw && typeof raw === "object" && Array.isArray((raw as { item?: unknown[] }).item)) {
    return (raw as { item: Record<string, unknown>[] }).item;
  }
  return [];
}

/** Generic list fetch for any Congress.gov endpoint */
export async function congressList<T extends Record<string, unknown> = Record<string, unknown>>(
  path: string,
  listKey: string,
  params: CongressListOptions = {},
  apiKey?: string
): Promise<CongressListResult<T>> {
  const { limit = 20, offset = 0, ...rest } = params;
  const data = await congressFetch<Record<string, unknown>>(
    path,
    { limit, offset, ...rest },
    apiKey
  );
  return {
    items: extractListItems(data, listKey) as T[],
    pagination: data.pagination as CongressListResult["pagination"],
  };
}

/** Generic detail fetch — returns the first object value that isn't pagination/request */
export async function congressGetDetail(
  path: string,
  apiKey?: string
): Promise<Record<string, unknown> | null> {
  const data = await congressFetch<Record<string, unknown>>(path, {}, apiKey);
  for (const [key, val] of Object.entries(data)) {
    if (key === "pagination" || key === "request") continue;
    if (val && typeof val === "object" && !Array.isArray(val)) {
      return val as Record<string, unknown>;
    }
  }
  return null;
}
