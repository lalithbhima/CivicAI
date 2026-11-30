/**
 * Congress.gov API v3 resource catalog — maps every public list endpoint.
 * Docs: https://api.congress.gov/
 */

export interface CongressResourceConfig {
  id: string;
  label: string;
  description: string;
  /** Path with {congress} placeholder when needsCongress is true */
  path: string;
  needsCongress?: boolean;
  /** Key on JSON response, or "custom" for special parsers */
  listKey: string;
  /** Optional congress.gov search prefix for external links */
  searchPrefix?: string;
}

export const CONGRESS_RESOURCE_GROUPS = [
  {
    id: "congress-sessions",
    label: "Congress Sessions",
    resources: [
      {
        id: "congress-all",
        label: "All Congresses",
        description: "Historical and current Congress sessions.",
        path: "/congress",
        needsCongress: false,
        listKey: "congresses",
      },
      {
        id: "congress-current",
        label: "Current Congress",
        description: "The active Congress session.",
        path: "/congress/current",
        needsCongress: false,
        listKey: "custom:congressCurrent",
      },
    ] as CongressResourceConfig[],
  },
  {
    id: "legislation",
    label: "Legislation",
    resources: [
      {
        id: "bills-all",
        label: "All Bills (Recent)",
        description: "Nationwide bills sorted by latest action.",
        path: "/bill",
        needsCongress: false,
        listKey: "bills",
      },
      {
        id: "bills",
        label: "Bills by Congress",
        description: "All bills in the current Congress, sorted by latest action.",
        path: "/bill/{congress}",
        needsCongress: true,
        listKey: "bills",
      },
      {
        id: "laws",
        label: "Laws Enacted",
        description: "Public and private laws passed by Congress.",
        path: "/law/{congress}",
        needsCongress: true,
        listKey: "bills",
        searchPrefix: "law",
      },
      {
        id: "amendments",
        label: "Amendments",
        description: "Amendments offered to bills and other measures.",
        path: "/amendment/{congress}",
        needsCongress: true,
        listKey: "bills",
        searchPrefix: "bill",
      },
      {
        id: "amendments-all",
        label: "All Amendments",
        description: "Nationwide amendments sorted by latest action.",
        path: "/amendment",
        needsCongress: false,
        listKey: "amendments",
      },
      {
        id: "summaries",
        label: "Bill Summaries",
        description: "Plain-language summaries of legislation.",
        path: "/summaries/{congress}",
        needsCongress: true,
        listKey: "summaries",
      },
      {
        id: "summaries-all",
        label: "All Summaries",
        description: "Bill summaries sorted by last update.",
        path: "/summaries",
        needsCongress: false,
        listKey: "summaries",
      },
    ] as CongressResourceConfig[],
  },
  {
    id: "committees",
    label: "Committees",
    resources: [
      {
        id: "committees",
        label: "Committees",
        description: "House and Senate standing and select committees.",
        path: "/committee/{congress}",
        needsCongress: true,
        listKey: "committees",
      },
      {
        id: "committee-reports",
        label: "Committee Reports",
        description: "Official reports from congressional committees.",
        path: "/committee-report/{congress}",
        needsCongress: true,
        listKey: "reports",
      },
      {
        id: "committee-meetings",
        label: "Committee Meetings",
        description: "Scheduled and past committee meetings.",
        path: "/committee-meeting/{congress}",
        needsCongress: true,
        listKey: "committeeMeetings",
      },
      {
        id: "committee-prints",
        label: "Committee Prints",
        description: "Committee print documents.",
        path: "/committee-print/{congress}",
        needsCongress: true,
        listKey: "committeePrints",
      },
      {
        id: "hearings",
        label: "Hearings",
        description: "Congressional hearings nationwide.",
        path: "/hearing/{congress}",
        needsCongress: true,
        listKey: "hearings",
      },
    ] as CongressResourceConfig[],
  },
  {
    id: "votes",
    label: "Votes & Nominations",
    resources: [
      {
        id: "house-votes-all",
        label: "All House Votes",
        description: "House roll call votes nationwide.",
        path: "/house-vote",
        needsCongress: false,
        listKey: "houseRollCallVotes",
      },
      {
        id: "house-votes",
        label: "House Roll Call Votes",
        description: "How representatives voted on the House floor (beta).",
        path: "/house-vote/{congress}",
        needsCongress: true,
        listKey: "houseRollCallVotes",
      },
      {
        id: "nominations-all",
        label: "All Nominations",
        description: "Presidential nominations nationwide.",
        path: "/nomination",
        needsCongress: false,
        listKey: "nominations",
      },
      {
        id: "nominations",
        label: "Presidential Nominations",
        description: "Nominees sent to the Senate for confirmation.",
        path: "/nomination/{congress}",
        needsCongress: true,
        listKey: "nominations",
      },
      {
        id: "treaties-all",
        label: "All Treaties",
        description: "Treaties sorted by last update.",
        path: "/treaty",
        needsCongress: false,
        listKey: "treaties",
      },
      {
        id: "treaties",
        label: "Treaties",
        description: "Treaties submitted to the Senate for ratification.",
        path: "/treaty/{congress}",
        needsCongress: true,
        listKey: "treaties",
      },
    ] as CongressResourceConfig[],
  },
  {
    id: "record",
    label: "Congressional Record",
    resources: [
      {
        id: "congressional-record",
        label: "Congressional Record Issues",
        description: "Official daily record of floor proceedings.",
        path: "/congressional-record",
        needsCongress: false,
        listKey: "custom:congressionalRecord",
      },
      {
        id: "daily-record",
        label: "Daily Congressional Record",
        description: "Daily issues of the Congressional Record.",
        path: "/daily-congressional-record",
        needsCongress: false,
        listKey: "dailyCongressionalRecord",
      },
      {
        id: "bound-record",
        label: "Bound Congressional Record",
        description: "Permanent bound edition by date.",
        path: "/bound-congressional-record",
        needsCongress: false,
        listKey: "boundCongressionalRecords",
      },
    ] as CongressResourceConfig[],
  },
  {
    id: "research",
    label: "Research & Communications",
    resources: [
      {
        id: "crs-reports",
        label: "CRS Reports",
        description: "Congressional Research Service nonpartisan reports.",
        path: "/crsreport",
        needsCongress: false,
        listKey: "CRSReports",
      },
      {
        id: "house-communications",
        label: "House Communications",
        description: "Messages between the House and other branches.",
        path: "/house-communication/{congress}",
        needsCongress: true,
        listKey: "houseCommunications",
      },
      {
        id: "senate-communications",
        label: "Senate Communications",
        description: "Messages between the Senate and other branches.",
        path: "/senate-communication/{congress}",
        needsCongress: true,
        listKey: "senateCommunications",
      },
      {
        id: "house-requirements",
        label: "House Requirements",
        description: "Statutory reporting requirements tracked by the House.",
        path: "/house-requirement",
        needsCongress: false,
        listKey: "houseRequirements",
      },
    ] as CongressResourceConfig[],
  },
] as const;

