import {
  buildCivicAddress,
  electionStateFromOcd,
  formatCivicAddress,
  isCivicApiError,
  listElections,
  queryDivisionsByAddress,
  queryVoterInfo,
  type CivicAdministrationBody,
  type CivicContest,
  type CivicElection,
  type CivicVoterInfoResponse,
  type CivicVotingLocation,
} from "@shared/civicApi";
import { CIVIC_API_KEY } from "@/config/civic";
import { apiFetch } from "@/lib/api";
import type { UserLocation } from "@/lib/userLocation";
import { stateNameFromCode } from "@shared/usStates";

export interface ElectionEventItem {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  category: "Elections";
  kind: "polling" | "early-vote" | "drop-off";
  electionId: string;
  electionName: string;
  url?: string;
  hours?: string;
}

function civicKey(): string {
  return CIVIC_API_KEY;
}

export function locationToCivicAddress(location: UserLocation): string {
  return buildCivicAddress({ city: location.city, state: location.state, zip: location.zip });
}

async function readJsonResponse<T>(res: Response): Promise<T> {
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error("Election API unavailable — try again in a moment.");
  }
  return res.json() as Promise<T>;
}

async function fetchElectionsDirect(): Promise<CivicElection[]> {
  return listElections(civicKey());
}

async function fetchVoterInfoDirect(address: string, electionId?: string): Promise<CivicVoterInfoResponse> {
  return queryVoterInfo(address, { electionId, apiKey: civicKey() });
}

async function fetchElectionsViaServer(): Promise<CivicElection[]> {
  const res = await apiFetch("/api/civic/elections");
  if (!res.ok) throw new Error("Server civic elections unavailable");
  const data = await readJsonResponse<{ elections?: CivicElection[] }>(res);
  return data.elections || [];
}

async function fetchVoterInfoViaServer(address: string, electionId?: string): Promise<CivicVoterInfoResponse> {
  const qs = new URLSearchParams({ address });
  if (electionId) qs.set("electionId", electionId);
  const res = await apiFetch(`/api/civic/voterinfo?${qs}`);
  if (!res.ok) {
    const err = await readJsonResponse<{ error?: string }>(res).catch(() => ({ error: undefined }));
    throw new Error(err.error || "Server civic voterinfo unavailable");
  }
  return readJsonResponse<CivicVoterInfoResponse>(res);
}

export async function getCivicElections(): Promise<CivicElection[]> {
  try {
    return await fetchElectionsDirect();
  } catch (err) {
    if (isCivicApiError(err)) throw err;
    return fetchElectionsViaServer();
  }
}

export async function getCivicVoterInfo(address: string, electionId?: string): Promise<CivicVoterInfoResponse> {
  try {
    return await fetchVoterInfoDirect(address, electionId);
  } catch (err) {
    if (isCivicApiError(err)) throw err;
    try {
      return await fetchVoterInfoViaServer(address, electionId);
    } catch {
      throw err instanceof Error ? err : new Error("Could not load voter information");
    }
  }
}

/** Google returns this when your home address is outside the selected election's state. */
export function isOutOfStateVoterInfoError(message: string): boolean {
  return /no information for this address/i.test(message);
}

/** Google Civic could not parse the address — hide noisy UI; use state from profile instead. */
export function isAddressParseError(message: string): boolean {
  return /failed to parse address|unable to parse address|invalid address/i.test(message);
}

export function emptyVoterInfoForElection(election: CivicElection): CivicVoterInfoResponse {
  return {
    election,
    contests: [],
    pollingLocations: [],
    earlyVoteSites: [],
    dropOffLocations: [],
  };
}

export async function getStateCodeForAddress(address: string): Promise<string | null> {
  try {
    const data = await queryDivisionsByAddress(address, civicKey());
    const key = Object.keys(data.divisions || {}).find((k) => /\/state:[a-z]{2}$/i.test(k));
    if (!key) return data.normalizedInput?.state?.slice(0, 2).toUpperCase() || null;
    return electionStateFromOcd(key);
  } catch {
    return null;
  }
}

export type ElectionListScope = "state" | "nationwide";

/** Only elections for the user's state (no other states). */
export function filterElectionsForState(elections: CivicElection[], stateCode: string | null): CivicElection[] {
  if (!stateCode) return [];
  const state = stateCode.toLowerCase();
  return elections.filter((e) => electionStateFromOcd(e.ocdDivisionId)?.toLowerCase() === state);
}

/** Upcoming elections across the US when the user's state has none in the API. */
export function filterNationwideElections(elections: CivicElection[]): CivicElection[] {
  const today = new Date().toISOString().slice(0, 10);
  return elections
    .filter((e) => e.electionDay && e.electionDay >= today)
    .sort((a, b) => (a.electionDay || "").localeCompare(b.electionDay || ""));
}

export function getElectionsForLocation(
  elections: CivicElection[],
  stateCode: string | null,
): { elections: CivicElection[]; scope: ElectionListScope } {
  const inState = filterElectionsForState(elections, stateCode);
  if (inState.length) return { elections: inState, scope: "state" };
  const nationwide = filterNationwideElections(elections);
  return { elections: nationwide, scope: "nationwide" };
}

