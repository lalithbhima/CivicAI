/**
 * Complete Congress.gov v3 endpoint map — every GET path from the API docs.
 * Used for detail views and sub-resource tabs.
 */

export interface CongressSubResource {
  id: string;
  label: string;
  /** Path suffix after item base path, e.g. "actions" → /bill/119/hr/1/actions */
  suffix: string;
  listKey?: string;
}

export interface CongressResourceType {
  id: string;
  label: string;
  /** Build base detail path from item fields */
  detailPath: (item: Record<string, unknown>, congress: number) => string | null;
  subResources: CongressSubResource[];
}

function billPath(item: Record<string, unknown>, congress: number): string | null {
  const c = item.congress ?? congress;
  const type = (item.type || item.billType) as string | undefined;
  const num = item.number ?? item.billNumber;
  if (!type || num === undefined) return null;
  return `/bill/${c}/${String(type).toLowerCase()}/${num}`;
}

export const CONGRESS_RESOURCE_TYPES: CongressResourceType[] = [
  {
    id: "bill",
    label: "Bill",
    detailPath: billPath,
    subResources: [
      { id: "actions", label: "Actions", suffix: "actions", listKey: "actions" },
      { id: "amendments", label: "Amendments", suffix: "amendments", listKey: "amendments" },
      { id: "committees", label: "Committees", suffix: "committees", listKey: "committees" },
      { id: "cosponsors", label: "Cosponsors", suffix: "cosponsors", listKey: "cosponsors" },
      { id: "relatedbills", label: "Related Bills", suffix: "relatedbills", listKey: "relatedBills" },
      { id: "subjects", label: "Subjects", suffix: "subjects", listKey: "subjects" },
      { id: "summaries", label: "Summaries", suffix: "summaries", listKey: "summaries" },
      { id: "text", label: "Text Versions", suffix: "text", listKey: "textVersions" },
      { id: "titles", label: "Titles", suffix: "titles", listKey: "titles" },
    ],
  },
  {
    id: "law",
    label: "Law",
    detailPath: (item, congress) => {
      const c = item.congress ?? congress;
      const type = item.lawType || item.type;
      const num = item.lawNumber ?? item.number;
      if (!type || num === undefined) return null;
      return `/law/${c}/${String(type).toLowerCase()}/${num}`;
    },
    subResources: [],
  },
  {
    id: "amendment",
    label: "Amendment",
    detailPath: (item, congress) => {
      const c = item.congress ?? congress;
      const type = item.amendmentType || item.type;
      const num = item.number ?? item.amendmentNumber;
      if (!type || num === undefined) return null;
      return `/amendment/${c}/${String(type).toLowerCase()}/${num}`;
    },
    subResources: [
      { id: "actions", label: "Actions", suffix: "actions", listKey: "actions" },
      { id: "cosponsors", label: "Cosponsors", suffix: "cosponsors", listKey: "cosponsors" },
      { id: "amendments", label: "Amendments", suffix: "amendments", listKey: "amendments" },
      { id: "text", label: "Text", suffix: "text", listKey: "textVersions" },
    ],
  },
  {
    id: "member",
    label: "Member",
    detailPath: (item) => (item.bioguideId ? `/member/${item.bioguideId}` : null),
    subResources: [
      { id: "sponsored", label: "Sponsored Legislation", suffix: "sponsored-legislation", listKey: "sponsoredLegislation" },
      { id: "cosponsored", label: "Cosponsored Legislation", suffix: "cosponsored-legislation", listKey: "cosponsoredLegislation" },
    ],
  },
  {
    id: "committee",
    label: "Committee",
    detailPath: (item) => {
      const code = item.systemCode as string | undefined;
      const chamber = (item.chamber as string | undefined)?.toLowerCase();
      if (!code || !chamber) return null;
      const ch = chamber.includes("senate") ? "senate" : "house";
      return `/committee/${ch}/${code}`;
    },
    subResources: [
      { id: "bills", label: "Bills", suffix: "bills", listKey: "bills" },
      { id: "reports", label: "Reports", suffix: "reports", listKey: "reports" },
      { id: "nominations", label: "Nominations", suffix: "nominations", listKey: "nominations" },
      { id: "house-communication", label: "House Communications", suffix: "house-communication", listKey: "houseCommunications" },
      { id: "senate-communication", label: "Senate Communications", suffix: "senate-communication", listKey: "senateCommunications" },
    ],
  },
  {
    id: "house-vote",
    label: "House Vote",
    detailPath: (item, congress) => {
      const c = item.congress ?? congress;
      const session = item.sessionNumber ?? item.session;
      const vote = item.rollCallNumber ?? item.voteNumber;
      if (session === undefined || vote === undefined) return null;
      return `/house-vote/${c}/${session}/${vote}`;
    },
    subResources: [{ id: "members", label: "Member Votes", suffix: "members", listKey: "members" }],
  },
  {
    id: "nomination",
    label: "Nomination",
    detailPath: (item, congress) => {
      const c = item.congress ?? congress;
      const num = item.nominationNumber ?? item.number;
      if (num === undefined) return null;
      return `/nomination/${c}/${num}`;
    },
    subResources: [
      { id: "actions", label: "Actions", suffix: "actions", listKey: "actions" },
      { id: "committees", label: "Committees", suffix: "committees", listKey: "committees" },
      { id: "hearings", label: "Hearings", suffix: "hearings", listKey: "hearings" },
    ],
  },
  {
    id: "treaty",
    label: "Treaty",
    detailPath: (item, congress) => {
      const c = item.congress ?? congress;
      const num = item.treatyNumber ?? item.number;
      if (num === undefined) return null;
      const suffix = item.treatySuffix ? `/${item.treatySuffix}` : "";
      return `/treaty/${c}/${num}${suffix}`;
    },
    subResources: [
      { id: "actions", label: "Actions", suffix: "actions", listKey: "actions" },
      { id: "committees", label: "Committees", suffix: "committees", listKey: "committees" },
    ],
  },
  {
    id: "committee-report",
    label: "Committee Report",
    detailPath: (item, congress) => {
      const c = item.congress ?? congress;
      const type = item.reportType || item.type;
      const num = item.reportNumber ?? item.number;
      if (!type || num === undefined) return null;
      return `/committee-report/${c}/${type}/${num}`;
    },
    subResources: [{ id: "text", label: "Text", suffix: "text", listKey: "text" }],
  },
  {
    id: "committee-print",
    label: "Committee Print",
    detailPath: (item, congress) => {
      const c = item.congress ?? congress;
      const chamber = (item.chamber as string)?.toLowerCase()?.includes("senate") ? "senate" : "house";
      const jacket = item.jacketNumber;
      if (jacket === undefined) return null;
      return `/committee-print/${c}/${chamber}/${jacket}`;
    },
    subResources: [{ id: "text", label: "Text", suffix: "text", listKey: "text" }],
  },
  {
    id: "committee-meeting",
    label: "Committee Meeting",
    detailPath: (item, congress) => {
      const c = item.congress ?? congress;
      const chamber = (item.chamber as string)?.toLowerCase()?.includes("senate") ? "senate" : "house";
      const eventId = item.eventId;
      if (!eventId) return null;
      return `/committee-meeting/${c}/${chamber}/${eventId}`;
    },
    subResources: [],
  },
  {
    id: "hearing",
    label: "Hearing",
    detailPath: (item, congress) => {
      const c = item.congress ?? congress;
      const chamber = (item.chamber as string)?.toLowerCase()?.includes("senate") ? "senate" : "house";
      const jacket = item.jacketNumber;
      if (jacket === undefined) return null;
      return `/hearing/${c}/${chamber}/${jacket}`;
    },
    subResources: [],
  },
  {
    id: "crsreport",
    label: "CRS Report",
    detailPath: (item) => (item.reportNumber ? `/crsreport/${item.reportNumber}` : null),
    subResources: [],
  },
  {
    id: "house-requirement",
    label: "House Requirement",
    detailPath: (item) =>
      item.requirementNumber !== undefined ? `/house-requirement/${item.requirementNumber}` : null,
    subResources: [
      { id: "matching-communications", label: "Matching Communications", suffix: "matching-communications", listKey: "houseCommunications" },
    ],
  },
];

/** Map resource config id → API resource type for sub-endpoints */
export function resourceTypeForConfigId(configId: string): CongressResourceType | undefined {
  const map: Record<string, string> = {
    "bills-all": "bill",
    bills: "bill",
    laws: "law",
    "amendments-all": "amendment",
    amendments: "amendment",
    committees: "committee",
    "house-votes-all": "house-vote",
    "house-votes": "house-vote",
    "nominations-all": "nomination",
    nominations: "nomination",
    "treaties-all": "treaty",
    treaties: "treaty",
    "committee-reports": "committee-report",
    "committee-prints": "committee-print",
    "committee-meetings": "committee-meeting",
    hearings: "hearing",
    "crs-reports": "crsreport",
    "house-requirements": "house-requirement",
  };
  const typeId = map[configId];
  return CONGRESS_RESOURCE_TYPES.find((t) => t.id === typeId);
}

export function buildSubResourcePath(basePath: string, suffix: string): string {
  return `${basePath}/${suffix}`;
}
