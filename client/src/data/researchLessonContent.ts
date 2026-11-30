import type { CurriculumLesson } from "@/data/curriculumData";

export const RESEARCH_MODULE_OBJECTIVES = [
  "Rank information sources on criteria like reliability, trustworthiness, accuracy, and relevance — there is no single correct ranking.",
  "Balance formal research (unbiased data, official sites, academic papers) with informal research (resident blogs, city council testimony, local voices).",
  "Understand that official City of Rancho Cordova information gives an impartial perspective, while resident blogs and council meeting opinions reveal how stakeholders feel.",
  "Ultimate goal: combine formal and informal sources for a complete, fair picture of your community before taking civic action.",
];

export const RESEARCH_MODULE_DESCRIPTION =
  "Rank Rancho Cordova and community sources, debate trade-offs with your table, and use AI to build a formal + informal research strategy.";

export const RESEARCH_NO_WRONG_ANSWER = `THERE IS NO CORRECT RANKING — just like the resume activity.

Your order depends on your research goal. For unbiased facts and official policy, the City of Rancho Cordova website and formal research papers may rank highest. For understanding how residents actually feel and what life is like locally, digital blogs by Rancho Cordova residents and opinions at City Council meetings may rank highest.

Different researchers with different goals will rank differently — that is the lesson.`;

export const RESEARCH_FORMAL_VS_INFORMAL = `BALANCE FORMAL AND INFORMAL RESEARCH

FORMAL (impartial perspective):
• Official City of Rancho Cordova website — budgets, plans, meeting agendas, staff reports
• Peer-reviewed research and government data (.gov, .edu)
• Nonpartisan policy reports with methodology

Strength: More likely to be unbiased, verifiable, and stable.
Limit: May miss lived experience, emotion, and voices not represented in official records.

INFORMAL (stakeholder feelings & local reality):
• Digital blogs written by Rancho Cordova residents
• Opinions voiced by Rancho Cordova residents at City Council meetings (public comment)
• Neighborhood forums, social media, oral histories

Strength: Reveals how the community feels, what problems people name first, and whose voices are loudest or missing.
Limit: May be incomplete, emotional, or unverified — cross-check with formal sources.

You need BOTH for thorough community research.`;

export const RESEARCH_RANKING_CRITERIA = [
  "Reliability — Can you trust where this came from and whether it will stay available?",
  "Trustworthiness — Does the source have a track record of accuracy and transparency?",
  "Accuracy — Are claims supported by evidence, dates, and verifiable facts?",
  "Information relevance — Does this directly answer YOUR research question?",
  "Timeliness — Is the information current enough for your issue?",
  "Stakeholder representation — Whose voices are included or excluded?",
  "Bias risk — Who benefits if you believe this source without checking others?",
];

export const RANCHO_CORDOVA_CONTEXT = `RANCHO CORDOVA — YOUR COMMUNITY RESEARCH HOME BASE

This module uses Rancho Cordova as your working example (Pro Youth / Summer at City Hall). Apply the same formal + informal balance to any city — but practice here first with local tools below.`;

export interface RanchoResearchTool {
  label: string;
  url: string;
  description: string;
  type: "formal" | "informal" | "both";
}

export const RANCHO_RESEARCH_TOOLS: RanchoResearchTool[] = [
  {
    label: "City of Rancho Cordova — Official Website",
    url: "https://www.cityofranchocordova.org/",
    description: "Official policies, city services, news, and contact information.",
    type: "formal",
  },
  {
    label: "Rancho Cordova City Council — Meetings & Agendas",
    url: "https://www.cityofranchocordova.org/government/city-council",
    description: "Meeting dates, agendas, minutes, and how to watch or attend public comment.",
    type: "formal",
  },
  {
    label: "Rancho Cordova — City Council Meeting Videos",
    url: "https://www.cityofranchocordova.org/government/city-council/city-council-meetings",
    description: "Watch or review public comment and resident opinions at council meetings.",
    type: "informal",
  },
  {
    label: "Sacramento County — Open Data & Services",
    url: "https://data.saccounty.gov/",
    description: "County-level data that affects Rancho Cordova (health, services, demographics).",
    type: "formal",
  },
  {
    label: "Sacramento Bee — Rancho Cordova Coverage",
    url: "https://www.sacbee.com/",
    description: "Regional journalism — search for Rancho Cordova issues and verify against official records.",
    type: "both",
  },
  {
    label: "California State Leg. Info — Bills & Research",
    url: "https://leginfo.legislature.ca.gov/",
    description: "State laws and analysis that affect local issues (housing, education, environment).",
    type: "formal",
  },
  {
    label: "Rancho Cordova Chamber of Commerce",
    url: "https://www.ranchocordovachamber.com/",
    description: "Business and community perspective — useful for economic and development issues.",
    type: "both",
  },
  {
    label: "Local Resident Voices (blogs & forums)",
    url: "https://www.cityofranchocordova.org/government/city-council/city-council-meetings",
    description: "Start with council public comment; also search resident blogs, Nextdoor, and school/community forums for informal voices.",
    type: "informal",
  },
];

