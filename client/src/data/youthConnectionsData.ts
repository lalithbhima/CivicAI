/**
 * Youth Connections — curated programs students can actually join.
 * Purpose: bridge Civic Academy ideas to real mentors, housing help,
 * civic service, and career pathways (local + nationwide).
 */

export type ConnectionCategory =
  | "housing"
  | "engineering"
  | "mentorship"
  | "civic"
  | "health"
  | "education"
  | "employment";

export interface YouthConnection {
  id: string;
  name: string;
  category: ConnectionCategory;
  description: string;
  organization: string;
  location: string;
  /** State code, or "US" for nationwide */
  state: string;
  lat?: number;
  lng?: number;
  website: string;
  phone?: string;
  email?: string;
  ageRange: string;
  openPositions?: string;
  howToConnect: string;
  /** Short “why this helps you” line */
  whyItMatters: string;
}

export const youthConnections: YouthConnection[] = [
  {
    id: "pro-youth",
    name: "PRO Youth and Families — Civic Academy",
    category: "civic",
    description:
      "Youth policy work, civics programs, wellness support, and community advocacy across the Sacramento region. Home of Civic Academy.",
    organization: "PRO Youth and Families",
    location: "Sacramento, CA",
    state: "CA",
    lat: 38.5816,
    lng: -121.4944,
    website: "https://www.proyouthandfamilies.org",
    ageRange: "14-24",
    howToConnect: "Apply for Civic Academy or other youth programs via their website contact form.",
    whyItMatters: "Turn what you learn in CIVICAI into real policy and community projects with local mentors.",
  },
  {
    id: "youth-build",
    name: "YouthBuild USA",
    category: "housing",
    description:
      "Learn construction skills while building affordable housing in your community. Earn education awards at many sites.",
    organization: "YouthBuild USA",
    location: "Nationwide — 250+ programs",
    state: "US",
    website: "https://www.youthbuild.org",
    ageRange: "16-24",
    openPositions: "Search by ZIP on their locations page",
    howToConnect: "Find your nearest YouthBuild at youthbuild.org/locations and apply.",
    whyItMatters: "Hands-on path into housing justice and skilled trades.",
  },
  {
    id: "habitat-youth",
    name: "Habitat for Humanity Youth Programs",
    category: "housing",
    description:
      "Youth volunteer builds, Collegiate Challenge, and local youth days repairing and building affordable homes.",
    organization: "Habitat for Humanity International",
    location: "Nationwide — local affiliates",
    state: "US",
    website: "https://www.habitat.org/volunteer/near-you",
    ageRange: "Varies by affiliate (often 14+)",
    howToConnect: "Find your local Habitat affiliate and ask about youth volunteer days.",
    whyItMatters: "Volunteer with a clear impact: safer, affordable homes for families.",
  },
  {
    id: "point-source-youth",
    name: "Point Source Youth",
    category: "housing",
    description:
      "National network focused on ending youth homelessness through host homes, rapid rehousing, and prevention.",
    organization: "Point Source Youth",
    location: "Nationwide — partner cities",
    state: "US",
    website: "https://www.pointsourceyouth.org",
    ageRange: "13-24",
    howToConnect: "Visit pointsourceyouth.org to find partner organizations in your city.",
    whyItMatters: "If you or a friend needs stable housing, this network points to real help.",
  },
  {
    id: "ace-mentor",
    name: "ACE Mentor Program",
    category: "engineering",
    description:
      "Free after-school mentoring with architecture, construction, and engineering professionals. Scholarships available.",
    organization: "ACE Mentor Program of America",
    location: "Nationwide — 70+ cities",
    state: "US",
    website: "https://www.acementor.org",
    ageRange: "High school",
    openPositions: "Enrollment opens each fall — check your local chapter",
    howToConnect: "Register at acementor.org/find-a-program.",
    whyItMatters: "Meet working professionals and explore STEM careers for free.",
  },
  {
    id: "society-women-engineers",
    name: "Society of Women Engineers — SWENext",
    category: "engineering",
    description:
      "Free K–12 program with mentors, engineering challenges, events, and scholarship pathways.",
    organization: "Society of Women Engineers",
    location: "Nationwide",
    state: "US",
    website: "https://swe.org/k-12-outreach/swenext/",
    ageRange: "K-12",
    howToConnect: "Create a free SWENext account at swe.org.",
    whyItMatters: "Build confidence in engineering with peers and mentors.",
  },
  {
    id: "boys-girls-club",
    name: "Boys & Girls Clubs of America",
    category: "mentorship",
    description:
      "After-school and summer programs with mentorship, career readiness, and leadership at 5,000+ clubs.",
    organization: "Boys & Girls Clubs of America",
    location: "Nationwide",
    state: "US",
    website: "https://www.bgca.org",
    ageRange: "6-18",
    howToConnect: "Find your local club at bgca.org/get-involved.",
    whyItMatters: "A safe place after school with mentors who know your community.",
  },
  {
    id: "big-brothers-big-sisters",
    name: "Big Brothers Big Sisters",
    category: "mentorship",
    description:
      "One-to-one mentoring that matches youth with screened adult mentors for friendship and guidance.",
    organization: "Big Brothers Big Sisters of America",
    location: "Nationwide — local agencies",
    state: "US",
    website: "https://www.bbbs.org",
    ageRange: "Typically 5-18",
    howToConnect: "Apply to be matched (or become a mentor) via bbbs.org.",
    whyItMatters: "A consistent mentor who shows up — proven to boost confidence and school outcomes.",
  },
  {
    id: "americorps",
    name: "AmeriCorps",
    category: "civic",
    description:
      "National service placements that address community needs. Many roles include an education award for college or loans.",
    organization: "AmeriCorps",
    location: "Nationwide",
    state: "US",
    website: "https://www.americorps.gov",
    ageRange: "17+",
    openPositions: "Thousands — search by location and interest",
    howToConnect: "Search and apply at my.americorps.gov.",
    whyItMatters: "Get paid service experience and help pay for education.",
  },
  {
    id: "youth-gov",
    name: "Youth.gov Resource Hub",
    category: "civic",
    description:
      "Federal hub for civic engagement, mentoring, employment, health, and education resources for young people.",
    organization: "U.S. Department of Health & Human Services",
    location: "Nationwide",
    state: "US",
    website: "https://youth.gov",
    ageRange: "All youth",
    howToConnect: "Browse topics and programs at youth.gov.",
    whyItMatters: "One trusted government starting point for youth opportunities.",
  },
  {
    id: "generation-citizen",
    name: "Generation Citizen",
    category: "civic",
    description:
      "Action civics — students research local issues, meet decision-makers, and take civic action in school programs.",
    organization: "Generation Citizen",
    location: "Multiple U.S. cities",
    state: "US",
    website: "https://generationcitizen.org",
    ageRange: "Middle & high school",
    howToConnect: "Ask a teacher about GC in your school or contact generationcitizen.org.",
    whyItMatters: "Practice real democracy: research → action → impact.",
  },
  {
    id: "jff-youth",
    name: "Jobs for the Future — Youth Pathways",
    category: "employment",
    description:
      "Career pathways connecting youth to work-based learning, apprenticeships, and postsecondary education.",
    organization: "Jobs for the Future",
    location: "Nationwide partnerships",
    state: "US",
    website: "https://www.jff.org",
    ageRange: "16-24",
    howToConnect: "Explore youth career pathways at jff.org.",
    whyItMatters: "Find apprenticeships and career routes beyond a single job listing.",
  },
  {
    id: "myfuture",
    name: "MyFuture.gov Career Explorer",
    category: "employment",
    description:
      "Federal tool to explore careers, education paths, and skills — useful before applying to jobs or training.",
    organization: "U.S. Department of Labor / partners",
    location: "Nationwide",
    state: "US",
    website: "https://www.myfuture.gov",
    ageRange: "Teens & young adults",
    howToConnect: "Create a free profile and explore careers at myfuture.gov.",
    whyItMatters: "Plan your next step with clear career and education info.",
  },
  {
    id: "samhsa-youth",
    name: "SAMHSA — Youth Mental Health Resources",
    category: "health",
    description:
      "Federal behavioral health resources, including the 988 Suicide & Crisis Lifeline and youth treatment locators.",
    organization: "Substance Abuse and Mental Health Services Administration",
    location: "Nationwide",
    state: "US",
    website: "https://www.samhsa.gov/find-help",
    phone: "988",
    ageRange: "All ages",
    howToConnect: "Call or text 988 for crisis support, or browse find-help tools on SAMHSA.",
    whyItMatters: "Know where to get free, confidential mental health help for you or a friend.",
  },
  {
    id: "planned-parenthood-teen",
    name: "Planned Parenthood — Teen Health Info",
    category: "health",
    description:
      "Age-appropriate sexual & reproductive health info and local clinic finder (availability varies by area).",
    organization: "Planned Parenthood Federation of America",
    location: "Nationwide — local health centers",
    state: "US",
    website: "https://www.plannedparenthood.org/learn/teens",
    ageRange: "Teens & young adults",
    howToConnect: "Use the clinic finder on plannedparenthood.org or call a local center.",
    whyItMatters: "Get accurate health info and find nearby clinics when you need care.",
  },
  {
    id: "cdc-youth-risk",
    name: "CDC Healthy Schools & Youth",
    category: "health",
    description:
      "Public health resources for schools and youth on wellness, safety, and healthy decision-making.",
    organization: "Centers for Disease Control and Prevention",
    location: "Nationwide",
    state: "US",
    website: "https://www.cdc.gov/healthy-schools",
    ageRange: "K-12 & young adults",
    howToConnect: "Browse CDC Healthy Schools topics and share with your school wellness team.",
    whyItMatters: "Evidence-based health info you can use in projects or school advocacy.",
  },
  {
    id: "khan-academy",
    name: "Khan Academy",
    category: "education",
    description:
      "Free courses in math, science, civics-related social studies, and college readiness — anytime, no cost.",
    organization: "Khan Academy",
    location: "Online — nationwide",
    state: "US",
    website: "https://www.khanacademy.org",
    ageRange: "All learners",
    howToConnect: "Create a free account and start a course at khanacademy.org.",
    whyItMatters: "Catch up or get ahead in school subjects that support civic and career goals.",
  },
  {
    id: "icivics",
    name: "iCivics",
    category: "education",
    description:
      "Games and lessons that teach how government works — created for students by educators (founded by Justice Sandra Day O’Connor).",
    organization: "iCivics",
    location: "Online — nationwide",
    state: "US",
    website: "https://www.icivics.org",
    ageRange: "Middle & high school",
    howToConnect: "Play free games or ask your teacher to use iCivics in class.",
    whyItMatters: "Learn civics by doing — perfect companion to CIVICAI modules.",
  },
  {
    id: "college-board",
    name: "BigFuture by College Board",
    category: "education",
    description:
      "College and career planning: explore schools, scholarships, and application steps.",
    organization: "College Board",
    location: "Online — nationwide",
    state: "US",
    website: "https://bigfuture.collegeboard.org",
    ageRange: "High school",
    howToConnect: "Build a free BigFuture plan and scholarship list.",
    whyItMatters: "Organize college goals and find money for school.",
  },
  {
    id: "ca-youth-power",
    name: "California Youth Power / local youth councils",
    category: "civic",
    description:
      "California youth often join city/county youth commissions and student voice boards that advise local government.",
    organization: "Local governments & partners",
    location: "California cities & counties",
    state: "CA",
    website: "https://www.counties.org",
    ageRange: "Typically 14-24",
    howToConnect: "Search “[your city] youth commission” or ask your school counselor about openings.",
    whyItMatters: "Advise real local leaders on issues that affect students.",
  },
];

