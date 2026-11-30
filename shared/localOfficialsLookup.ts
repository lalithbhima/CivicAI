/**
 * Live local / state / school-board officials lookup.
 *
 * Google Civic Representatives API retired April 30, 2025.
 * Primary sources (current web / open data — not model memory):
 *  - Census + Google divisionsByAddress → geography
 *  - CIV.IQ state-legislators-by-address → state senator + assembly (OpenStates)
 *  - Wikipedia / Ballotpedia / official .gov pages (+ Wayback) → city, county, school boards
 *
 * Prefer calling this via /api/local-officials or the localOfficials Cloud Function
 * so browser CORS cannot blank the Officials UI.
 */

import { resolveLocalGeography, type LocalGeography } from "./localGeography";
import { loadCaEducationPack } from "./californiaEducation";
import {
  fetchCityOfficialsLive,
  fetchCountyEducationBoardLive,
  fetchCountyOfficialsLive,
  fetchGovernorLive,
  fetchSchoolBoardLive,
  type LiveRosterPerson,
} from "./liveOfficialRosters";
import { stateNameFromCode } from "./usStates";

export type LocalOfficialLevel = "Local" | "State" | "Federal";
export type LocalOfficialScope = "city" | "county" | "state" | "school-city" | "school-county";

export interface LocalOfficial {
  id: number;
  name: string;
  title: string;
  office: string;
  level: LocalOfficialLevel;
  phone: string;
  email: string;
  address: string;
  party: string;
  termEnd: string;
  photo: string;
  website?: string;
  imageUrl?: string;
  regionLabel?: string;
  scope: LocalOfficialScope;
  source: string;
  verifiedAt?: string;
  sourceUrl?: string;
}

export interface LocalOfficialsResult {
  geography: LocalGeography;
  officials: LocalOfficial[];
  note?: string;
  verifiedAt?: string;
}

function openstatesPersonUrl(id?: string): string | undefined {
  if (!id) return undefined;
  if (id.startsWith("ocd-person/")) {
    return `https://openstates.org/person/${id.replace("ocd-person/", "")}/`;
  }
  return undefined;
}

function stateChamberTitle(chamber: string, stateCode: string): string {
  const state = stateNameFromCode(stateCode);
  if (chamber === "upper") return `${state} State Senator`;
  if (chamber === "lower") {
    if (stateCode === "CA") return `${state} Assemblymember`;
    return `${state} State Representative`;
  }
  return `${state} Legislator`;
}

function fromLive(
  row: LiveRosterPerson,
  scope: LocalOfficialScope,
  geo: LocalGeography,
  id: number,
  level: LocalOfficialLevel = "Local",
): LocalOfficial {
  const cityLabel = geo.placeName || geo.city;
  return {
    id,
    name: row.name,
    title: row.title,
    office: row.office,
    level,
    phone: row.phone || "",
    email: row.email || "",
    address: `${cityLabel}, ${geo.state}${geo.zip ? ` ${geo.zip}` : ""}`,
    party: row.party || "Nonpartisan",
    termEnd: "Current term",
    photo: scope.startsWith("school") ? "🎓" : scope === "county" ? "🏛️" : scope === "state" ? "⭐" : "🏙️",
    website: row.website,
    regionLabel:
      scope.includes("county") || scope === "school-county"
        ? geo.countyName || `${geo.county} County`
        : cityLabel,
    scope,
    source: row.source,
  };
}