export const RANCHO_SAMPLE_SOURCES_INTRO = `SAMPLE SOURCES FOR RANKING (Rancho Cordova)

Rank these for a community issue YOU choose. Consider reliability, trustworthiness, accuracy, information relevance, timeliness, stakeholder representation, and bias risk.`;

export function buildResearchRankingAiMessage(
  topic: string,
  criteriaNotes: string,
  ranking: { label: string; description: string; rank: number }[],
  reflection: string
): string {
  const rankLines = ranking.map((r) => `${r.rank}. ${r.label}\n   ${r.description}`).join("\n");

  return `A high school student completed a Community Research source-ranking activity focused on Rancho Cordova.

Research topic they chose: ${topic || "(not specified)"}

Criteria they considered:
${criteriaNotes || "(general: reliability, trustworthiness, accuracy, relevance)"}

Their source ranking (1 = highest priority for THEIR goal):
${rankLines}

Their reasoning:
${reflection || "(none yet)"}

Give advanced, practical feedback:
1. Validate that there is NO single correct ranking — explain why another student might rank differently for a different goal
2. Which sources are strongest for FORMAL unbiased perspective vs INFORMAL stakeholder feelings for THIS topic in Rancho Cordova
3. Specific gaps: what source types are they missing? (e.g. school board, county health, peer-reviewed study)
4. A combined research plan: 3 formal steps + 3 informal steps with specific Rancho Cordova tools (city website, council meetings, resident voices)
5. One warning about bias or verification when using blogs vs official site
6. Encouragement about balancing both for policy projects

Youth-friendly, specific, plain text only.`;
}

export function buildResearchStrategyAiMessage(
  topic: string,
  formal: string,
  informal: string,
  balance: string
): string {
  return `A high school student is planning community research for Rancho Cordova (or their local city).

Topic: ${topic || "(not specified)"}

Formal research plan (unbiased data): ${formal || "(empty)"}

Informal research plan (resident voices): ${informal || "(empty)"}

How they will balance both: ${balance || "(empty)"}

Review and strengthen their strategy:
1. Are formal sources specific enough? Name exact Rancho Cordova / county / .gov resources
2. Are informal sources ethical and representative? Who might be missing?
3. How to cross-check blogs and council comment against official records
4. Week-by-week research plan (4 steps)
5. How this balance supports their ultimate goal: impartial facts + stakeholder feelings

Plain text, actionable, youth-friendly.`;
}

export function enrichResearchLesson(lesson: CurriculumLesson): CurriculumLesson {
  if (lesson.id === "source-ranking") {
    return {
      ...lesson,
      objective:
        "Rank Rancho Cordova and community sources on reliability, trustworthiness, accuracy, and relevance — no single correct answer.",
      content: [
        RESEARCH_FORMAL_VS_INFORMAL,
        RANCHO_CORDOVA_CONTEXT,
        RANCHO_SAMPLE_SOURCES_INTRO,
        RESEARCH_NO_WRONG_ANSWER,
        lesson.content,
      ].join("\n\n"),
      reflectionPrompts: Array.from(
        new Set([
          "When is a Rancho Cordova resident blog MORE valuable than the official city website?",
          "How would you combine formal and informal sources for your policy project?",
          "Which ranking criterion mattered most for YOUR research topic — and why?",
          "Whose voices might be missing from both official records and resident blogs?",
          ...(lesson.reflectionPrompts || []),
        ])
      ),
      aiTopic: "Rancho Cordova community research source ranking formal vs informal",
      hasThinkDeeper: true,
    };
  }

  if (lesson.id === "research-reflection") {
    return {
      ...lesson,
      objective:
        "Plan how to balance formal unbiased research with informal local voices for Rancho Cordova (or your community).",
      activityType: "builder",
      content: [
        RESEARCH_FORMAL_VS_INFORMAL,
        RANCHO_CORDOVA_CONTEXT,
        lesson.content,
      ].join("\n\n"),
      builderFields: [
        {
          id: "research-topic",
          label: "Community issue or policy project topic",
          placeholder: "e.g. park access in Rancho Cordova, youth programs, road safety near your school",
        },
        {
          id: "formal-sources",
          label: "Formal research — unbiased sources you will use",
          placeholder: "e.g. City of Rancho Cordova website budget docs, county data, peer-reviewed study on the issue",
        },
        {
          id: "informal-sources",
          label: "Informal research — local voices & opinions",
          placeholder: "e.g. resident blogs, City Council public comment, interviews with neighbors, school forums",
        },
        {
          id: "balance-plan",
          label: "How you will balance both for an impartial AND thorough picture",
          placeholder: "e.g. Start with official data for facts, then attend council meeting to hear feelings, cross-check blog claims",
        },
      ],
      reflectionPrompts: [
        "What could go wrong if you ONLY use formal sources?",
        "What could go wrong if you ONLY use informal sources?",
        ...(lesson.reflectionPrompts || []),
      ],
      aiTopic: "balancing formal and informal community research Rancho Cordova",
      hasThinkDeeper: true,
    };
  }

  return lesson;
}