export const ALL_CONGRESS_RESOURCES: CongressResourceConfig[] =
  CONGRESS_RESOURCE_GROUPS.flatMap((g) => g.resources);

export function buildResourcePath(config: CongressResourceConfig, congress: number): string {
  return config.path.replace("{congress}", String(congress));
}

/** Human-readable title from any Congress.gov list item */
export function itemTitle(item: Record<string, unknown>): string {
  if (item.title && typeof item.title === "string") return item.title;
  if (item.name && typeof item.name === "string") return item.name;
  if (item.startYear && item.endYear) return `${item.startYear}–${item.endYear} Congress`;
  if (item.number) return `${item.number}th Congress`;
  if (item.description && typeof item.description === "string") return item.description.slice(0, 120);
  if (item.reportTitle && typeof item.reportTitle === "string") return item.reportTitle;

  const type = item.type || item.billType || item.lawType || item.amendmentType;
  const num = item.number || item.billNumber || item.lawNumber || item.amendmentNumber || item.nominationNumber;
  if (type && num) return `${String(type).toUpperCase()} ${num}`;

  if (item.issueNumber) return `Issue ${item.issueNumber}`;
  if (item.issue) return `Issue ${item.issue}`;
  if (item.volumeNumber) return `Volume ${item.volumeNumber}`;
  if (item.eventId) return `Meeting ${item.eventId}`;
  if (item.jacketNumber) return `Hearing ${item.jacketNumber}`;
  if (item.reportNumber) return `Report ${item.reportNumber}`;
  if (item.communicationNumber) return `Communication ${item.communicationNumber}`;
  if (item.requirementNumber) return `Requirement ${item.requirementNumber}`;
  if (item.treatyNumber) return `Treaty ${item.treatyNumber}${item.treatySuffix ? `-${item.treatySuffix}` : ""}`;
  if (item.rollCallNumber || item.voteNumber) return `Roll Call ${item.rollCallNumber || item.voteNumber}`;
  if (item.reportNumber && item.reportType) return `${item.reportType} ${item.reportNumber}`;

  return "Congress.gov item";
}

export function itemSubtitle(item: Record<string, unknown>): string {
  const parts: string[] = [];
  if (item.congress) parts.push(`${item.congress}th Congress`);
  if (item.chamber) parts.push(String(item.chamber));
  if (item.latestAction && typeof item.latestAction === "object") {
    const la = item.latestAction as { text?: string; actionDate?: string };
    if (la.actionDate) parts.push(la.actionDate);
    else if (la.text) parts.push(la.text.slice(0, 60));
  }
  if (item.updateDate) parts.push(String(item.updateDate).slice(0, 10));
  if (item.actionDate) parts.push(String(item.actionDate).slice(0, 10));
  if (item.receivedDate) parts.push(`Received ${String(item.receivedDate).slice(0, 10)}`);
  if (item.state) parts.push(String(item.state));
  return parts.join(" • ") || "United States Congress";
}

export function itemCongressGovUrl(item: Record<string, unknown>): string | undefined {
  if (item.url && typeof item.url === "string" && item.url.includes("congress.gov")) {
    return item.url.replace("api.congress.gov/v3", "www.congress.gov");
  }
  const congress = item.congress;
  const type = (item.type || item.billType) as string | undefined;
  const num = item.number || item.billNumber;
  if (congress && type && num) {
    return `https://www.congress.gov/bill/${congress}/${String(type).toLowerCase()}/${num}`;
  }
  return undefined;
}
