import type { QRResourceLink } from "./qrParse";

export interface CuratedLink extends QRResourceLink {
  /** Words/phrases that suggest this link fits the user's topic */
  keywords: string[];
}

/** Verified civic URLs — only add links confirmed reachable (or known .gov that block bots with 403). */
export const CURATED_CIVIC_LINKS: CuratedLink[] = [
  // Three branches / constitution / how laws are made
  {
    label: "USA.gov — Branches of government",
    url: "https://www.usa.gov/branches-of-government",
    keywords: [
      "branch",
      "branches",
      "legislative",
      "executive",
      "judicial",
      "three branches",
      "separation of powers",
      "how government works",
      "federal government",
      "checks and balances",
    ],
  },
  {
    label: "USA.gov — How laws are made",
    url: "https://www.usa.gov/how-laws-are-made",
    keywords: ["how laws are made", "bill becomes law", "legislation", "pass a law", "congress", "lawmaking"],
  },
  {
    label: "Ben's Guide — U.S. government for students",
    url: "https://bensguide.gpo.gov/",
    keywords: ["civics basics", "branches", "constitution", "federal government", "students", "learn"],
  },
  {
    label: "National Archives — The Constitution",
    url: "https://www.archives.gov/founding-docs/constitution",
    keywords: ["constitution", "founding documents", "bill of rights", "amendment", "constitutional"],
  },
  {
    label: "National Constitution Center — The Constitution",
    url: "https://constitutioncenter.org/the-constitution",
    keywords: ["constitution", "amendment", "bill of rights", "founders", "constitutional"],
  },
  {
    label: "White House — About the Executive Branch",
    url: "https://www.whitehouse.gov/about-the-white-house/",
    keywords: ["executive", "president", "white house", "cabinet", "executive branch"],
  },
  {
    label: "U.S. Courts — About the federal courts",
    url: "https://www.uscourts.gov/about-federal-courts",
    keywords: ["judicial", "court", "federal courts", "judge", "judicial branch"],
  },
  {
    label: "Supreme Court — About the Court",
    url: "https://www.supremecourt.gov/about/about.aspx",
    keywords: ["supreme court", "judicial", "justice", "scotus", "court"],
  },
  {
    label: "Oyez — Supreme Court cases explained",
    url: "https://www.oyez.org/",
    keywords: ["supreme court", "court case", "landmark case", "judicial", "ruling"],
  },
  {
    label: "Congress.gov — Find members of Congress",
    url: "https://www.congress.gov/members",
    keywords: ["congress", "senator", "representative", "member of congress", "house", "senate", "contact congress"],
  },
  {
    label: "Congress.gov — Track federal legislation",
    url: "https://www.congress.gov/",
    keywords: ["bill", "legislation", "congress", "law", "policy", "senate", "house", "track bill"],
  },
  {
    label: "Kids.USA.gov — Government for young people",
    url: "https://kids.usa.gov/",
    keywords: ["kids", "students", "youth", "learn government", "civics basics"],
  },
  {
    label: "Library of Congress — Classroom materials",
    url: "https://www.loc.gov/classroom-materials/",
    keywords: ["classroom", "primary source", "history", "constitution", "congress", "learn"],
  },

  // LCAP & school funding
  {
    label: "California LCAP Overview (CDE)",
    url: "https://www.cde.ca.gov/re/lc/",
    keywords: ["lcap", "local control", "accountability plan", "school budget", "school funding", "lcff"],
  },
  {
    label: "Ed.gov Grants & Programs",
    url: "https://www.ed.gov/grants-and-programs",
    keywords: ["school funding", "education grant", "student funding", "education", "school"],
  },

  // Youth funding & grants
  {
    label: "Grants.gov — Search federal opportunities",
    url: "https://www.grants.gov/search-grants",
    keywords: ["grant", "funding", "youth project", "community project", "apply", "federal funding"],
  },
  {
    label: "Youth.gov Funding Search",
    url: "https://youth.gov/funding-search/grants-search",
    keywords: ["youth funding", "youth grant", "teen", "young people", "community project"],
  },
  {
    label: "NEA Grants (Arts & Community)",
    url: "https://www.arts.gov/grants",
    keywords: ["arts", "creative", "community project", "grant", "cultural"],
  },
  {
    label: "HUD — Community Planning & Development",
    url: "https://www.hud.gov/program_offices/comm_planning",
    keywords: ["housing", "community development", "neighborhood", "grant", "urban", "homeless"],
  },

  // Government levels
  {
    label: "USA.gov — Local governments",
    url: "https://www.usa.gov/local-governments",
    keywords: ["local government", "city", "county", "municipal", "town", "mayor"],
  },
  {
    label: "USA.gov — State governments",
    url: "https://www.usa.gov/state-governments",
    keywords: ["state government", "governor", "state legislature", "state law"],
  },

  // Civic engagement & voting
  {
    label: "Vote.gov — Register to vote",
    url: "https://vote.gov/",
    keywords: ["vote", "voting", "election", "register", "ballot", "turnout"],
  },
  {
    label: "Youth.gov — Civic engagement",
    url: "https://youth.gov/youth-topics/civic-engagement",
    keywords: ["civic engagement", "youth voice", "participate", "community involvement", "activism"],
  },
  {
    label: "Ballotpedia — Elections & policy",
    url: "https://ballotpedia.org/Main_Page",
    keywords: ["election", "ballot", "school board election", "measure", "proposition", "candidate"],
  },
  {
    label: "Common Cause — Take action",
    url: "https://www.commoncause.org/take-action/",
    keywords: ["advocacy", "civic action", "democracy", "petition", "lobby"],
  },

  // Public comment & city council
  {
    label: "USA.gov — Contact elected officials",
    url: "https://www.usa.gov/elected-officials",
    keywords: ["city council", "public comment", "contact official", "representative", "mayor", "speak up"],
  },
  {
    label: "Regulations.gov — Comment on federal rules",
    url: "https://www.regulations.gov/",
    keywords: ["public comment", "federal rule", "regulation", "policy comment", "agency"],
  },

  // School board
  {
    label: "National School Boards Association",
    url: "https://www.nsba.org/",
    keywords: ["school board", "student voice", "district", "superintendent", "school policy"],
  },
  {
    label: "California School Boards Association",
    url: "https://www.csba.org/",
    keywords: ["school board", "california", "district", "lcap", "student"],
  },

  // Policy & legislation (state)
  {
    label: "California Legislative Information",
    url: "https://leginfo.legislature.ca.gov/",
    keywords: ["california law", "state bill", "legislature", "sacramento", "policy"],
  },

  // Environment & climate
  {
    label: "EPA — Environmental topics for students",
    url: "https://www.epa.gov/students",
    keywords: ["environment", "climate", "pollution", "sustainability", "green"],
  },
  {
    label: "California Climate Action Portal",
    url: "https://climateaction.ca.gov/",
    keywords: ["climate", "california", "environment", "carbon", "emissions"],
  },

  // Justice & rights
  {
    label: "ACLU — Know your rights",
    url: "https://www.aclu.org/know-your-rights",
    keywords: ["rights", "civil rights", "protest", "free speech", "police", "justice"],
  },
  {
    label: "USA.gov — Civil rights",
    url: "https://www.usa.gov/civil-rights",
    keywords: ["civil rights", "discrimination", "equality", "rights"],
  },

  // Census & community data
  {
    label: "Census.gov — Community data",
    url: "https://www.census.gov/data.html",
    keywords: ["census", "demographics", "community data", "population", "statistics"],
  },

  // Service & volunteering
  {
    label: "AmeriCorps — Serve",
    url: "https://www.americorps.gov/serve",
    keywords: ["volunteer", "service", "community service", "youth corps", "give back"],
  },
  {
    label: "Volunteer.gov",
    url: "https://www.volunteer.gov/",
    keywords: ["volunteer", "service", "community", "help"],
  },
];

