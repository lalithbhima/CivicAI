/** Spoken tour beats for the CIVICAI orb — short lines that sound natural aloud. */

export type OrbAnchor = "guide" | "stage" | "brief" | "work";

export interface OrbSpeechBeat {
  text: string;
  anchor: OrbAnchor;
}

const MODULE_LINES: Record<string, string[]> = {
  "resume-writing": [
    "I’m your resume coach. Watch the keyword scan — A-T-S tools look for the same words as the posting.",
    "Same experience, different formats. Rank for a real role you care about, then justify number one.",
    "When you build, mirror the posting honestly. Short, clear bullets beat fluff.",
  ],
  "time-management": [
    "I’m your time coach. Plan the day, live it, then compare planned versus actual.",
    "The gaps are the lesson — that’s where buffers belong.",
    "Be honest in your log. Realistic plans beat perfect ones you can’t keep.",
  ],
  "government-levels": [
    "I’m your levels guide. Local, state, or federal — who owns the action?",
    "Gray areas are worth debating. The goal is knowing who to contact.",
    "When you’re unsure, ask: who has the power to change this tomorrow?",
  ],
  "community-research": [
    "I’m your research radar. Balance official data with community voice.",
    "Rank sources for your topic — reliability and relevance both matter.",
    "Cite carefully. One strong source beats five shaky ones.",
  ],
  "legislative-literacy": [
    "I’m your jargon translator. Plain words first, then the formal term.",
    "Match each everyday phrase to the official language you’ll see in bills.",
    "Say the formal word once out loud — it sticks.",
  ],
  "professional-outreach": [
    "I’m your email editor. Subject, greeting, body, signature — each one counts.",
    "Three clean paragraphs beat one giant wall of text.",
    "Be specific about who you are and what you’re asking.",
  ],
  "civic-engagement": [
    "I’m mapping civic actions with you. Pick something you can try this month.",
    "Obligations and opportunities both matter — start where you have energy.",
    "Your reflection should name one next step you’ll actually take.",
  ],
  "voting-civic-power": [
    "I’m your voting coach. Local races shape daily life the most.",
    "Even before you can vote, you can research, volunteer, and speak up.",
    "Know what’s on the ballot near you — that’s real power.",
  ],
  "education-governance": [
    "I’m your school-system guide. Follow district, L-CAP, then classroom.",
    "School boards and budgets decide a lot of what you feel day to day.",
    "Ask how student voice shows up in the plan.",
  ],
  "policy-vs-program": [
    "Policy sets the rule. A program is how it’s delivered.",
    "Keep them straight — lasting change usually needs the policy layer.",
    "In your reflection, name one policy and one program that touch the same issue.",
  ],
  "policy-project": [
    "I’m your project navigator. Need, goal, plan, ask — keep each part sharp.",
    "A clear ask to a decision maker beats a vague wish list.",
    "Build allies and a sustainability note so the idea can live past one meeting.",
  ],
  "public-comment": [
    "I’m your public-comment coach. Name, issue, ask, thank — under two minutes.",
    "Practice out loud. Calm and clear wins more ears than anger alone.",
    "Write your draft, then cut anything that doesn’t serve the ask.",
  ],
  "interview-leaders": [
    "I’m your interview prep partner. Open curious, listen hard, follow up once.",
    "Ask open questions that invite stories, not yes-or-no traps.",
    "Panel day: prepare intros, timing, and one strong closing thank-you.",
  ],
  wellness: [
    "I’m checking in on you. Small resets count.",
    "Build a stress menu you’ll actually use — not a perfect plan you’ll ignore.",
    "Name one wellness move you can try this week.",
  ],
  "civic-seal": [
    "I’m tracking your Seal path. Hours, project, and reflection — stack them clearly.",
    "Document as you go so you’re not scrambling at the end.",
    "Your plan should show impact, not just activity.",
  ],
  "elevator-pitch": [
    "I’m your pitch timer. Who you are, what you care about, the ask.",
    "Practice out loud in under a minute. Cut filler.",
    "Leave them with one memorable next step.",
  ],
  "conflict-resolution": [
    "I’m your cool-down coach. Name the issue, not the person.",
    "Listen, propose a next step, and check for agreement.",
    "In the scenario, show how you’d de-escalate without giving up the goal.",
  ],
  "civic-academy-orientation": [
    "Welcome — I’m your Academy guide. Respect, focus, belonging.",
    "Show up like a professional youth leader: email, dress, and presence matter.",
    "Make a commitment you’ll keep — that’s the foundation.",
  ],
  "finding-your-issue": [
    "Let’s find your issue. Local, personal, and doable beats huge and vague.",
    "Brainstorm freely, then narrow to one you can act on.",
    "You’ll carry this issue into your policy work — choose with care.",
  ],
  "group-success": [
    "I’m your team facilitator. Clear roles prevent half the drama.",
    "Set norms early — how you’ll decide, how you’ll disagree, how you’ll finish.",
    "Write the conflict plan before you need it.",
  ],
  "school-money-taxes": [
    "I’m your money-map guide. Budgets show priorities — follow the dollars.",
    "Taxes and revenue fund the programs you feel at school.",
    "Ask where youth priorities show up in the money flow.",
  ],
  "sectors-public-private-nonprofit": [
    "I’m your sector navigator. Public, private, nonprofit — who funds, who delivers.",
    "Matching the right ally unlocks better outcomes.",
    "For your issue, name one ally in each sector if you can.",
  ],
  "presenting-decision-makers": [
    "I’m your presentation coach. Hook, goal, plan, ask — practice out loud.",
    "Evidence and a clear ask beat a long speech.",
    "Use peer review notes to tighten timing and clarity.",
  ],
  "how-bills-become-law": [
    "I’m walking the bill with you. Idea, committee, floor, governor.",
    "Track the stage — that’s how you know when to speak up.",
    "Try following one real bill and note where it is today.",
  ],
  "media-literacy": [
    "I’m your verify buddy. Pause before you share — who published this?",
    "Check evidence and a second source before you treat it as fact.",
    "Headline ranking: reward clarity and proof, not just emotion.",
  ],
  "student-rights-speech": [
    "I’m your rights coach. Rights plus responsibilities.",
    "Document calmly, ask clearly, and know when to get help.",
    "Walk the scenarios carefully — context changes the answer.",
  ],
  "local-budgets-city-finance": [
    "I’m your budget decoder. Revenue in, spending out.",
    "Ask what youth get — parks, transit, libraries, jobs.",
    "Craft one concrete budget ask you could bring to a meeting.",
  ],
  "courts-justice-basics": [
    "I’m your courts guide. Trial finds facts; appeals check the law.",
    "Know which court handles what — it changes your path.",
    "Reflect on one local justice issue and which court would hear it.",
  ],
};

