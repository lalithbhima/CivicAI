/**
 * Google Civic Information API v2
 * Docs: https://developers.google.com/civic-information/docs/v2
 *
 * Active: Elections (voterInfoQuery), Divisions (divisionsByAddress)
 * Retired April 2025: Representatives API
 */

import { resolveCivicApiKey } from "./civicCredentials";

const CIVIC_API_BASE = "https://www.googleapis.com/civicinfo/v2";

export interface CivicElection {
  id: string;
  name: string;
  electionDay?: string;
  ocdDivisionId?: string;
}

export interface CivicAddress {
  locationName?: string;
  line1?: string;
  line2?: string;
  line3?: string;
  city?: string;
  state?: string;
  zip?: string;
}

export interface CivicAdministrationBody {
  name?: string;
  electionInfoUrl?: string;
  electionRegistrationUrl?: string;
  electionRegistrationConfirmationUrl?: string;
  absenteeVotingInfoUrl?: string;
  votingLocationFinderUrl?: string;
  ballotInfoUrl?: string;
  electionRulesUrl?: string;
  correspondenceAddress?: CivicAddress;
  physicalAddress?: CivicAddress;
  electionOfficials?: Array<{ name?: string; title?: string; officePhoneNumber?: string }>;
}

export interface CivicVotingLocation {
  address?: CivicAddress;
  notes?: string;
  pollingHours?: string;
  name?: string;
  voterServices?: string;
  startDate?: string;
  endDate?: string;
  latitude?: number;
  longitude?: number;
}

export interface CivicCandidate {
  name?: string;
  party?: string;
  candidateUrl?: string;
  phone?: string;
  email?: string;
  photoUrl?: string;
  channels?: Array<{ type?: string; id?: string }>;
}

export interface CivicContest {
  type?: string;
  office?: string;
  level?: string[];
  district?: { name?: string; scope?: string; id?: string };
  numberElected?: string;
  ballotTitle?: string;
  referendumTitle?: string;
  referendumBrief?: string;
  referendumText?: string;
  referendumProStatement?: string;
  referendumConStatement?: string;
  candidates?: CivicCandidate[];
  sources?: Array<{ name?: string; official?: boolean }>;
}

export interface CivicVoterInfoResponse {
  kind?: string;
  election?: CivicElection;
  otherElections?: CivicElection[];
  normalizedInput?: CivicAddress;
  pollingLocations?: CivicVotingLocation[];
  earlyVoteSites?: CivicVotingLocation[];
  dropOffLocations?: CivicVotingLocation[];
  contests?: CivicContest[];
  state?: Array<{
    name?: string;
    electionAdministrationBody?: CivicAdministrationBody;
    local_jurisdiction?: {
      name?: string;
      electionAdministrationBody?: CivicAdministrationBody;
    };
  }>;
}

export interface CivicDivisionsResponse {
  kind?: string;
  normalizedInput?: CivicAddress;
  divisions?: Record<string, { name?: string }>;
}

function resolveApiKey(explicit?: string): string {
  return resolveCivicApiKey(explicit);
}

async function civicFetch<T>(path: string, params: Record<string, string | undefined>, apiKey?: string): Promise<T> {
  const key = resolveApiKey(apiKey);
  if (!key) throw new Error("Civic API key not configured");
  const qs = new URLSearchParams({ key });
  for (const [k, v] of Object.entries(params)) {
    if (v != null && v !== "") qs.set(k, v);
  }
  const url = `${CIVIC_API_BASE}${path}?${qs}`;
  let res: Response;
  try {
    res = await fetch(url);
  } catch {
    throw new Error("Network error reaching Google Civic Information API");
  }
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error(`Civic API returned non-JSON (${res.status})`);
  }
  const data = (await res.json()) as T & { error?: { message?: string; code?: number } };
  if (data.error?.message) {
    throw new CivicApiError(data.error.message, data.error.code ?? res.status);
  }
  if (!res.ok) {
    throw new Error(`Civic API error (${res.status})`);
  }
  return data;
}

export function buildCivicAddress(parts: { city?: string; state?: string; zip?: string; line1?: string }): string {
  if (parts.line1) {
    return [parts.line1, parts.city, parts.state, parts.zip].filter(Boolean).join(", ");
  }
  return [parts.city, parts.state, parts.zip].filter(Boolean).join(" ");
}

export function formatCivicAddress(addr?: CivicAddress): string {
  if (!addr) return "";
  const line = [addr.line1, addr.line2, addr.line3].filter(Boolean).join(", ");
  const cityState = [addr.city, addr.state, addr.zip].filter(Boolean).join(" ");
  return [addr.locationName, line, cityState].filter(Boolean).join(" — ");
}

export function electionStateFromOcd(ocdDivisionId?: string): string | null {
  if (!ocdDivisionId) return null;
  const match = ocdDivisionId.match(/state:([a-z]{2})/i);
  return match ? match[1].toUpperCase() : null;
}

export function isTestElection(election: CivicElection): boolean {
  return election.id === "2000" || /test election/i.test(election.name || "");
}

/** Thrown for valid Google Civic JSON error bodies — do not fall back to server proxy. */
export class CivicApiError extends Error {
  readonly fromCivicApi = true;
  readonly statusCode?: number;

  constructor(message: string, statusCode?: number) {
    super(message);
    this.name = "CivicApiError";
    this.statusCode = statusCode;
  }
}

export function isCivicApiError(err: unknown): err is CivicApiError {
  return err instanceof CivicApiError;
}

export async function listElections(apiKey?: string): Promise<CivicElection[]> {
  const data = await civicFetch<{ elections?: CivicElection[] }>("/elections", {}, apiKey);
  return (data.elections || []).filter((e) => !isTestElection(e));
}

export async function queryVoterInfo(
  address: string,
  options?: { electionId?: string; officialOnly?: boolean; apiKey?: string },
): Promise<CivicVoterInfoResponse> {
  return civicFetch<CivicVoterInfoResponse>(
    "/voterinfo",
    {
      address,
      electionId: options?.electionId,
      officialOnly: options?.officialOnly ? "true" : undefined,
    },
    options?.apiKey,
  );
}

export async function queryDivisionsByAddress(address: string, apiKey?: string): Promise<CivicDivisionsResponse> {
  return civicFetch<CivicDivisionsResponse>("/divisionsByAddress", { address }, apiKey);
}
