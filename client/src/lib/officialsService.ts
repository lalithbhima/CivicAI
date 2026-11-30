import {
  fetchAllCurrentMembers,
  formatMemberName,
  getCurrentCongress,
  getMemberCosponsoredLegislation,
  getMemberDetail,
  getMemberSponsoredLegislation,
  listCommittees,
  listMembers,
  memberChamber,
  memberDisplayTitle,
  type CongressCommittee,
  type CongressMemberDetail,
  type CongressMemberSummary,
} from "@shared/congressApi";
import { resolveZipDistrict, type ZipDistrictResult } from "@shared/zipDistrict";
import { DATA_GOV_API_KEY } from "@/config/dataGov";
import { lookupZip } from "@/lib/userLocation";
import { type Official } from "@/data/regionData";
import { stateNameFromCode } from "@shared/usStates";
import { apiFetch } from "@/lib/api";

let allMembersCache: CongressMemberSummary[] | null = null;
let congressNumberCache: number | null = null;

function apiKey(): string {
  return DATA_GOV_API_KEY;
}

export async function getCongressNumber(): Promise<number> {
  if (congressNumberCache) return congressNumberCache;
  try {
    const c = await getCurrentCongress(apiKey());
    congressNumberCache = c?.number ?? 119;
  } catch {
    congressNumberCache = 119;
  }
  return congressNumberCache;
}

export async function getAllCongressMembers(): Promise<CongressMemberSummary[]> {
  if (allMembersCache) return allMembersCache;

  try {
    allMembersCache = await fetchAllCurrentMembers(apiKey());
    return allMembersCache;
  } catch (directErr) {
    try {
      const res = await apiFetch("/api/congress/members?all=true");
      if (res.ok) {
        const data = (await res.json()) as { members?: CongressMemberSummary[] };
        if (data.members?.length) {
          allMembersCache = data.members;
          return allMembersCache;
        }
      }
    } catch {
      /* server unavailable on static hosting */
    }
    throw directErr;
  }
}

export async function getMembersByState(stateCode: string): Promise<CongressMemberSummary[]> {
  const { members } = await listMembers(
    { state: stateCode, currentMember: true, limit: 250 },
    apiKey()
  );
  return members.sort((a, b) => {
    const ca = memberChamber(a);
    const cb = memberChamber(b);
    if (ca !== cb) return ca === "Senate" ? -1 : 1;
    return (a.district ?? 0) - (b.district ?? 0);
  });
}

/** Senators (statewide) + House member(s) for a specific district */
export async function getFederalMembersForDistrict(
  stateCode: string,
  district: number | null,
  regionLabel: string
): Promise<Official[]> {
  const officials: Official[] = [];
  let id = 30000;

  const { members: stateMembers } = await listMembers(
    { state: stateCode, currentMember: true, limit: 250 },
    apiKey()
  );

  const senators = stateMembers.filter((m) => memberChamber(m) === "Senate");
  for (const s of senators) {
    const o = congressMemberToOfficial(s, id++, regionLabel);
    o.title = "U.S. Senator";
    o.office = `${stateNameFromCode(stateCode)} (statewide)`;
    o.regionLabel = `Represents all of ${stateNameFromCode(stateCode)}`;
    officials.push(o);
  }

  if (district !== null) {
    const { members: districtMembers } = await listMembers(
      { state: stateCode, district, currentMember: true, limit: 10 },
      apiKey()
    );
    const houseReps = districtMembers.filter((m) => memberChamber(m) === "House");
    const seen = new Set<string>();
    for (const m of houseReps) {
      if (seen.has(m.bioguideId)) continue;
      seen.add(m.bioguideId);
      const o = congressMemberToOfficial(m, id++, regionLabel);
      const dLabel = district === 0 ? "At-Large" : `District ${district}`;
      o.title = `U.S. Representative — ${dLabel}`;
      o.office = `${regionLabel}`;
      o.regionLabel = regionLabel;
      officials.push(o);
    }
  }

  return officials;
}

