/**
 * Scholarship / fellowship / youth civic opportunity matcher.
 * Opportunities are real programs with typical eligibility patterns;
 * deadlines and amounts change yearly — always verify on the official URL.
 */

export type OpportunityType =
  | "scholarship"
  | "fellowship"
  | "youth-commission"
  | "internship";

export interface ScholarshipOpportunity {
  id: string;
  title: string;
  org: string;
  url: string;
  amount: string;
  deadline: string;
  minAge?: number;
  maxAge?: number;
  grades?: string[];
  interests: string[];
  locations: string[];
  type: OpportunityType;
}

export interface MatchInput {
  age?: number;
  grade?: string;
  interests?: string[];
  state?: string;
}

export interface MatchedOpportunity extends ScholarshipOpportunity {
  score: number;
  reasons: string[];
}

export const scholarshipOpportunities: ScholarshipOpportunity[] = [
  {
    id: "coca-cola-scholars",
    title: "Coca-Cola Scholars Program",
    org: "Coca-Cola Scholars Foundation",
    url: "https://www.coca-colascholarsfoundation.org",
    amount: "Up to $20,000",
    deadline: "Typically October (high school seniors)",
    minAge: 16,
    maxAge: 19,
    grades: ["12"],
    interests: ["leadership", "service", "community", "civic engagement"],
    locations: ["nationwide"],
    type: "scholarship",
  },
  {
    id: "gates-scholarship",
    title: "The Gates Scholarship",
    org: "The Gates Scholarship",
    url: "https://www.thegatesscholarship.org",
    amount: "Full cost of attendance (last-dollar)",
    deadline: "Typically September (high school seniors)",
    minAge: 16,
    maxAge: 19,
    grades: ["12"],
    interests: ["college", "leadership", "STEM", "education"],
    locations: ["nationwide"],
    type: "scholarship",
  },
  {
    id: "horatio-alger",
    title: "Horatio Alger National Scholarship",
    org: "Horatio Alger Association",
    url: "https://scholars.horatioalger.org",
    amount: "$25,000 (national; state awards also available)",
    deadline: "Typically October–March windows",
    minAge: 16,
    maxAge: 19,
    grades: ["12"],
    interests: ["perseverance", "service", "college", "leadership"],
    locations: ["nationwide", "CA"],
    type: "scholarship",
  },
  {
    id: "congressional-award",
    title: "The Congressional Award",
    org: "U.S. Congress",
    url: "https://www.congressionalaward.org",
    amount: "Medal recognition (Bronze–Gold); no tuition award",
    deadline: "Rolling — register and complete goals",
    minAge: 14,
    maxAge: 23,
    grades: ["9", "10", "11", "12", "college"],
    interests: ["service", "personal development", "physical fitness", "exploration"],
    locations: ["nationwide"],
    type: "fellowship",
  },
  {
    id: "jack-kent-cooke",
    title: "Jack Kent Cooke Foundation College Scholarship",
    org: "Jack Kent Cooke Foundation",
    url: "https://www.jkcf.org",
    amount: "Up to $55,000 per year",
    deadline: "Typically November (high school seniors)",
    minAge: 16,
    maxAge: 19,
    grades: ["12"],
    interests: ["academics", "leadership", "arts", "STEM"],
    locations: ["nationwide"],
    type: "scholarship",
  },
  {
    id: "equitable-excellence",
    title: "Equitable Excellence Scholarship",
    org: "Equitable Foundation",
    url: "https://www.equitable.com/foundation",
    amount: "$2,500 – $5,000 (program amounts vary by year)",
    deadline: "Typically December–January",
    minAge: 16,
    maxAge: 19,
    grades: ["12"],
    interests: ["leadership", "community", "financial literacy"],
    locations: ["nationwide"],
    type: "scholarship",
  },
  {
    id: "point-foundation",
    title: "Point Foundation Scholarships",
    org: "Point Foundation",
    url: "https://pointfoundation.org",
    amount: "Varies — tuition + mentoring support",
    deadline: "Typically January",
    minAge: 17,
    maxAge: 26,
    grades: ["12", "college"],
    interests: ["LGBTQ+", "leadership", "advocacy", "civic engagement"],
    locations: ["nationwide"],
    type: "scholarship",
  },
  {
    id: "apiascholars",
    title: "APIASF / Asian & Pacific Islander American Scholarship Fund partners",
    org: "Asian & Pacific Islander American Scholarship Fund (and partners)",
    url: "https://apiascholars.org",
    amount: "Varies by partner award",
    deadline: "Typically January",
    minAge: 16,
    maxAge: 24,
    grades: ["12", "college"],
    interests: ["AAPI", "leadership", "community", "education"],
    locations: ["nationwide", "CA"],
    type: "scholarship",
  },
  {
    id: "sac-youth-commission",
    title: "Sacramento Youth Commission",
    org: "City of Sacramento",
    url: "https://www.cityofsacramento.gov",
    amount: "Civic appointment (stipend policies vary)",
    deadline: "Check city clerk / mayor youth pages (often spring–summer)",
    minAge: 14,
    maxAge: 22,
    grades: ["9", "10", "11", "12", "college"],
    interests: ["civic engagement", "policy", "youth voice", "local government"],
    locations: ["CA"],
    type: "youth-commission",
  },
  {
    id: "la-youth-council",
    title: "Los Angeles City / County youth advisory patterns",
    org: "City & County of Los Angeles (various youth councils)",
    url: "https://youth.gov",
    amount: "Civic appointment",
    deadline: "Varies by board — search “Los Angeles youth commission”",
    minAge: 14,
    maxAge: 24,
    grades: ["9", "10", "11", "12", "college"],
    interests: ["civic engagement", "policy", "equity", "youth voice"],
    locations: ["CA"],
    type: "youth-commission",
  },
  {
    id: "ca-state-intern",
    title: "California State Assembly / Senate Fellowships & Internships",
    org: "California State Legislature / Capitol Fellows partners",
    url: "https://www.csus.edu/center/center-california-studies/capitol-fellows/",
    amount: "Stipend for fellows; unpaid/credit internships common for students",
    deadline: "Fellowships typically fall; internships rolling by office",
    minAge: 18,
    maxAge: 30,
    grades: ["college"],
    interests: ["policy", "government", "legislation", "civic engagement"],
    locations: ["CA"],
    type: "internship",
  },
  {
    id: "congressional-page-intern",
    title: "U.S. House / Senate internship programs (district & DC)",
    org: "U.S. Congress — member offices",
    url: "https://www.house.gov",
    amount: "Often unpaid or modest stipend; school credit possible",
    deadline: "Rolling by Member office (apply 2–4 months ahead)",
    minAge: 16,
    maxAge: 25,
    grades: ["11", "12", "college"],
    interests: ["government", "policy", "constituent service", "civic engagement"],
    locations: ["nationwide", "CA"],
    type: "internship",
  },
  {
    id: "boys-girls-club-youth",
    title: "Boys & Girls Clubs — Youth of the Year / local scholarships",
    org: "Boys & Girls Clubs of America",
    url: "https://www.bgca.org",
    amount: "Local and national awards vary",
    deadline: "Local cycles — ask your club director",
    minAge: 14,
    maxAge: 18,
    grades: ["9", "10", "11", "12"],
    interests: ["leadership", "service", "community", "mentorship"],
    locations: ["nationwide", "CA"],
    type: "scholarship",
  },
  {
    id: "pro-youth-civic",
    title: "PRO Youth and Families — Civic Academy pathways",
    org: "PRO Youth and Families",
    url: "https://www.proyouthandfamilies.org",
    amount: "Program placement / mentoring (not a tuition scholarship)",
    deadline: "Rolling program cycles",
    minAge: 14,
    maxAge: 24,
    grades: ["9", "10", "11", "12", "college"],
    interests: ["civic engagement", "policy", "wellness", "youth voice", "community"],
    locations: ["CA"],
    type: "fellowship",
  },
];

