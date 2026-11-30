/**
 * Canonical CIVICAI verified civic sources (.gov / .edu first).
 * Used by Verified Sources hub + AI system prompts + citation badges.
 */

export type CivicSourceCategory =
  | "Founding documents"
  | "Courts & Constitution"
  | "Congress & lawmaking"
  | "Voting & elections"
  | "Youth & civic engagement"
  | "Federal government basics"
  | "Education & schools"
  | "California civic"
  | "Rights & justice"
  | "Environment & community"
  | "Service & funding";

export interface VerifiedCivicSource {
  id: string;
  title: string;
  url: string;
  category: CivicSourceCategory;
  /** Topic hints for AI / badge matching */
  topics: string[];
}

/** All primary sources CIVICAI should cite in most AI answers. */
export const VERIFIED_CIVIC_SOURCES: VerifiedCivicSource[] = [
  // Founding documents (National Archives transcripts)
  {
    id: "archives-constitution-transcript",
    title: "U.S. Constitution — National Archives (transcript)",
    url: "https://www.archives.gov/founding-docs/constitution-transcript",
    category: "Founding documents",
    topics: ["constitution", "article", "founding", "federal government", "separation of powers"],
  },
  {
    id: "archives-constitution",
    title: "U.S. Constitution — National Archives (overview)",
    url: "https://www.archives.gov/founding-docs/constitution",
    category: "Founding documents",
    topics: ["constitution", "founding documents"],
  },
  {
    id: "archives-bor-transcript",
    title: "Bill of Rights — National Archives (transcript)",
    url: "https://www.archives.gov/founding-docs/bill-of-rights-transcript",
    category: "Founding documents",
    topics: ["bill of rights", "first amendment", "amendment", "free speech", "rights"],
  },
  {
    id: "archives-bor",
    title: "Bill of Rights — National Archives (overview)",
    url: "https://www.archives.gov/founding-docs/bill-of-rights",
    category: "Founding documents",
    topics: ["bill of rights", "amendments 1-10"],
  },
  {
    id: "archives-amd-11-27",
    title: "Constitution Amendments 11–27 — National Archives",
    url: "https://www.archives.gov/founding-docs/amendments-11-27",
    category: "Founding documents",
    topics: ["amendment", "14th amendment", "19th amendment", "voting rights", "constitution"],
  },
  {
    id: "archives-declaration-transcript",
    title: "Declaration of Independence — National Archives (transcript)",
    url: "https://www.archives.gov/founding-docs/declaration-transcript",
    category: "Founding documents",
    topics: ["declaration", "independence", "founding", "equality"],
  },
  {
    id: "archives-founding-docs",
    title: "America's Founding Documents — National Archives",
    url: "https://www.archives.gov/founding-docs",
    category: "Founding documents",
    topics: ["founding documents", "charters of freedom", "archives"],
  },

  // Courts
  {
    id: "uscourts-landmarks",
    title: "Supreme Court Landmarks — uscourts.gov",
    url: "https://www.uscourts.gov/about-federal-courts/educational-resources/supreme-court-landmarks",
    category: "Courts & Constitution",
    topics: ["supreme court", "landmark", "tinker", "student rights", "case", "judicial"],
  },
  {
    id: "uscourts-tinker",
    title: "Tinker v. Des Moines — U.S. Courts educational resources",
    url: "https://www.uscourts.gov/about-federal-courts/educational-resources/supreme-court-landmarks/tinker-v-des-moines-podcast",
    category: "Courts & Constitution",
    topics: ["tinker", "student speech", "first amendment", "school", "armband"],
  },
  {
    id: "uscourts-student-rights",
    title: "Three Cases That Define Student Rights — uscourts.gov",
    url: "https://www.uscourts.gov/educational-resources/educational-activities/three-cases-define-student-rights",
    category: "Courts & Constitution",
    topics: ["student rights", "first amendment", "school", "tinker"],
  },
  {
    id: "uscourts-about",
    title: "About the Federal Courts — uscourts.gov",
    url: "https://www.uscourts.gov/about-federal-courts",
    category: "Courts & Constitution",
    topics: ["federal courts", "judicial branch", "judge", "court"],
  },
  {
    id: "scotus-about",
    title: "About the Supreme Court — supremecourt.gov",
    url: "https://www.supremecourt.gov/about/about.aspx",
    category: "Courts & Constitution",
    topics: ["supreme court", "scotus", "justices", "judicial"],
  },
  {
    id: "constitutioncenter",
    title: "National Constitution Center — The Constitution",
    url: "https://constitutioncenter.org/the-constitution",
    category: "Courts & Constitution",
    topics: ["constitution", "interactive constitution", "amendment"],
  },

  // Congress
  {
    id: "congress-home",
    title: "Congress.gov — Legislation & Congress",
    url: "https://www.congress.gov/",
    category: "Congress & lawmaking",
    topics: ["congress", "bill", "legislation", "senate", "house", "law"],
  },
  {
    id: "congress-members",
    title: "Congress.gov — Find members of Congress",
    url: "https://www.congress.gov/members",
    category: "Congress & lawmaking",
    topics: ["senator", "representative", "member of congress", "contact congress"],
  },
  {
    id: "usa-how-laws",
    title: "USA.gov — How laws are made",
    url: "https://www.usa.gov/how-laws-are-made",
    category: "Congress & lawmaking",
    topics: ["how laws are made", "bill becomes law", "lawmaking"],
  },
  {
    id: "usa-branches",
    title: "USA.gov — Branches of government",
    url: "https://www.usa.gov/branches-of-government",
    category: "Federal government basics",
    topics: ["branches", "legislative", "executive", "judicial", "checks and balances"],
  },
  {
    id: "house-educators",
    title: "U.S. House — Educators and students",
    url: "https://www.house.gov/educators-and-students",
    category: "Congress & lawmaking",
    topics: ["house", "students", "congress", "capitol"],
  },
  {
    id: "regulations",
    title: "Regulations.gov — Comment on federal rules",
    url: "https://www.regulations.gov/",
    category: "Congress & lawmaking",
    topics: ["public comment", "regulation", "federal rule", "agency"],
  },

  // Voting
  {
    id: "vote-gov",
    title: "Vote.gov — Register to vote",
    url: "https://vote.gov/",
    category: "Voting & elections",
    topics: ["vote", "voting", "register", "election", "ballot"],
  },
  {
    id: "usa-voting",
    title: "USA.gov — Voting and elections",
    url: "https://www.usa.gov/voting",
    category: "Voting & elections",
    topics: ["voting", "elections", "register", "absentee"],
  },
  {
    id: "fec",
    title: "FEC.gov — Federal Election Commission",
    url: "https://www.fec.gov/",
    category: "Voting & elections",
    topics: ["campaign finance", "election", "fec", "candidates"],
  },

  // Youth
  {
    id: "youth-gov",
    title: "Youth.gov — Federal youth portal",
    url: "https://youth.gov/",
    category: "Youth & civic engagement",
    topics: ["youth", "teens", "young people", "resources"],
  },
  {
    id: "youth-civic",
    title: "Youth.gov — Civic engagement",
    url: "https://youth.gov/youth-topics/civic-engagement-and-volunteering",
    category: "Youth & civic engagement",
    topics: ["civic engagement", "volunteer", "youth voice", "participate"],
  },
  {
    id: "bens-guide",
    title: "Ben's Guide to the U.S. Government (GPO)",
    url: "https://bensguide.gpo.gov/",
    category: "Youth & civic engagement",
    topics: ["students", "civics basics", "learn government", "kids"],
  },
  {
    id: "kids-usa",
    title: "Kids.USA.gov",
    url: "https://kids.usa.gov/",
    category: "Youth & civic engagement",
    topics: ["kids", "students", "government basics"],
  },
  {
    id: "loc-classroom",
    title: "Library of Congress — Classroom materials",
    url: "https://www.loc.gov/classroom-materials/",
    category: "Youth & civic engagement",
    topics: ["classroom", "primary source", "history", "teachers"],
  },

  // Federal basics
  {
    id: "usa-gov",
    title: "USA.gov — Official U.S. government information",
    url: "https://www.usa.gov/",
    category: "Federal government basics",
    topics: ["government", "services", "official", "contact"],
  },
  {
    id: "usa-officials",
    title: "USA.gov — Contact elected officials",
    url: "https://www.usa.gov/elected-officials",
    category: "Federal government basics",
    topics: ["elected officials", "contact", "mayor", "representative"],
  },
  {
    id: "usa-local",
    title: "USA.gov — Local governments",
    url: "https://www.usa.gov/local-governments",
    category: "Federal government basics",
    topics: ["local government", "city", "county", "municipal"],
  },
  {
    id: "usa-state",
    title: "USA.gov — State governments",
    url: "https://www.usa.gov/state-governments",
    category: "Federal government basics",
    topics: ["state government", "governor", "state legislature"],
  },
  {
    id: "whitehouse",
    title: "White House — About the White House / Executive Branch",
    url: "https://www.whitehouse.gov/about-the-white-house/",
    category: "Federal government basics",
    topics: ["president", "executive", "white house", "cabinet"],
  },
  {
    id: "census",
    title: "Census.gov — Data & community statistics",
    url: "https://www.census.gov/data.html",
    category: "Federal government basics",
    topics: ["census", "demographics", "data", "population"],
  },

  // Education
  {
    id: "ed-gov",
    title: "U.S. Department of Education — ed.gov",
    url: "https://www.ed.gov/",
    category: "Education & schools",
    topics: ["education", "schools", "students", "federal education"],
  },
  {
    id: "ed-grants",
    title: "Ed.gov — Grants & programs",
    url: "https://www.ed.gov/grants-and-programs",
    category: "Education & schools",
    topics: ["education grant", "school funding", "student funding"],
  },
  {
    id: "cde-lcap",
    title: "California LCAP — CA Department of Education",
    url: "https://www.cde.ca.gov/re/lc/",
    category: "Education & schools",
    topics: ["lcap", "local control", "school budget", "lcff", "accountability"],
  },
  {
    id: "cde-home",
    title: "California Department of Education",
    url: "https://www.cde.ca.gov/",
    category: "Education & schools",
    topics: ["california education", "cde", "schools", "students"],
  },

  // California
  {
    id: "ca-sos-elections",
    title: "California Secretary of State — Elections",
    url: "https://www.sos.ca.gov/elections",
    category: "California civic",
    topics: ["california election", "voter registration", "ballot", "sos"],
  },
  {
    id: "ca-vote",
    title: "Vote.ca.gov — California voting",
    url: "https://www.sos.ca.gov/elections/voting-resources/voting-california",
    category: "California civic",
    topics: ["california vote", "register california", "election day"],
  },
  {
    id: "ca-oag",
    title: "California Attorney General — oag.ca.gov",
    url: "https://www.oag.ca.gov/",
    category: "California civic",
    topics: ["california attorney general", "consumer", "civil rights california"],
  },
  {
    id: "ca-leginfo",
    title: "California Legislative Information — leginfo",
    url: "https://leginfo.legislature.ca.gov/",
    category: "California civic",
    topics: ["california law", "state bill", "legislature", "sacramento"],
  },
  {
    id: "ca-gov",
    title: "CA.gov — State of California",
    url: "https://www.ca.gov/",
    category: "California civic",
    topics: ["california", "state services", "governor"],
  },

  // Rights
  {
    id: "usa-civil-rights",
    title: "USA.gov — Civil rights",
    url: "https://www.usa.gov/civil-rights",
    category: "Rights & justice",
    topics: ["civil rights", "discrimination", "equality", "rights"],
  },
  {
    id: "justice-civil-rights",
    title: "U.S. Department of Justice — Civil Rights Division",
    url: "https://www.justice.gov/crt",
    category: "Rights & justice",
    topics: ["civil rights", "justice", "discrimination", "doj"],
  },

  // Environment & community
  {
    id: "epa-students",
    title: "EPA — Environmental topics for students",
    url: "https://www.epa.gov/students",
    category: "Environment & community",
    topics: ["environment", "climate", "pollution", "epa", "sustainability"],
  },
  {
    id: "hud-cpd",
    title: "HUD — Community Planning & Development",
    url: "https://www.hud.gov/program_offices/comm_planning",
    category: "Environment & community",
    topics: ["housing", "community development", "neighborhood", "homeless"],
  },

  // Service & funding
  {
    id: "americorps",
    title: "AmeriCorps — Serve",
    url: "https://www.americorps.gov/serve",
    category: "Service & funding",
    topics: ["volunteer", "service", "americorps", "community service"],
  },
  {
    id: "volunteer-gov",
    title: "Volunteer.gov",
    url: "https://www.volunteer.gov/",
    category: "Service & funding",
    topics: ["volunteer", "service", "help"],
  },
  {
    id: "grants-gov",
    title: "Grants.gov — Search federal opportunities",
    url: "https://www.grants.gov/search-grants",
    category: "Service & funding",
    topics: ["grant", "funding", "federal funding", "apply"],
  },
  {
    id: "youth-funding",
    title: "Youth.gov — Funding search",
    url: "https://youth.gov/funding-search/grants-search",
    category: "Service & funding",
    topics: ["youth funding", "youth grant", "teen funding"],
  },
];