export async function searchCongressMembers(query: string): Promise<CongressMemberSummary[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const all = await getAllCongressMembers();
  return all.filter((m) => {
    const formatted = formatMemberName(m.name).toLowerCase();
    return formatted.includes(q) || m.name.toLowerCase().includes(q) || m.state?.toLowerCase().includes(q);
  });
}

export async function getCongressCommittees(chamber?: "house" | "senate"): Promise<CongressCommittee[]> {
  const congress = await getCongressNumber();
  const { committees } = await listCommittees({ congress, chamber, limit: 250 }, apiKey());
  return committees.filter((c) => c.name && c.systemCode);
}

export async function loadMemberDetail(bioguideId: string) {
  const key = apiKey();
  const [member, sponsored, cosponsored] = await Promise.all([
    getMemberDetail(bioguideId, key),
    getMemberSponsoredLegislation(bioguideId, 5, key),
    getMemberCosponsoredLegislation(bioguideId, 5, key),
  ]);
  return { member, sponsored, cosponsored };
}

export type { CongressMemberDetail, CongressMemberSummary, CongressCommittee, ZipDistrictResult };

export function congressMemberToOfficial(
  member: CongressMemberSummary,
  id: number,
  regionLabel?: string
): Official {
  const chamber = memberChamber(member);
  const phone =
    chamber === "Senate" ? "(202) 224-3121 (Capitol switchboard)" : "(202) 225-3121 (Capitol switchboard)";

  const stateName = member.state || "United States";
  const districtPart =
    chamber === "House" && member.district !== undefined
      ? member.district === 0
        ? "At-Large"
        : `District ${member.district}`
      : null;

  return {
    id,
    bioguideId: member.bioguideId,
    name: formatMemberName(member.name),
    title: memberDisplayTitle(member),
    office: regionLabel || stateName,
    level: "Federal",
    party: member.partyName || "Unknown",
    phone,
    email: "",
    address: districtPart ? `${districtPart}, ${stateName}` : stateName,
    termEnd: "See Congress.gov",
    photo: member.depiction?.imageUrl || "🏛️",
    website: `https://www.congress.gov/member/${member.bioguideId.toLowerCase()}`,
    imageUrl: member.depiction?.imageUrl,
    chamber,
    district: member.district,
    stateCode: member.state,
    regionLabel,
  };
}

/** ZIP lookup: district-accurate federal officials from Congress.gov */
export async function lookupOfficialsByZip(zip: string): Promise<{
  officials: Official[];
  stateCode?: string;
  stateName?: string;
  city?: string;
  district?: number | null;
  regionLabel?: string;
  districtSource?: string;
}> {
  const cleaned = zip.replace(/\D/g, "").slice(0, 5);
  if (cleaned.length !== 5) return { officials: [] };

  const geo = await lookupZip(cleaned);
  const stateCode = geo?.state?.length === 2 ? geo.state : undefined;
  const city = geo?.city || "Your Area";

  if (!stateCode) {
    return { officials: [], city };
  }

  const districtInfo = await resolveZipDistrict(cleaned, city, stateCode);

  let federal: Official[] = [];
  try {
    federal = await getFederalMembersForDistrict(
      stateCode,
      districtInfo.congressionalDistrict,
      districtInfo.regionLabel
    );
  } catch {
    /* congress API optional */
  }

  federal.sort((a, b) => {
    const order = { Senate: 0, House: 1, Other: 2 };
    return (order[a.chamber || "Other"] ?? 2) - (order[b.chamber || "Other"] ?? 2);
  });

  return {
    officials: federal,
    stateCode,
    stateName: stateNameFromCode(stateCode),
    city,
    district: districtInfo.congressionalDistrict,
    regionLabel: districtInfo.regionLabel,
    districtSource: districtInfo.source,
  };
}
