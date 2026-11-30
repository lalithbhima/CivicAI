export type NewsDifficulty = "Easy" | "Medium" | "Advanced";

export interface NewsArticle {
  id: number;
  title: string;
  summary: string;
  category: string;
  readTime: string;
  publishedAt: string;
  imageUrl: string;
  difficulty: NewsDifficulty;
  /** Verified working external URL */
  url: string;
  tags?: string[];
}

/**
 * Curated civic/education articles with working links (checked 2026-07).
 * Prefer .gov / major education orgs so Read More stays reliable.
 */
export const newsArticles: NewsArticle[] = [
  {
    id: 1,
    title: "How to Vote — Official USA.gov Guide",
    summary:
      "Clear federal guidance on registering, voting in person or by mail, and finding your polling place — written for everyday citizens.",
    category: "Voting",
    readTime: "5 min read",
    publishedAt: "Official guide",
    imageUrl: "🗳️",
    difficulty: "Easy",
    url: "https://www.usa.gov/how-to-vote",
    tags: ["register", "ballot", "election day", "mail-in"],
  },
  {
    id: 2,
    title: "Why Voting Matters — Your Voice Counts",
    summary:
      "Youth-friendly explainer on why showing up at the polls shapes community decisions and representation.",
    category: "Voting",
    readTime: "4 min read",
    publishedAt: "Civic ed",
    imageUrl: "📣",
    difficulty: "Easy",
    url: "https://www.headcount.org/voter-education/why-voting-is-important-your-voice-matters/",
    tags: ["youth", "democracy", "turnout"],
  },
  {
    id: 3,
    title: "Rock the Vote — Youth Voting Hub",
    summary:
      "Tools and info for young voters: registration help, election reminders, and why Gen Z turnout matters.",
    category: "Voting",
    readTime: "4 min browse",
    publishedAt: "Ongoing",
    imageUrl: "🎸",
    difficulty: "Easy",
    url: "https://www.rockthevote.org/",
    tags: ["youth", "registration", "gen z"],
  },
  {
    id: 4,
    title: "Branches of the U.S. Government",
    summary:
      "USA.gov overview of the legislative, executive, and judicial branches — and how checks and balances work.",
    category: "Civics",
    readTime: "6 min read",
    publishedAt: "Official guide",
    imageUrl: "⚖️",
    difficulty: "Easy",
    url: "https://www.usa.gov/branches-of-government",
    tags: ["congress", "president", "courts", "checks and balances"],
  },
  {
    id: 5,
    title: "U.S. Constitution — National Archives",
    summary:
      "Read the founding document itself, plus context from the National Archives on how the Constitution was created.",
    category: "Constitution",
    readTime: "8 min read",
    publishedAt: "Primary source",
    imageUrl: "📜",
    difficulty: "Medium",
    url: "https://www.archives.gov/founding-docs/constitution",
    tags: ["founders", "article", "ratification"],
  },
  {
    id: 6,
    title: "Bill of Rights — National Archives",
    summary:
      "The first ten amendments in full — speech, religion, guns, search and seizure, fair trials, and more.",
    category: "Constitution",
    readTime: "5 min read",
    publishedAt: "Primary source",
    imageUrl: "📝",
    difficulty: "Medium",
    url: "https://www.archives.gov/founding-docs/bill-of-rights",
    tags: ["amendments", "rights", "first amendment"],
  },
  {
    id: 7,
    title: "All 27 Amendments Explained",
    summary:
      "Interactive Constitution Center guide to every amendment — from free speech to voting rights and beyond.",
    category: "Constitution",
    readTime: "10 min interactive",
    publishedAt: "Reference",
    imageUrl: "🔎",
    difficulty: "Advanced",
    url: "https://constitutioncenter.org/the-constitution/amendments",
    tags: ["amendments", "rights", "voting"],
  },
  {
    id: 8,
    title: "Constitution Classroom Hub",
    summary:
      "National Constitution Center education portal with lessons, explainers, and activities for learners.",
    category: "Constitution",
    readTime: "Browse",
    publishedAt: "Education hub",
    imageUrl: "🎓",
    difficulty: "Easy",
    url: "https://constitutioncenter.org/education",
    tags: ["classroom", "lessons", "students"],
  },
  {
    id: 9,
    title: "What Local Governments Do",
    summary:
      "USA.gov explainer on cities, counties, and towns — the layer of government closest to parks, schools, and streets.",
    category: "Local Government",
    readTime: "5 min read",
    publishedAt: "Official guide",
    imageUrl: "🏛️",
    difficulty: "Easy",
    url: "https://www.usa.gov/local-governments",
    tags: ["city", "county", "mayor", "council"],
  },
  {
    id: 10,
    title: "Council–Manager Form of Government",
    summary:
      "How many cities divide power between an elected council and an appointed city manager — roles explained clearly.",
    category: "Local Government",
    readTime: "4 min read",
    publishedAt: "Local example",
    imageUrl: "🏙️",
    difficulty: "Medium",
    url: "https://www.cedar-rapids.org/local_government/city_council/our_form_of_government/council-manager_form.php",
    tags: ["city council", "manager", "council-manager"],
  },
  {
    id: 11,
    title: "City of Sacramento — Mayor & Council",
    summary:
      "Official Sacramento city page for the mayor and city council — a real local government starting point.",
    category: "Local Government",
    readTime: "3 min browse",
    publishedAt: "Official",
    imageUrl: "🌉",
    difficulty: "Easy",
    url: "https://www.cityofsacramento.gov/mayor-council",
    tags: ["sacramento", "mayor", "council"],
  },
  {
    id: 12,
    title: "City of Sacramento Home",
    summary:
      "City services, news, and contact paths for Sacramento residents — explore real local government online.",
    category: "Community",
    readTime: "Browse",
    publishedAt: "Official",
    imageUrl: "📍",
    difficulty: "Easy",
    url: "https://www.cityofsacramento.gov/",
    tags: ["sacramento", "services", "community"],
  },
  {
    id: 13,
    title: "Find Your Elected Officials",
    summary:
      "USA.gov tool and guidance for finding federal, state, and local representatives who serve your area.",
    category: "Civics",
    readTime: "3 min",
    publishedAt: "Official tool",
    imageUrl: "👥",
    difficulty: "Easy",
    url: "https://www.usa.gov/elected-officials",
    tags: ["representatives", "congress", "contact"],
  },
  {
    id: 14,
    title: "About the White House",
    summary:
      "Official overview of the White House and the executive branch — roles, history, and how the presidency works.",
    category: "Civics",
    readTime: "5 min read",
    publishedAt: "Official",
    imageUrl: "🏠",
    difficulty: "Easy",
    url: "https://www.whitehouse.gov/about-the-white-house/",
    tags: ["president", "executive", "white house"],
  },
  {
    id: 15,
    title: "About the Supreme Court",
    summary:
      "How the U.S. Supreme Court works — justices, cases, and the Court’s role in interpreting law.",
    category: "Civics",
    readTime: "6 min read",
    publishedAt: "Official",
    imageUrl: "⚖️",
    difficulty: "Medium",
    url: "https://www.supremecourt.gov/about/about.aspx",
    tags: ["supreme court", "judicial", "justices"],
  },
  {
    id: 16,
    title: "Oyez — Supreme Court Cases Explained",
    summary:
      "Multimedia guides to major Supreme Court cases — plain-language summaries good for class research.",
    category: "Civics",
    readTime: "Browse cases",
    publishedAt: "Reference",
    imageUrl: "🎧",
    difficulty: "Advanced",
    url: "https://www.oyez.org/",
    tags: ["cases", "court", "audio"],
  },
  {
    id: 17,
    title: "Khan Academy — U.S. Government & Civics",
    summary:
      "Free video lessons and practice on government structure, foundations, civil liberties, and more.",
    category: "Civics",
    readTime: "Self-paced",
    publishedAt: "Course hub",
    imageUrl: "📚",
    difficulty: "Medium",
    url: "https://www.khanacademy.org/humanities/us-government-and-civics",
    tags: ["lessons", "practice", "students"],
  },
  {
    id: 18,
    title: "How the U.S. Became a Global Power",
    summary:
      "Council on Foreign Relations Education reading on U.S. leadership roles over time — advanced civics context.",
    category: "Civics",
    readTime: "8 min read",
    publishedAt: "CFR Education",
    imageUrl: "🌎",
    difficulty: "Advanced",
    url: "https://education.cfr.org/learn/reading/how-did-united-states-become-global-power",
    tags: ["foreign policy", "history", "leadership"],
  },
  {
    id: 19,
    title: "Federal Agencies Directory",
    summary:
      "USA.gov list of federal agencies — who does what across the executive branch.",
    category: "Civics",
    readTime: "Browse",
    publishedAt: "Official",
    imageUrl: "🏢",
    difficulty: "Medium",
    url: "https://www.usa.gov/federal-agencies",
    tags: ["agencies", "federal", "cabinet"],
  },
  {
    id: 20,
    title: "California Legislature Bill Information",
    summary:
      "Official CA LegInfo site — search bills, track legislation, and see how state law is made.",
    category: "Policy",
    readTime: "Browse",
    publishedAt: "Official",
    imageUrl: "📑",
    difficulty: "Advanced",
    url: "https://leginfo.legislature.ca.gov/",
    tags: ["california", "bills", "legislature", "policy"],
  },
  {
    id: 21,
    title: "LCAP — California Local Control Plans",
    summary:
      "California Department of Education overview of Local Control and Accountability Plans (LCAP) — key for school funding & voice.",
    category: "Education",
    readTime: "6 min read",
    publishedAt: "CDE",
    imageUrl: "🏫",
    difficulty: "Medium",
    url: "https://www.cde.ca.gov/re/lc/",
    tags: ["lcap", "schools", "california", "funding"],
  },
  {
    id: 22,
    title: "Census Bureau — Statistics in Schools",
    summary:
      "Data literacy and civics activities from the U.S. Census — how numbers shape representation and resources.",
    category: "Education",
    readTime: "Browse",
    publishedAt: "Official",
    imageUrl: "📊",
    difficulty: "Medium",
    url: "https://www.census.gov/schools/",
    tags: ["census", "data", "classroom"],
  },
  {
    id: 23,
    title: "Learn About U.S. Citizenship",
    summary:
      "USCIS citizenship learning resources — rights, responsibilities, and the naturalization process.",
    category: "Civics",
    readTime: "6 min read",
    publishedAt: "Official",
    imageUrl: "🇺🇸",
    difficulty: "Medium",
    url: "https://www.uscis.gov/citizenship/learn-about-citizenship",
    tags: ["citizenship", "rights", "naturalization"],
  },
  {
    id: 24,
    title: "Election Assistance Commission",
    summary:
      "Federal EAC resources on election administration, accessibility, and how elections are run safely.",
    category: "Voting",
    readTime: "Browse",
    publishedAt: "Official",
    imageUrl: "✅",
    difficulty: "Medium",
    url: "https://www.eac.gov/",
    tags: ["elections", "administration", "security"],
  },
  {
    id: 25,
    title: "Campaign Finance Basics (FEC)",
    summary:
      "Federal Election Commission intro to campaign finance — who can give, what’s disclosed, and why transparency matters.",
    category: "Policy",
    readTime: "7 min read",
    publishedAt: "Official",
    imageUrl: "💰",
    difficulty: "Advanced",
    url: "https://www.fec.gov/introduction-campaign-finance/",
    tags: ["money", "campaigns", "disclosure"],
  },
  {
    id: 26,
    title: "PBS NewsHour Extra — Classroom News",
    summary:
      "Student-friendly daily videos and lesson hooks on current events — great for civic discussion starters.",
    category: "Community",
    readTime: "Video + text",
    publishedAt: "Daily",
    imageUrl: "📺",
    difficulty: "Easy",
    url: "https://www.pbs.org/newshour/extra/daily-videos/",
    tags: ["current events", "video", "classroom"],
  },
  {
    id: 27,
    title: "NYT Learning Network",
    summary:
      "New York Times education blog with teaching ideas, prompts, and teen-facing civic current events.",
    category: "Community",
    readTime: "Browse",
    publishedAt: "Ongoing",
    imageUrl: "📰",
    difficulty: "Medium",
    url: "https://learning.blogs.nytimes.com/",
    tags: ["media", "teens", "current events"],
  },
  {
    id: 28,
    title: "NPR Politics",
    summary:
      "Ongoing national political news coverage from NPR — dig into stories after you learn the civics basics.",
    category: "Community",
    readTime: "Browse",
    publishedAt: "Live updates",
    imageUrl: "📻",
    difficulty: "Medium",
    url: "https://www.npr.org/sections/politics/",
    tags: ["news", "politics", "audio"],
  },
  {
    id: 29,
    title: "KQED Education",
    summary:
      "Bay Area public media education resources — local-to-state stories and classroom civic tools.",
    category: "Community",
    readTime: "Browse",
    publishedAt: "Ongoing",
    imageUrl: "🎙️",
    difficulty: "Easy",
    url: "https://www.kqed.org/education",
    tags: ["california", "media", "education"],
  },
  {
    id: 30,
    title: "Ballotpedia — California Overview",
    summary:
      "Neutral encyclopedia-style overview of California politics, offices, and measures — strong research starter.",
    category: "Policy",
    readTime: "Browse",
    publishedAt: "Reference",
    imageUrl: "📖",
    difficulty: "Advanced",
    url: "https://ballotpedia.org/California",
    tags: ["california", "elections", "research"],
  },
  {
    id: 31,
    title: "Volunteer.gov — Serve Your Community",
    summary:
      "Find federal volunteer opportunities — a concrete way youth can act on civic interest beyond elections.",
    category: "Community",
    readTime: "Browse",
    publishedAt: "Official",
    imageUrl: "🤝",
    difficulty: "Easy",
    url: "https://www.volunteer.gov/",
    tags: ["volunteer", "service", "action"],
  },
  {
    id: 32,
    title: "CommonLit — Free Reading Lessons",
    summary:
      "Free literacy library often used in schools — search civic themes for articles with discussion questions.",
    category: "Education",
    readTime: "Self-paced",
    publishedAt: "Library",
    imageUrl: "📘",
    difficulty: "Easy",
    url: "https://www.commonlit.org/",
    tags: ["reading", "lessons", "classroom"],
  },
  {
    id: 33,
    title: "California Voting Basics (USA.gov Voting)",
    summary:
      "Federal voting hub with links to state rules — start here, then jump to California’s own election site from the page.",
    category: "Voting",
    readTime: "4 min",
    publishedAt: "Official hub",
    imageUrl: "✏️",
    difficulty: "Easy",
    url: "https://www.usa.gov/voting",
    tags: ["state rules", "registration", "absentee"],
  },
  {
    id: 34,
    title: "CDSS — California Social Services",
    summary:
      "State department site covering programs that affect families — useful when studying policy vs programs.",
    category: "Policy",
    readTime: "Browse",
    publishedAt: "Official",
    imageUrl: "🧩",
    difficulty: "Medium",
    url: "https://www.cdss.ca.gov/",
    tags: ["california", "programs", "families"],
  },
];

export const NEWS_CATEGORIES = [
  "All",
  "Voting",
  "Constitution",
  "Local Government",
  "Civics",
  "Community",
  "Education",
  "Policy",
] as const;

export function searchNewsArticles(
  articles: NewsArticle[],
  query: string,
  category: string,
): NewsArticle[] {
  const q = query.trim().toLowerCase();
  return articles.filter((a) => {
    if (category !== "All" && a.category !== category) return false;
    if (!q) return true;
    const hay = [a.title, a.summary, a.category, a.difficulty, ...(a.tags || [])]
      .join(" ")
      .toLowerCase();
    return q.split(/\s+/).every((term) => hay.includes(term));
  });
}