export const SOURCE_CATEGORY_ORDER: CivicSourceCategory[] = [
  "Founding documents",
  "Courts & Constitution",
  "Congress & lawmaking",
  "Voting & elections",
  "Youth & civic engagement",
  "Federal government basics",
  "Education & schools",
  "California civic",
  "Rights & justice",
  "Environment & community",
  "Service & funding",
];

export function sourcesByCategory(): Record<CivicSourceCategory, VerifiedCivicSource[]> {
  const map = {} as Record<CivicSourceCategory, VerifiedCivicSource[]>;
  for (const cat of SOURCE_CATEGORY_ORDER) map[cat] = [];
  for (const s of VERIFIED_CIVIC_SOURCES) {
    map[s.category].push(s);
  }
  return map;
}

/** Compact list for AI system prompts */
export function formatVerifiedSourcesForPrompt(limit = 48): string {
  const lines = VERIFIED_CIVIC_SOURCES.slice(0, limit).map((s) => `- ${s.title}: ${s.url}`);
  return [
    "CITATION RULES (required for most answers):",
    "In MOST responses, include 1-3 real https links from the VERIFIED SOURCE LIST below that match the student's topic.",
    "Prefer National Archives transcripts, uscourts.gov landmarks, Vote.gov, Youth.gov, Congress.gov, USA.gov, and California .gov pages when relevant.",
    "Never invent URLs. Prefer .gov and .edu. Put full https URLs in the answer so students can tap them.",
    "If unsure of a local detail, say so and point students to an official .gov page to verify.",
    "",
    "VERIFIED SOURCE LIST:",
    ...lines,
  ].join("\n");
}

export function pickVerifiedSourcesForText(text: string, limit = 4): VerifiedCivicSource[] {
  const hay = (text || "").toLowerCase();
  const scored = VERIFIED_CIVIC_SOURCES.map((s) => {
    let score = 0;
    for (const t of s.topics) {
      if (hay.includes(t.toLowerCase())) score += t.split(/\s+/).length;
    }
    if (hay.includes(s.url.toLowerCase())) score += 10;
    return { s, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  const out: VerifiedCivicSource[] = [];
  const seen = new Set<string>();
  for (const { s } of scored) {
    if (seen.has(s.url)) continue;
    seen.add(s.url);
    out.push(s);
    if (out.length >= limit) break;
  }
  if (out.length < limit) {
    for (const s of VERIFIED_CIVIC_SOURCES) {
      if (seen.has(s.url)) continue;
      out.push(s);
      if (out.length >= limit) break;
    }
  }
  return out;
}

/** Flat fallback list used by badge UI */
export function asFallbackSources(): { url: string; title: string }[] {
  return VERIFIED_CIVIC_SOURCES.map((s) => ({ url: s.url, title: s.title }));
}
