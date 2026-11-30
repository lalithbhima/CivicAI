export interface CuratedGrant {
  id: string;
  title: string;
  agency: string;
  description: string;
  eligibility: string;
  amount: string;
  deadline: string;
  url: string;
  tags: string[];
  youthEligible: boolean;
  /** State codes where this grant is especially relevant, or "nationwide" */
  regions?: string[];
  /** Why a student / youth org would use this */
  whyItMatters: string;
  /** Concrete next step */
  howToApply: string;
}

export const curatedYouthGrants: CuratedGrant[] = [
  {
    id: "americorps-education",
    title: "AmeriCorps Education Award",
    agency: "AmeriCorps",
    description:
      "Serve your community for a term (often 10–12 months) and earn a Segal Education Award for college tuition or student loans.",
    eligibility: "U.S. citizens or lawful permanent residents, typically 17+",
    amount: "Up to ~$7,395 (Segal Education Award; amount updates yearly)",
    deadline: "Rolling — positions posted year-round",
    url: "https://www.americorps.gov/members-volunteers/segal-americorps-education-award",
    tags: ["civic engagement", "youth", "service", "education"],
    youthEligible: true,
    regions: ["nationwide"],
    whyItMatters: "Get paid service experience and money for school while doing community work.",
    howToApply: "Browse open AmeriCorps roles, apply to a program, then claim the education award after service.",
  },
  {
    id: "youth-gov-civic",
    title: "Youth.gov Funding Search",
    agency: "Youth.gov (federal portal)",
    description:
      "Federal grant opportunities filtered for youth civic engagement, education, mentoring, and community development.",
    eligibility: "Varies — nonprofits, schools, tribal nations, and youth-serving organizations",
    amount: "$5K – $2M depending on program",
    deadline: "Varies — check individual listings",
    url: "https://youth.gov/funding-search/grants-search",
    tags: ["civic engagement", "youth", "community"],
    youthEligible: true,
    regions: ["nationwide"],
    whyItMatters: "One place to discover federal money that funds youth-led or youth-serving projects.",
    howToApply: "Search by topic, open a listing, and apply through the linked Grants.gov opportunity.",
  },
  {
    id: "doj-community-policing",
    title: "Community Policing Development Program",
    agency: "U.S. Department of Justice / COPS Office",
    description:
      "Microgrants and awards for law enforcement–community partnerships, including youth engagement and safety initiatives.",
    eligibility: "Law enforcement agencies and community partners",
    amount: "Up to $75,000 (varies by solicitation)",
    deadline: "Check grants.gov for current cycle",
    url: "https://cops.usdoj.gov/grants",
    tags: ["community", "youth", "safety"],
    youthEligible: true,
    regions: ["nationwide"],
    whyItMatters: "If your project partners with police or community safety orgs, this is a common federal path.",
    howToApply: "Partner with an eligible agency; watch COPS Office solicitations on Grants.gov.",
  },
  {
    id: "nea-creative-youth",
    title: "NEA Creative Youth Development",
    agency: "National Endowment for the Arts",
    description:
      "Supports arts programs that help young people build civic and social skills through creative expression.",
    eligibility: "Nonprofit organizations, schools, local governments",
    amount: "$10,000 – $100,000",
    deadline: "Annual — check arts.gov",
    url: "https://www.arts.gov/grants",
    tags: ["arts", "youth", "civic engagement"],
    youthEligible: true,
    regions: ["nationwide"],
    whyItMatters: "Fund murals, performances, or media projects that teach civics through art.",
    howToApply: "Apply via an eligible org (school/nonprofit) on the NEA grants portal.",
  },
  {
    id: "hud-youth-homelessness",
    title: "HUD Youth Homelessness Demonstration",
    agency: "U.S. Department of Housing and Urban Development",
    description:
      "Funding for communities to prevent and end youth homelessness through coordinated local plans.",
    eligibility: "Continuums of Care, nonprofits, local governments",
    amount: "Varies by community",
    deadline: "Check hud.gov / Grants.gov cycles",
    url: "https://www.hud.gov/program_offices/comm_planning/grants",
    tags: ["housing", "youth", "community"],
    youthEligible: true,
    regions: ["nationwide"],
    whyItMatters: "Supports housing justice work — often via Continuum of Care partners, not solo student apps.",
    howToApply: "Connect with your local Continuum of Care or housing nonprofit listed in Connections.",
  },
  {
    id: "nsf-stem-youth",
    title: "NSF STEM Education Programs",
    agency: "National Science Foundation",
    description:
      "Grants for STEM education that engage underrepresented youth in science, engineering, and informal learning.",
    eligibility: "Universities, schools, nonprofits, informal education organizations",
    amount: "$50,000 – $3M",
    deadline: "Varies by program",
    url: "https://www.nsf.gov/funding/",
    tags: ["STEM", "education", "youth", "engineering"],
    youthEligible: true,
    regions: ["nationwide"],
    whyItMatters: "Back STEM clubs, maker spaces, or research outreach tied to community problems.",
    howToApply: "Work with a teacher or university partner; search NSF Education and Human Resources solicitations.",
  },
  {
    id: "ed-21st-century",
    title: "21st Century Community Learning Centers",
    agency: "U.S. Department of Education",
    description:
      "Supports after-school and summer programs for academic enrichment, youth development, and family literacy.",
    eligibility: "State education agencies distribute to local schools and community orgs",
    amount: "Varies by state",
    deadline: "State-level deadlines vary",
    url: "https://www.ed.gov/grants-and-programs",
    tags: ["education", "youth", "after-school"],
    youthEligible: true,
    regions: ["nationwide"],
    whyItMatters: "Funds the after-school programs where many youth civic projects actually run.",
    howToApply: "Ask your school or county office of education which local 21st CCLC sites are open.",
  },
  {
    id: "cncs-volunteer",
    title: "Volunteer Generation Fund",
    agency: "AmeriCorps / CNCS",
    description:
      "Supports volunteer recruitment and management for nonprofits, including youth volunteer programs.",
    eligibility: "Nonprofit organizations, state service commissions",
    amount: "Up to $200,000",
    deadline: "Check americorps.gov funding opportunities",
    url: "https://www.americorps.gov/funding-opportunities",
    tags: ["volunteer", "youth", "community", "service"],
    youthEligible: true,
    regions: ["nationwide"],
    whyItMatters: "Helps nonprofits build the volunteer systems your project may need.",
    howToApply: "Apply through an eligible nonprofit or state service commission.",
  },
  {
    id: "davis-peace",
    title: "Davis Projects for Peace",
    agency: "Davis United World College Scholars Program",
    description:
      "Summer grants for undergraduate students to design and lead grassroots peace and community projects worldwide.",
    eligibility: "Undergraduates at participating colleges (ask campus coordinator)",
    amount: "$10,000 per project",
    deadline: "Usually early spring — campus deadlines earlier",
    url: "https://www.davisprojectsforpeace.org/",
    tags: ["civic engagement", "youth", "community", "peace"],
    youthEligible: true,
    regions: ["nationwide"],
    whyItMatters: "Direct student-led project money if you’re in (or heading to) college.",
    howToApply: "Find your campus Davis Projects for Peace contact and submit a project proposal.",
  },
  {
    id: "points-of-light",
    title: "Points of Light / HandsOn Network",
    agency: "Points of Light",
    description:
      "Volunteer matching, youth service awards, and partner grants that support community service projects.",
    eligibility: "Individuals and volunteer organizations (programs vary)",
    amount: "Awards and micro-support vary by program",
    deadline: "Rolling / program-specific",
    url: "https://www.pointsoflight.org/",
    tags: ["volunteer", "youth", "service", "community"],
    youthEligible: true,
    regions: ["nationwide"],
    whyItMatters: "Find service partners and recognition that strengthen a civic project résumé.",
    howToApply: "Browse opportunities and awards; register as a volunteer or nominate a project.",
  },
  {
    id: "mlk-day-service",
    title: "MLK Day of Service Grants",
    agency: "AmeriCorps / Corporation for National & Community Service partners",
    description:
      "Small grants and resources for Martin Luther King Jr. Day of Service projects and year-round follow-up.",
    eligibility: "Nonprofits, schools, and community groups organizing service days",
    amount: "Typically small/local — often under $10K",
    deadline: "Fall applications for January service day (varies)",
    url: "https://www.nationalservice.gov/mlkday",
    tags: ["service", "civic engagement", "youth", "community"],
    youthEligible: true,
    regions: ["nationwide"],
    whyItMatters: "A concrete calendar moment to fund a one-day youth-led service project.",
    howToApply: "Watch AmeriCorps / local United Way MLK Day RFPs each fall.",
  },
  {
    id: "scholastic-art",
    title: "Scholastic Art & Writing Awards",
    agency: "Alliance for Young Artists & Writers",
    description:
      "National awards and scholarships for teens in writing and visual arts — including civic and advocacy themes.",
    eligibility: "Students in grades 7–12 (U.S. and territories)",
    amount: "Recognition + scholarships (Gold Key / national awards)",
    deadline: "Regional deadlines typically fall/winter",
    url: "https://www.artandwriting.org/",
    tags: ["arts", "education", "youth"],
    youthEligible: true,
    regions: ["nationwide"],
    whyItMatters: "Turn policy writing or civic art into scholarships and national recognition.",
    howToApply: "Submit through your regional Scholastic Awards affiliate before the deadline.",
  },
  {
    id: "coca-cola-scholars",
    title: "Coca-Cola Scholars Program",
    agency: "Coca-Cola Scholars Foundation",
    description:
      "Merit-based scholarships for high school seniors with strong leadership and community service.",
    eligibility: "U.S. high school seniors planning college; see current criteria",
    amount: "Up to $20,000",
    deadline: "Typically late October",
    url: "https://www.coca-colascholarsfoundation.org/",
    tags: ["education", "youth", "civic engagement"],
    youthEligible: true,
    regions: ["nationwide"],
    whyItMatters: "Rewards the leadership and service Civic Academy builds toward.",
    howToApply: "Apply online during the open window; highlight civic projects and hours.",
  },
  {
    id: "jack-kent-cooke",
    title: "Jack Kent Cooke Foundation Scholarships",
    agency: "Jack Kent Cooke Foundation",
    description:
      "Scholarships for high-achieving students with financial need — college and transfer pathways.",
    eligibility: "High school and college students meeting need/academic criteria",
    amount: "Substantial multi-year awards (see current programs)",
    deadline: "Varies by program",
    url: "https://www.jkcf.org/",
    tags: ["education", "youth"],
    youthEligible: true,
    regions: ["nationwide"],
    whyItMatters: "Major education funding if cost is the barrier to staying in school and civic work.",
    howToApply: "Review Young Scholars / College Scholarship timelines on jkcf.org.",
  },
  {
    id: "ca-youth-leadership",
    title: "California Youth Leadership & Civic Engagement",
    agency: "California Department of Education / local partners",
    description:
      "Programs supporting student voice, LCAP input, and youth-led civic projects in California schools and communities.",
    eligibility: "California students, schools, and youth-serving nonprofits",
    amount: "Varies — often $1K–$25K for student-led projects",
    deadline: "Check with your county office of education",
    url: "https://www.cde.ca.gov/re/lc/",
    tags: ["civic engagement", "youth", "education", "California"],
    youthEligible: true,
    regions: ["CA"],
    whyItMatters: "California-specific paths for LCAP / student board / youth leadership funding.",
    howToApply: "Ask your ASB advisor or county office of education about student voice grants.",
  },
  {
    id: "sac-community-action",
    title: "Sacramento Region Community Action Grants",
    agency: "Sacramento County / City of Sacramento",
    description:
      "Local funding for neighborhood improvement, youth programs, and community advocacy in greater Sacramento.",
    eligibility: "Sacramento-area nonprofits, schools, and community groups",
    amount: "$2,500 – $50,000",
    deadline: "Varies by agency — check city and county websites",
    url: "https://www.cityofsacramento.gov/",
    tags: ["community", "youth", "civic engagement", "Sacramento"],
    youthEligible: true,
    regions: ["CA"],
    whyItMatters: "Nearby dollars for projects rooted in Sacramento neighborhoods.",
    howToApply: "Partner with PRO Youth or a local nonprofit; watch city/county RFP pages.",
  },
  {
    id: "ca-volunteers",
    title: "California Volunteers / CaliforniansForAll Youth Jobs",
    agency: "Office of the Governor / California Volunteers",
    description:
      "State service and youth jobs programs that place young people in community climate, education, and civic roles.",
    eligibility: "California youth and young adults (ages vary by program)",
    amount: "Stipends / wages + education awards depending on program",
    deadline: "Rolling cohorts — check californiavolunteers.ca.gov",
    url: "https://www.californiavolunteers.ca.gov/",
    tags: ["service", "youth", "civic engagement", "California", "employment"],
    youthEligible: true,
    regions: ["CA"],
    whyItMatters: "Paid state service pathways tied to California climate and community priorities.",
    howToApply: "Browse open cohorts and apply through California Volunteers portals.",
  },
  {
    id: "local-community-foundation",
    title: "Community Foundation Youth Grants",
    agency: "Local community foundations (nationwide)",
    description:
      "Many cities have a community foundation with youth philanthropy boards or mini-grants for student projects.",
    eligibility: "Usually students or youth groups in that foundation’s service area",
    amount: "Often $250 – $5,000 for youth projects",
    deadline: "Varies — often spring and fall cycles",
    url: "https://www.cof.org/page/community-foundation-locator",
    tags: ["community", "youth", "civic engagement"],
    youthEligible: true,
    regions: ["nationwide"],
    whyItMatters: "Usually the fastest local money for a small civic or service project.",
    howToApply: "Use the Community Foundation Locator, then search “[your city] youth grants”.",
  },
];

export function sortGrantsForRegion(grants: CuratedGrant[], state?: string): CuratedGrant[] {
  if (!state) return grants;
  const stateUpper = state.toUpperCase();
  return [...grants].sort((a, b) => {
    const score = (g: CuratedGrant) => {
      if (!g.regions?.length) return 1;
      if (g.regions.includes(stateUpper)) return 3;
      if (g.regions.includes("nationwide")) return 2;
      return 0;
    };
    return score(b) - score(a);
  });
}

export function filterGrantsForRegion(grants: CuratedGrant[], state?: string, city?: string): CuratedGrant[] {
  if (!state) return grants;
  const sorted = sortGrantsForRegion(grants, state);
  const localCity = city?.toLowerCase() || "";
  if (localCity.includes("sacramento") || localCity.includes("folsom")) {
    return sorted;
  }
  return sorted;
}

export const fundingCategories = [
  "All",
  "Civic Engagement",
  "Education",
  "Housing",
  "STEM",
  "Arts",
  "Community",
  "Service",
] as const;