export const connectionCategories = [
  { id: "all", label: "All" },
  { id: "civic", label: "Civic & Policy" },
  { id: "mentorship", label: "Mentorship" },
  { id: "housing", label: "Housing" },
  { id: "education", label: "Education" },
  { id: "employment", label: "Jobs & Careers" },
  { id: "engineering", label: "STEM" },
  { id: "health", label: "Health" },
] as const;

export function isNationwide(connection: YouthConnection): boolean {
  const s = connection.state.toUpperCase();
  return s === "US" || s === "USA" || s === "NATIONWIDE" || connection.location.toLowerCase().includes("nationwide");
}

/** Local & statewide first, then nationwide — never hide US programs when ZIP is set. */
export function filterConnections(
  list: YouthConnection[],
  opts: { search: string; category: string; state?: string; city?: string },
): YouthConnection[] {
  const q = opts.search.trim().toLowerCase();
  const filtered = list.filter((c) => {
    const matchesSearch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.organization.toLowerCase().includes(q) ||
      c.location.toLowerCase().includes(q) ||
      c.whyItMatters.toLowerCase().includes(q) ||
      c.category.includes(q);
    const matchesCategory = opts.category === "all" || c.category === opts.category;
    return matchesSearch && matchesCategory;
  });

  if (!opts.state) return filtered;

  const state = opts.state.toUpperCase();
  const city = (opts.city || "").toLowerCase();

  return [...filtered].sort((a, b) => {
    const score = (c: YouthConnection) => {
      if (c.state.toUpperCase() === state) return 3;
      if (city && c.location.toLowerCase().includes(city)) return 3;
      if (isNationwide(c)) return 1;
      return 0;
    };
    return score(b) - score(a);
  });
}

export function getGoogleMapsUrl(connection: YouthConnection): string {
  if (connection.lat && connection.lng) {
    return `https://www.google.com/maps/search/?api=1&query=${connection.lat},${connection.lng}`;
  }
  if (isNationwide(connection)) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(connection.name + " near me")}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${connection.location} ${connection.state}`)}`;
}

