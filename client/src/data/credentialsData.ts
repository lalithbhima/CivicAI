/**
 * CIVICAI knowledge badges — 20 civic topics reviewed by AI.
 */

export interface CredentialBadgeDef {
  id: string;
  name: string;
  description: string;
  criteria: string[];
  /** Public path to medal artwork */
  image: string;
  /** Accent for locked/earned UI chrome */
  accent: string;
  topic: string;
}

export const CREDENTIAL_BADGES: CredentialBadgeDef[] = [
  {
    id: "public-comment",
    name: "Public Comment",
    topic: "Speaking at public meetings",
    description: "Prepared a clear public comment with a specific ask for a civic body.",
    criteria: [
      "Draft a 1–2 minute comment with a clear ask",
      "Cite at least one verified .gov or .edu source",
      "Name the meeting body and why it matters",
    ],
    image: "/badges/public-comment.svg",
    accent: "#2563eb",
  },
  {
    id: "policy-research",
    name: "Policy Research",
    topic: "Policy analysis",
    description: "Researched a policy issue with credible sources and a written summary.",
    criteria: [
      "Summarize the problem and who is affected",
      "Include verified civic sources",
      "Recommend one concrete next step",
    ],
    image: "/badges/policy-research.svg",
    accent: "#7c3aed",
  },
  {
    id: "lcap-literacy",
    name: "LCAP Literacy",
    topic: "California LCAP / school funding",
    description: "Showed understanding of Local Control and Accountability Plans.",
    criteria: [
      "Explain what an LCAP is in plain language",
      "Connect spending to student impact",
      "Propose one youth-friendly improvement",
    ],
    image: "/badges/lcap-literacy.svg",
    accent: "#0891b2",
  },
  {
    id: "community-mapping",
    name: "Community Mapping",
    topic: "Neighborhood assets & power mapping",
    description: "Mapped assets, needs, or decision-makers in your community.",
    criteria: [
      "Name a ZIP, city, or neighborhood",
      "List at least three local resources or officials",
      "Connect the map to a civic action idea",
    ],
    image: "/badges/community-mapping.svg",
    accent: "#059669",
  },
  {
    id: "youth-commission",
    name: "Youth Commission Prep",
    topic: "Youth advisory boards",
    description: "Prepared for a youth commission or advisory role.",
    criteria: [
      "Identify the body and application path",
      "Draft a short bio or statement of interest",
      "Note a deadline or next contact step",
    ],
    image: "/badges/youth-commission.svg",
    accent: "#d97706",
  },
  {
    id: "media-literacy",
    name: "Media Literacy",
    topic: "Evaluating civic claims & sources",
    description: "Evaluated news or civic claims for source quality and bias.",
    criteria: [
      "Check at least one claim with a source",
      "Rate confidence (gov/edu preferred)",
      "Explain why the source is strong or weak",
    ],
    image: "/badges/media-literacy.svg",
    accent: "#dc2626",
  },
  {
    id: "voting-rights",
    name: "Voting Rights",
    topic: "Voting access & elections",
    description: "Demonstrated knowledge of voting rights, registration, or election basics.",
    criteria: [
      "Explain who can vote and how registration works in your state",
      "Name one barrier youth or communities face",
      "Describe one accurate way to get involved before 18",
    ],
    image: "/badges/voting-rights.svg",
    accent: "#4f46e5",
  },
  {
    id: "first-amendment",
    name: "First Amendment",
    topic: "Speech, press, assembly, petition",
    description: "Applied First Amendment ideas to a real student or community situation.",
    criteria: [
      "Name the five freedoms accurately",
      "Apply them to a realistic school/community example",
      "Note a limit or responsibility that still applies",
    ],
    image: "/badges/first-amendment.svg",
    accent: "#be185d",
  },
  {
    id: "local-government",
    name: "Local Government",
    topic: "Cities, counties, school districts",
    description: "Mapped how local government decisions affect daily life.",
    criteria: [
      "Name your city/county/school district roles",
      "Explain one local service or ordinance",
      "Identify who to contact about a local issue",
    ],
    image: "/badges/local-government.svg",
    accent: "#0f766e",
  },
  {
    id: "civic-journalism",
    name: "Civic Journalism",
    topic: "Youth civic reporting",
    description: "Wrote a fair, sourced civic news or explain piece for teens.",
    criteria: [
      "Include who/what/when/where/why",
      "Use or cite credible sources",
      "Avoid invented quotes or results",
    ],
    image: "/badges/civic-journalism.svg",
    accent: "#ea580c",
  },
  {
    id: "advocacy-campaign",
    name: "Advocacy Campaign",
    topic: "Campaign planning",
    description: "Designed a youth advocacy campaign with goals and tactics.",
    criteria: [
      "State a SMART goal",
      "Name stakeholders and decision-makers",
      "List 2–3 concrete tactics and a call to action",
    ],
    image: "/badges/advocacy-campaign.svg",
    accent: "#9333ea",
  },
  {
    id: "budget-literacy",
    name: "Budget Literacy",
    topic: "Public budgets & spending",
    description: "Explained how a public budget choice affects people.",
    criteria: [
      "Identify a budget (school, city, or state)",
      "Explain one trade-off or priority",
      "Propose a fair question for decision-makers",
    ],
    image: "/badges/budget-literacy.svg",
    accent: "#ca8a04",
  },
  {
    id: "environmental-justice",
    name: "Environmental Justice",
    topic: "Environment & equity",
    description: "Connected an environmental issue to community equity and action.",
    criteria: [
      "Describe a local or regional environmental issue",
      "Explain who is most affected and why",
      "Propose one informed civic next step",
    ],
    image: "/badges/environmental-justice.svg",
    accent: "#16a34a",
  },
  {
    id: "housing-advocacy",
    name: "Housing Advocacy",
    topic: "Housing & homelessness policy",
    description: "Analyzed a housing issue with people, policy, and next steps.",
    criteria: [
      "Describe the housing challenge clearly",
      "Name at least one policy or program lever",
      "Suggest a respectful youth action",
    ],
    image: "/badges/housing-advocacy.svg",
    accent: "#c2410c",
  },
  {
    id: "digital-citizenship",
    name: "Digital Citizenship",
    topic: "Online civic participation & safety",
    description: "Showed responsible digital civic participation.",
    criteria: [
      "Describe a responsible online civic action",
      "Address misinformation or privacy risk",
      "Include a real example of good digital citizenship",
    ],
    image: "/badges/digital-citizenship.svg",
    accent: "#0284c7",
  },
  {
    id: "civil-rights",
    name: "Civil Rights",
    topic: "Civil rights history & today",
    description: "Connected civil rights history to a present-day civic issue.",
    criteria: [
      "Reference a civil rights concept or landmark accurately",
      "Link it to a current issue",
      "Suggest an informed, peaceful civic response",
    ],
    image: "/badges/civil-rights.svg",
    accent: "#b45309",
  },
  {
    id: "petition-organizing",
    name: "Petition Organizing",
    topic: "Petitions & signature campaigns",
    description: "Planned a petition or signature drive with a clear target.",
    criteria: [
      "State the ask and decision-maker",
      "Explain how signatures would be collected ethically",
      "Describe what happens after delivery",
    ],
    image: "/badges/petition-organizing.svg",
    accent: "#db2777",
  },
  {
    id: "school-board",
    name: "School Board Engagement",
    topic: "School board & student voice",
    description: "Engaged with school board process or student voice structures.",
    criteria: [
      "Explain what a school board decides",
      "Describe how a student can speak or contribute",
      "Share a specific issue and proposed ask",
    ],
    image: "/badges/school-board.svg",
    accent: "#4f46e5",
  },
  {
    id: "community-service",
    name: "Community Service",
    topic: "Service learning & mutual aid",
    description: "Documented meaningful community service tied to civic learning.",
    criteria: [
      "Describe what you did and for whom",
      "Connect service to a civic need",
      "Reflect on what you learned",
    ],
    image: "/badges/community-service.svg",
    accent: "#059669",
  },
  {
    id: "constitution-basics",
    name: "Constitution Basics",
    topic: "U.S. Constitution foundations",
    description: "Explained core constitutional ideas with accurate examples.",
    criteria: [
      "Explain separation of powers or checks and balances",
      "Connect a clause or amendment to daily life",
      "Avoid major factual errors",
    ],
    image: "/badges/constitution-basics.svg",
    accent: "#1d4ed8",
  },
];

export function getCredentialDef(id: string): CredentialBadgeDef | undefined {
  return CREDENTIAL_BADGES.find((b) => b.id === id);
}

export function buildBadgeReviewPrompt(badge: CredentialBadgeDef, evidence: string): string {
  return [
    `Badge: ${badge.name}`,
    `Topic: ${badge.topic}`,
    `Description: ${badge.description}`,
    "Criteria the student should meet:",
    ...badge.criteria.map((c, i) => `${i + 1}. ${c}`),
    "",
    "Student evidence / submission:",
    evidence.trim() || "(empty)",
    "",
    "If the student made a real attempt (more than a word or two), affirm their civic learning.",
    "Give brief encouraging feedback in plain language — no numeric grades or scores.",
  ].join("\n");
}