/** Always useful when nothing else matches strongly */
export const UNIVERSAL_CIVIC_LINKS: QRResourceLink[] = [
  { label: "USA.gov — Government made easy", url: "https://www.usa.gov/" },
  { label: "Youth.gov — Resources for young people", url: "https://youth.gov/" },
  { label: "Vote.gov — Register & vote", url: "https://vote.gov/" },
  { label: "Ben's Guide — Civics for students", url: "https://bensguide.gpo.gov/" },
];

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

function scoreLink(prompt: string, tokens: string[], link: CuratedLink): number {
  const haystack = `${prompt} ${link.label} ${link.keywords.join(" ")}`.toLowerCase();
  let score = 0;
  for (const kw of link.keywords) {
    if (prompt.toLowerCase().includes(kw)) score += kw.split(/\s+/).length * 4;
  }
  for (const token of tokens) {
    if (haystack.includes(token)) score += 1;
  }
  return score;
}

export function getCuratedLinksForPrompt(prompt: string, limit = 6): QRResourceLink[] {
  const tokens = tokenize(prompt);
  const ranked = CURATED_CIVIC_LINKS.map((link) => ({
    link,
    score: scoreLink(prompt, tokens, link),
  }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);

  const picked: QRResourceLink[] = [];
  const seen = new Set<string>();
  for (const { link } of ranked) {
    const key = link.url.replace(/\/$/, "").toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    picked.push({ label: link.label, url: link.url });
    if (picked.length >= limit) break;
  }
  return picked;
}

/** Prefer curated descriptive labels when URL matches a known page */
export function labelForKnownUrl(url: string): string | null {
  const key = url.replace(/\/$/, "").toLowerCase();
  for (const link of CURATED_CIVIC_LINKS) {
    if (link.url.replace(/\/$/, "").toLowerCase() === key) return link.label;
  }
  for (const link of UNIVERSAL_CIVIC_LINKS) {
    if (link.url.replace(/\/$/, "").toLowerCase() === key) return link.label;
  }
  return null;
}