const ACTIVITY_CLOSER: Record<string, string> = {
  quiz: "Take the quiz at your pace. I’ll stay nearby if you want another tip.",
  ranking: "Rank with intention, then tell yourself why number one earned the top.",
  matching: "Match plain language to formal terms — you’ve got this.",
  builder: "Fill each field with something real. Short and clear wins.",
  reflection: "Write what you noticed — one concrete example is enough.",
  "open-ended": "Answer in your own words. Lead with the main idea.",
  schedule: "Log planned and actual times honestly. The gap is the lesson.",
  info: "Skim the key idea, open details if you need them, then save and continue.",
};

export function getOrbSpeechBeats(
  moduleId: string,
  activityType: string,
  lessonTitle: string,
): OrbSpeechBeat[] {
  const lines = MODULE_LINES[moduleId] || [
    "I’m CIVICAI, your guide for this lesson.",
    "I’ll keep things short so you can focus on the work.",
    "Tap me anytime if you want another walkthrough.",
  ];

  const closer =
    ACTIVITY_CLOSER[activityType] ||
    "Work through the activity, then save when you’re ready.";

  return [
    { text: lines[0], anchor: "guide" },
    { text: lines[1] || lines[0], anchor: "stage" },
    { text: lines[2] || closer, anchor: "brief" },
    { text: closer, anchor: "work" },
  ];
}

/** All unique spoken lines (for static Edge TTS generation). */
export function collectAllOrbSpeechTexts(): string[] {
  const texts = new Set<string>([
    "I’m CIVICAI, your guide for this lesson.",
    "I’ll keep things short so you can focus on the work.",
    "Tap me anytime if you want another walkthrough.",
    "Work through the activity, then save when you’re ready.",
  ]);
  for (const lines of Object.values(MODULE_LINES)) {
    for (const line of lines) texts.add(line);
  }
  for (const line of Object.values(ACTIVITY_CLOSER)) texts.add(line);
  return [...texts];
}