async function fetchCiviqStateLegislators(
  geo: LocalGeography,
  idStart: number,
): Promise<{ officials: LocalOfficial[]; nextId: number }> {
  const street = geo.line1 || "City Hall";
  const params = new URLSearchParams({
    street,
    city: geo.city,
    state: geo.state,
  });
  if (geo.zip) params.set("zip", geo.zip);

  const res = await fetch(`https://civdotiq.org/api/state-legislators-by-address?${params}`, {
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) return { officials: [], nextId: idStart };

  const data = (await res.json()) as {
    legislators?: {
      senator?: Record<string, unknown> | Record<string, unknown>[];
      representative?: Record<string, unknown> | Record<string, unknown>[];
      senators?: Record<string, unknown>[];
      representatives?: Record<string, unknown>[];
    };
  };

  const legs = data.legislators || {};
  const people: Record<string, unknown>[] = [];
  const push = (v: unknown) => {
    if (!v) return;
    if (Array.isArray(v)) people.push(...v);
    else if (typeof v === "object") people.push(v as Record<string, unknown>);
  };
  push(legs.senator);
  push(legs.senators);
  push(legs.representative);
  push(legs.representatives);

  const officials: LocalOfficial[] = [];
  let id = idStart;
  const seen = new Set<string>();

  for (const p of people) {
    const name = String(p.name || "").trim();
    if (!name || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    const chamber = String(p.chamber || "");
    const district = p.district != null ? String(p.district) : "";
    const email = String(p.email || "");
    const photo = typeof p.photo_url === "string" ? p.photo_url : undefined;
    const website =
      openstatesPersonUrl(typeof p.id === "string" ? p.id : undefined) ||
      (email.includes("@") ? `mailto:${email}` : undefined);

    officials.push({
      id: id++,
      name,
      title: stateChamberTitle(chamber, geo.state) + (district ? ` — District ${district}` : ""),
      office: `${stateNameFromCode(geo.state)} Legislature`,
      level: "State",
      phone: "",
      email,
      address: `${geo.city}, ${geo.state}${geo.zip ? ` ${geo.zip}` : ""}`,
      party: String(p.party || "Unknown"),
      termEnd: "Current term",
      photo: photo || "🏛️",
      website: website?.startsWith("mailto:") ? undefined : website,
      imageUrl: photo,
      regionLabel: `${geo.city}, ${geo.state}`,
      scope: "state",
      source: "CIV.IQ / OpenStates (live)",
    });
  }

  return { officials, nextId: id };
}

function filterByScope(list: LocalOfficial[], scope: LocalOfficialScope): LocalOfficial[] {
  return list.filter((o) => o.scope === scope);
}

/** Load officials for one address; caller filters by city/county/state/school scope. */
export async function lookupLocalOfficialsByAddress(
  addressQuery: string,
): Promise<LocalOfficialsResult> {
  const geography = await resolveLocalGeography(addressQuery);
  if (!geography) {
    throw new Error("Could not resolve that U.S. address. Try a full city or street address.");
  }

  const all: LocalOfficial[] = [];
  let id = 70000;

  const caPack = geography.state === "CA" ? await loadCaEducationPack() : null;

  const [stateLegs, governor, cityLive, countyLive, schoolLive, schoolCountyLive] =
    await Promise.all([
      fetchCiviqStateLegislators(geography, id).catch(() => ({
        officials: [] as LocalOfficial[],
        nextId: id,
      })),
      fetchGovernorLive(geography.state).catch(() => null),
      fetchCityOfficialsLive(geography).catch(() => [] as LiveRosterPerson[]),
      fetchCountyOfficialsLive(geography).catch(() => [] as LiveRosterPerson[]),
      fetchSchoolBoardLive(geography).catch(() => [] as LiveRosterPerson[]),
      fetchCountyEducationBoardLive(geography, caPack).catch(() => [] as LiveRosterPerson[]),
    ]);

  if (governor) {
    all.push(fromLive(governor, "state", geography, id++, "State"));
  }
  all.push(...stateLegs.officials);

  for (const row of cityLive) all.push(fromLive(row, "city", geography, id++));
  for (const row of countyLive) all.push(fromLive(row, "county", geography, id++));
  for (const row of schoolLive) all.push(fromLive(row, "school-city", geography, id++));
  for (const row of schoolCountyLive) all.push(fromLive(row, "school-county", geography, id++));

  // Do NOT call Gemini here — quota + latency blank the UI. Server HTML/API sources only.
  // Missing scopes stay empty rather than hanging on model retries.

  all.forEach((o, i) => {
    o.id = 70000 + i;
  });

  const sourceSet = new Set<string>();
  for (const o of all) sourceSet.add(o.source);
  for (const s of geography.sources) sourceSet.add(s);

  const noteParts = [
    `Geography: ${[geography.city, geography.county ? `${geography.county} County` : "", geography.state, geography.zip]
      .filter(Boolean)
      .join(", ")}`,
    geography.schoolDistricts.length
      ? `School districts: ${geography.schoolDistricts.map((s) => s.name).join("; ")}`
      : null,
    `Live sources: ${[...sourceSet].join(" · ")}`,
  ].filter(Boolean);

  return {
    geography,
    officials: all,
    note: noteParts.join(" · "),
  };
}

export function officialsForScope(
  result: LocalOfficialsResult | null,
  scope: LocalOfficialScope,
): LocalOfficial[] {
  if (!result) return [];
  return filterByScope(result.officials, scope);
}