export function pickDefaultElection(elections: CivicElection[], _stateCode: string | null): CivicElection | null {
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = elections
    .filter((e) => e.electionDay && e.electionDay >= today)
    .sort((a, b) => (a.electionDay || "").localeCompare(b.electionDay || ""));
  if (upcoming.length) return upcoming[0];
  return elections[0] || null;
}

function siteMatchesState(site: CivicVotingLocation, stateCode: string): boolean {
  const addrState = site.address?.state?.trim();
  if (!addrState) return true;
  const code = stateCode.toUpperCase();
  if (addrState.toUpperCase() === code) return true;
  if (addrState.toLowerCase() === stateNameFromCode(code).toLowerCase()) return true;
  return false;
}

export function filterVotingSitesByState(
  info: CivicVoterInfoResponse,
  stateCode: string,
): CivicVoterInfoResponse {
  return {
    ...info,
    pollingLocations: (info.pollingLocations || []).filter((s) => siteMatchesState(s, stateCode)),
    earlyVoteSites: (info.earlyVoteSites || []).filter((s) => siteMatchesState(s, stateCode)),
    dropOffLocations: (info.dropOffLocations || []).filter((s) => siteMatchesState(s, stateCode)),
  };
}

const STATE_VOTER_PORTALS: Partial<Record<string, { register: string; info: string }>> = {
  CA: { register: "https://registertovote.ca.gov/", info: "https://www.sos.ca.gov/elections/" },
  AZ: { register: "https://servicearizona.com/VoterRegistration/selectLanguage", info: "https://www.arizona.vote/" },
  HI: { register: "https://olvr.hawaii.gov/", info: "https://elections.hawaii.gov/" },
  VA: { register: "https://www.elections.virginia.gov/registration/", info: "https://elections.virginia.gov/" },
  SC: { register: "https://vrems.scvotes.sc.gov/ovr/start", info: "https://www.scvotes.gov/" },
  MA: { register: "https://www.sec.state.ma.us/ovr/", info: "https://www.sec.state.ma.us/" },
  RI: { register: "https://vote.sos.ri.gov/", info: "https://elections.ri.gov/" },
  DE: { register: "https://ivote.de.gov/", info: "https://elections.delaware.gov/" },
};

export function getStateVoterPortalLinks(stateCode: string): { register: string; info: string } {
  const links = STATE_VOTER_PORTALS[stateCode.toUpperCase()];
  return links || { register: "https://vote.gov/", info: "https://vote.gov/" };
}

export function formatElectionDay(iso?: string): string {
  if (!iso) return "Date TBD";
  try {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("en-US", {
      weekday: "short",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

export function electionTypeLabel(election: CivicElection): string {
  const state = electionStateFromOcd(election.ocdDivisionId);
  if (election.ocdDivisionId === "ocd-division/country:us") return "Federal";
  if (state) return "State";
  return "Election";
}

export function getAdministrationBody(info: CivicVoterInfoResponse): CivicAdministrationBody | undefined {
  const state = info.state?.[0];
  return state?.local_jurisdiction?.electionAdministrationBody || state?.electionAdministrationBody;
}

function siteToEvent(
  site: CivicVotingLocation,
  kind: ElectionEventItem["kind"],
  election: CivicElection,
): ElectionEventItem {
  const addr = formatCivicAddress(site.address);
  const title =
    kind === "polling"
      ? site.name || site.address?.locationName || "Polling place"
      : kind === "early-vote"
        ? site.name || "Early vote location"
        : site.name || "Ballot drop-off";
  const date = site.startDate || election.electionDay || "";
  return {
    id: `${election.id}-${kind}-${addr}-${site.startDate || ""}`.replace(/\s+/g, "-").slice(0, 120),
    title,
    description: [site.notes, site.voterServices].filter(Boolean).join(" · ") || `${election.name} voting location`,
    date: date ? formatElectionDay(date) : formatElectionDay(election.electionDay),
    time: site.pollingHours || "See hours on site",
    location: addr,
    category: "Elections",
    kind,
    electionId: election.id,
    electionName: election.name,
    hours: site.pollingHours,
  };
}

export function voterInfoToElectionEvents(info: CivicVoterInfoResponse): ElectionEventItem[] {
  const election = info.election;
  if (!election) return [];

  const events: ElectionEventItem[] = [];
  for (const site of info.pollingLocations || []) {
    events.push(siteToEvent(site, "polling", election));
  }
  for (const site of info.earlyVoteSites || []) {
    events.push(siteToEvent(site, "early-vote", election));
  }
  for (const site of info.dropOffLocations || []) {
    events.push(siteToEvent(site, "drop-off", election));
  }
  return events;
}

export function contestSummary(contest: CivicContest): string {
  const names = contest.candidates?.map((c) => c.name).filter(Boolean).slice(0, 4);
  if (contest.referendumTitle) return contest.referendumTitle;
  if (contest.ballotTitle) return contest.ballotTitle;
  if (names?.length) return names.join(" · ");
  return contest.office || "Ballot contest";
}

export type { CivicContest, CivicElection, CivicVoterInfoResponse };
