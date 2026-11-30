/** Short AI coach lines for curriculum — progressive guidance, not walls of text. */

export interface CurriculumGuideBeat {
  greeting: string;
  focus: string;
  tip: string;
}

const BY_ACTIVITY: Record<string, CurriculumGuideBeat> = {
  quiz: {
    greeting: "I’m with you on this quiz.",
    focus: "Pick your best answer — then we’ll check why it fits.",
    tip: "If two options feel close, trust the level of government that actually owns the action.",
  },
  ranking: {
    greeting: "Let’s rank with intention.",
    focus: "There’s no single perfect order — justify what fits YOUR goal.",
    tip: "Move items with the arrows, then tell me why #1 earned the top spot.",
  },
  matching: {
    greeting: "Decode the civic language with me.",
    focus: "Match plain words to official terms.",
    tip: "Say the fancy word out loud once — it sticks faster.",
  },
  builder: {
    greeting: "We’ll build this step by step.",
    focus: "Fill each field — short and real beats long and vague.",
    tip: "I’ll help refine after you save — start with your honest draft.",
  },
  reflection: {
    greeting: "Reflection time — I’m listening.",
    focus: "Write what you noticed, not what sounds impressive.",
    tip: "One concrete example from your week is enough.",
  },
  "open-ended": {
    greeting: "Your voice is the activity.",
    focus: "Answer in your own words — clarity over length.",
    tip: "Lead with the main idea, then add one supporting detail.",
  },
  schedule: {
    greeting: "Let’s plan like a real day.",
    focus: "Be honest about planned vs actual time.",
    tip: "The gap between plan and reality is the lesson.",
  },
  info: {
    greeting: "Quick briefing, then you move.",
    focus: "Skim the key idea — details are one tap away.",
    tip: "When it clicks, hit Save & Continue.",
  },
};

const BY_MODULE: Record<string, Partial<CurriculumGuideBeat>> = {
  "resume-writing": {
    greeting: "I’m your resume coach — and ATS scanner.",
    tip: "Watch the scan: keywords matter as much as design.",
  },
  "time-management": {
    greeting: "I’m your time coach.",
    tip: "Plan → live the day → compare. I’ll help spot the leaks.",
  },
  "government-levels": {
    greeting: "I’m your levels guide.",
    tip: "Local, state, or federal — knowing who acts tells you who to call.",
  },
  "community-research": {
    greeting: "I’m your research radar.",
    tip: "Balance official facts with community voice.",
  },
  "legislative-literacy": {
    greeting: "I’m your jargon translator.",
    tip: "Plain language first — then the formal term.",
  },
  "professional-outreach": {
    greeting: "I’m your email editor.",
    tip: "Subject, greeting, body, signature — each one counts.",
  },
  "policy-project": {
    greeting: "I’m your project navigator.",
    tip: "Need → Goal → Plan → Ask. Keep each part sharp.",
  },
  "media-literacy": {
    greeting: "I’m your verify buddy.",
    tip: "Pause before you share — who published this?",
  },
  "how-bills-become-law": {
    greeting: "I’m walking the bill with you.",
    tip: "Idea → committee → floor → governor. Track the stage.",
  },
  "school-money-taxes": {
    greeting: "I’m your money-map guide.",
    tip: "Budgets show priorities — follow the dollars.",
  },
  "local-budgets-city-finance": {
    greeting: "I’m your budget decoder.",
    tip: "Revenue in, spending out — ask what youth get.",
  },
  "courts-justice-basics": {
    greeting: "I’m your courts guide.",
    tip: "Trial finds facts; appeals check the law.",
  },
  "student-rights-speech": {
    greeting: "I’m your rights coach.",
    tip: "Rights + responsibilities — document calmly, ask clearly.",
  },
  "civic-academy-orientation": {
    greeting: "Welcome — I’m your Academy guide.",
    tip: "Show up ready: respect, focus, belonging.",
  },
  "finding-your-issue": {
    greeting: "Let’s find YOUR issue.",
    tip: "Local + personal + doable beats huge and vague.",
  },
  "group-success": {
    greeting: "I’m your team facilitator.",
    tip: "Clear roles prevent half the drama.",
  },
  "presenting-decision-makers": {
    greeting: "I’m your presentation coach.",
    tip: "Hook → goal → plan → ask. Practice out loud.",
  },
  wellness: {
    greeting: "I’m checking in on you.",
    tip: "Small resets count. Build a menu you’ll actually use.",
  },
  "voting-civic-power": {
    greeting: "I’m your voting coach.",
    tip: "Local races shape your daily life most.",
  },
  "civic-engagement": {
    greeting: "I’m mapping civic actions with you.",
    tip: "Pick one action you can actually try this month.",
  },
  "education-governance": {
    greeting: "I’m your school-system guide.",
    tip: "District → LCAP → classroom — follow the chain.",
  },
  "policy-vs-program": {
    greeting: "Policy vs program — I’ll keep them straight.",
    tip: "Policy sets the rule; a program is how it’s delivered.",
  },
  "public-comment": {
    greeting: "I’m your public-comment coach.",
    tip: "Name, issue, ask, thank — under two minutes.",
  },
  "interview-leaders": {
    greeting: "I’m your interview prep partner.",
    tip: "Open curious, listen hard, follow up once.",
  },
  "civic-seal": {
    greeting: "I’m tracking your Seal path.",
    tip: "Hours + project + reflection — stack them clearly.",
  },
  "elevator-pitch": {
    greeting: "I’m your pitch timer.",
    tip: "Who you are → what you care about → the ask.",
  },
  "conflict-resolution": {
    greeting: "I’m your cool-down coach.",
    tip: "Name the issue, not the person — then propose a next step.",
  },
  "sectors-public-private-nonprofit": {
    greeting: "I’m your sector navigator.",
    tip: "Who funds it vs who delivers it — that unlocks allies.",
  },
};

export function getCurriculumGuideBeat(
  moduleId: string,
  activityType: string,
): CurriculumGuideBeat {
  const base = BY_ACTIVITY[activityType] || BY_ACTIVITY.info;
  const mod = BY_MODULE[moduleId] || {};
  return {
    greeting: mod.greeting || base.greeting,
    focus: mod.focus || base.focus,
    tip: mod.tip || base.tip,
  };
}

/** First sentence / short briefing from long lesson content */
export function briefLessonContent(content: string, maxLen = 140): string {
  const cleaned = content.replace(/\n+/g, " ").replace(/\s+/g, " ").trim();
  if (cleaned.length <= maxLen) return cleaned;
  const cut = cleaned.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 80 ? lastSpace : maxLen)}…`;
}