function normalizeInterest(s: string): string {
  return s.toLowerCase().trim();
}

function gradeMatches(opp: ScholarshipOpportunity, grade?: string): boolean {
  if (!grade || !opp.grades?.length) return true;
  const g = grade.replace(/[^0-9a-z]/gi, "").toLowerCase();
  return opp.grades.some((og) => og.toLowerCase() === g || (g.includes("12") && og === "12"));
}

/**
 * Score opportunities for a student profile. Higher = better fit.
 */
export function matchOpportunities(input: MatchInput): MatchedOpportunity[] {
  const interests = (input.interests || []).map(normalizeInterest);
  const state = (input.state || "").toUpperCase().trim();

  return scholarshipOpportunities
    .map((opp) => {
      let score = 0;
      const reasons: string[] = [];

      if (input.age != null) {
        if (opp.minAge != null && input.age < opp.minAge) {
          return { ...opp, score: -1, reasons: ["Below minimum age"] };
        }
        if (opp.maxAge != null && input.age > opp.maxAge) {
          return { ...opp, score: -1, reasons: ["Above maximum age"] };
        }
        if (opp.minAge != null || opp.maxAge != null) {
          score += 15;
          reasons.push("Age eligible");
        }
      }

      if (input.grade && opp.grades?.length) {
        if (gradeMatches(opp, input.grade)) {
          score += 20;
          reasons.push(`Grade ${input.grade} matches`);
        } else {
          score -= 25;
          reasons.push("Grade mismatch");
        }
      }

      if (state) {
        const locs = opp.locations.map((l) => l.toUpperCase());
        if (locs.includes(state)) {
          score += 25;
          reasons.push(`Available in ${state}`);
        } else if (locs.includes("NATIONWIDE")) {
          score += 12;
          reasons.push("Nationwide opportunity");
        } else {
          score -= 10;
          reasons.push("Outside your state focus");
        }
      } else if (opp.locations.includes("nationwide")) {
        score += 8;
      }

      if (interests.length) {
        const overlap = opp.interests.filter((i) =>
          interests.some((ui) => i.includes(ui) || ui.includes(i.toLowerCase())),
        );
        score += overlap.length * 18;
        if (overlap.length) reasons.push(`Interests: ${overlap.slice(0, 3).join(", ")}`);
      } else {
        score += 5;
      }

      // Prefer scholarships slightly when no type preference
      if (opp.type === "scholarship") score += 3;
      if (opp.type === "youth-commission" && interests.some((i) => i.includes("civic") || i.includes("policy"))) {
        score += 8;
      }

      return { ...opp, score, reasons };
    })
    .filter((m) => m.score >= 0)
    .sort((a, b) => b.score - a.score);
}

export function getOpportunity(id: string): ScholarshipOpportunity | undefined {
  return scholarshipOpportunities.find((o) => o.id === id);
}
