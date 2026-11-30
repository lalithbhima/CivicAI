import { AI_TOOL_PROMPTS } from "./aiPrompts";
import { formatVerifiedSourcesForPrompt } from "./verifiedCivicSources";
import { getCuratedLinksForPrompt, UNIVERSAL_CIVIC_LINKS } from "./qrCuratedLinks";

function extractTopic(message: string): string {
  const topicMatch = message.match(/Topic:\s*(.+)/i);
  if (topicMatch) return topicMatch[1].split("\n")[0].trim();
  const explainMatch = message.match(/Explain this concept[^:]*:\s*\n\n([\s\S]{10,200}?)(?:\n\n|$)/i);
  if (explainMatch) return explainMatch[1].trim().slice(0, 120);
  const firstLine = message.split("\n").find((l) => l.trim().length > 8);
  return (firstLine || message).trim().slice(0, 160);
}

function extractStudentWork(message: string): string {
  const match = message.match(/Student(?:'s)? work[^:]*:\s*\n([\s\S]*?)(?:\n\nGive the full|$)/i);
  return match?.[1]?.trim() || "";
}

function thinkDeeperFallback(message: string): string {
  const topic = extractTopic(message);
  const work = extractStudentWork(message);
  const hasWork = work.length > 20 && !work.includes("(not submitted");

  return [
    "WHAT THIS SLIDE TEACHES",
    `This lesson focuses on ${topic}. The core civic skill is connecting classroom ideas to real government, community action, and your own role as a citizen.`,
    "",
    "YOUR WORK — WHAT YOU GOT RIGHT",
    hasWork
      ? `You engaged with the material and submitted thoughtful responses. Strong answers name specific examples, connect to local/state/federal levels when relevant, and explain your reasoning — not just what you picked.`
      : `You opened Think Deeper before finishing — that is fine. A strong response would use specific examples, explain your reasoning, and name who you would contact in real life.`,
    hasWork ? `From your work: ${work.slice(0, 400)}${work.length > 400 ? "…" : ""}` : "",
    "",
    "WHAT TO FIX OR RETHINK",
    hasWork
      ? "Look for places you named the wrong government level, skipped the 'why,' or did not connect the lesson to a real issue in your community. Gray-area questions are meant to be debated — note where your table disagreed and why."
      : "Complete the activity first, then re-run Think Deeper for question-by-question feedback on quiz and matching answers.",
    "",
    "DEEPER CONNECTIONS",
    "Every civic topic ties to power: who decides, who benefits, and who can change the outcome. Practice asking: Which level of government is PRIMARY? Who would I email, call, or show up to a meeting for?",
    "",
    "NEXT STEPS",
    "1. Pick one real issue in your school or neighborhood and name the exact official or office you would contact.",
    "2. Re-read the lesson slide and add one example from your own life.",
    "3. Discuss one gray-area question with a classmate and compare your reasoning.",
  ]
    .filter(Boolean)
    .join("\n");
}

function simplifyFallback(message: string): string {
  const topic = extractTopic(message);
  return [
    `Here is ${topic} in plain language:`,
    "",
    `Think of it like a team sport. ${topic} is one rule in how your community, state, and country work together. Some players (local government) handle daily stuff near you. Others (state) set bigger rules for everyone in the state. The federal level handles things that cross state lines or affect the whole country.`,
    "",
    "Why it matters: when you know who is in charge, you know who to talk to when something needs to change — a pothole, a school policy, or a new law.",
    "",
    "Try this: name one example of this idea from your own week at school or in your neighborhood.",
  ].join("\n");
}

function quizFallback(message: string): string {
  const topic = extractTopic(message);
  return [
    `Quiz: ${topic}`,
    "",
    "Question 1",
    `What is the most accurate statement about ${topic}?`,
    "A) Only the federal government is involved",
    "B) Only local government is involved",
    "C) Multiple levels may be involved — identify who is PRIMARY",
    "D) Students cannot influence this",
    "Correct: C — Discuss at your table which level leads and which supports.",
    "",
    "Question 2",
    "Who would a resident contact FIRST to act on a related community issue?",
    "A) The President",
    "B) The office with primary responsibility for that issue (often local or state)",
    "C) Any random agency",
    "D) No one — citizens cannot participate",
    "Correct: B — Name the specific office (city council, school board, state legislator, etc.).",
    "",
    "Question 3 (discussion)",
    "Why might two reasonable people pick different government levels for the same action?",
    "A) They are both wrong",
    "B) Many actions involve overlapping roles — the debate clarifies who leads",
    "C) Government levels do not matter",
    "D) Only experts can participate",
    "Correct: B — Gray areas are learning opportunities.",
  ].join("\n");
}

function voiceFallback(message: string): string {
  const topic = extractTopic(message);
  return `Great question about ${topic}. In a democracy, your voice matters at every level — local, state, and federal. Start by identifying who has primary power over the issue, then contact that office with a clear ask. You can also show up to public meetings, join student groups, and bring friends. Civic change often starts with one person asking the right question to the right official.`;
}

function policyFallback(message: string): string {
  const topic = extractTopic(message);
  return [
    `Policy framework for: ${topic}`,
    "",
    "NEED: What problem are you solving? Who is affected? Use one specific example.",
    "",
    "GOAL (SMART): One measurable outcome with a deadline — e.g. 'By [date], [stakeholder] will [action] so that [result].'",
    "",
    "PLAN: List 3 steps — research, build allies, present at a meeting or to an official.",
    "",
    "CALL TO ACTION: Name the exact person or body (school board, city council, state legislator) and what you want them to vote on or fund.",
    "",
    "Tip: Start local when the issue is local. Bring data plus community voices.",
  ].join("\n");
}

function journalFallback(message: string): string {
  return [
    "Strengths in your reflection:",
    "You took time to connect civic ideas to your own experience — that is the heart of civic learning.",
    "",
    "Deeper question:",
    "If you had five minutes with a decision-maker, what is the one sentence you would say to make them care?",
    "",
    "Next action:",
    "Write one email draft to a real official about this issue — include your ask and one piece of evidence (a story, a stat, or a photo).",
  ].join("\n");
}

function resumeFallback(message: string): string {
  return [
    "Resume & outreach tips:",
    "Match keywords from the job or program posting — many employers and colleges use automated screening.",
    "",
    "Same experiences can look different in chronological, functional, or skills-based formats. Research the organization before choosing.",
    "",
    "Lead with action verbs and outcomes (coordinated, led, improved). There is no single perfect format — adapt for each opportunity.",
    "",
    "Next step: paste the posting and highlight 5 keywords to weave into your resume and subject line.",
  ].join("\n");
}

function chatFallback(message: string): string {
  const topic = extractTopic(message);
  return [
    `On ${topic}:`,
    "",
    "In U.S. civics, problems are solved at different levels. Local government handles daily community services. State government sets statewide rules and funding. The federal government handles national law, defense, and interstate issues.",
    "",
    "To take action: (1) define the problem clearly, (2) identify who has primary authority, (3) contact that office with a specific ask, (4) bring allies and evidence.",
    "",
    "Want more detail? Try Think Deeper on a curriculum lesson or ask about a specific issue in your community.",
  ].join("\n");
}

function scenarioFallback(message: string): string {
  const topic = extractTopic(message);
  return [
    `Civic scenario: ${topic}`,
    "",
    "SITUATION: A high school club notices a policy or community issue connected to this topic. Students must decide how to respond before the next public meeting.",
    "",
    "STAKEHOLDERS: Students, families, school administration, local officials, community organizations.",
    "",
    "DECISION POINTS: What evidence do you need? Who do you invite to the table? What is your first public step — comment, petition, or meeting with an official?",
    "",
    "DISCUSSION QUESTIONS:",
    "1. Which government level has the most power here?",
    "2. What could go wrong if you contact the wrong office first?",
    "3. How would you measure success in 30 days?",
  ].join("\n");
}

function summarizeFallback(message: string): string {
  const topic = extractTopic(message);
  return [
    `Summary: ${topic}`,
    "",
    "Key ideas: This topic connects to how decisions get made in a democracy — who has authority, who is affected, and how citizens participate.",
    "",
    "Stakeholders: Students, families, elected officials, and community organizations all play a role.",
    "",
    "Action steps: Stay informed from trusted sources, identify the right government level, and make a specific ask to the right office.",
  ].join("\n");
}

function qrResourceFallback(prompt: string): string {
  const links = getCuratedLinksForPrompt(prompt);
  const picked = (links.length >= 6 ? links : [...links, ...UNIVERSAL_CIVIC_LINKS]).slice(0, 8);
  const linkBlock = picked.map((l) => `- ${l.label}: ${l.url}`).join("\n");

  return [
    `TITLE: ${prompt.slice(0, 58)}${prompt.length > 58 ? "…" : ""}`,
    `SUMMARY: A youth-friendly brief on ${prompt.slice(0, 70)} — learn it, then take one action.`,
    "CONTENT:",
    "WHAT IT IS",
    `${prompt} is a civic topic that shapes how communities, schools, and governments make decisions. Think of it like the rulebook and playbook for public life — once you know the rules, you can join the game.`,
    "",
    "WHY IT MATTERS FOR YOUTH",
    "School funding, safety, parks, jobs, and rights all connect to topics like this. When you understand the basics, you can speak up with facts instead of rumors — and help classmates do the same.",
    "",
    "WHO MAKES THE DECISIONS",
    "Depending on the issue, decisions may sit with a school board, city council, state legislature, Congress, the courts, or a government agency. Name the right level first, then the right office.",
    "",
    "HOW IT WORKS",
    "1. Learn the facts from a trusted .gov or .edu source.",
    "2. Identify who has power over the decision.",
    "3. Make a clear ask (what you want changed and why).",
    "4. Follow up — public meetings, emails, comments, and votes all count.",
    "",
    "REAL-WORLD EXAMPLE",
    "A student who wants safer streets near campus might start with city transportation staff and city council, not Congress — because local roads are usually a local decision.",
    "",
    "WHAT YOU CAN DO THIS WEEK",
    "1. Read one official link below that matches this topic.",
    "2. Write one sentence: what you want changed and why it matters to youth.",
    "3. Find one decision-maker (school board, mayor, state rep, or member of Congress) to contact.",
    "",
    "KEY TERMS",
    "Policy — a rule or plan government uses to solve a problem.",
    "Stakeholder — someone affected by or involved in a decision.",
    "Public comment — speaking or writing to officials during an open process.",
    "",
    "LINKS:",
    linkBlock,
    "",
    "THINK: How does this topic show up in your school or neighborhood — and who would you contact first?",
  ].join("\n");
}

/** Always returns useful content — never throws. Used when live AI providers are unavailable. */
export function generateAiFallback(tool: string, message: string, promptOverride?: string): string {
  switch (tool) {
    case "think-deeper":
      return thinkDeeperFallback(message);
    case "simplify":
      return simplifyFallback(message);
    case "quiz":
      return quizFallback(message);
    case "voice":
      return voiceFallback(message);
    case "policy":
      return policyFallback(message);
    case "journal":
      return journalFallback(message);
    case "resume":
      return resumeFallback(message);
    case "scenario":
      return scenarioFallback(message);
    case "judging":
      return [
        "DISPUTE",
        "This is an offline educational fallback ruling while the live AI judge is unavailable.",
        "",
        "SIDE A / SIDE B",
        "Re-read both arguments and compare them to the Constitution excerpts and landmark summaries in your document pack on screen.",
        "",
        "CITED DOCUMENTS",
        "Use the retrieved pack listed in Judging Simulation (for example First Amendment, Fourteenth Amendment, Tinker, or T.L.O. when relevant).",
        "",
        "RULING",
        "Provisional: the stronger educational argument is the one that cites a specific document from the pack and explains how it applies to the facts — not the louder claim.",
        "",
        "REASONING",
        "Without the live model, CIVICAI cannot invent case law. Stick to the pack. If the pack does not cover the issue, say the simulation needs more documents.",
        "",
        "LEARNING TAKEAWAYS",
        "1. Judges (and mock judges) should ground decisions in text, not vibes.",
        "2. Both sides can have strong points — look for which claim the documents actually support.",
        "",
        "DISCUSSION QUESTION",
        "Which sentence in the document pack most clearly helps decide this case, and why?",
      ].join("\n");
    case "summarize":
      return summarizeFallback(message);
    case "qr-resource":
      return qrResourceFallback(promptOverride || message);
    case "news": {
      const topic = message.replace(/^Write a full youth civic news article about:\s*/i, "").trim() || "civic engagement";
      return [
        "HEADLINE",
        `Youth Civic Brief: ${topic}`,
        "",
        "LEDE",
        `Here is a student-friendly explainer on ${topic} — useful for class discussion and Pro Youth projects.`,
        "",
        "ARTICLE",
        `${topic} connects to how communities make decisions. In the United States, power is shared across local, state, and federal levels, so the same issue can involve a city council, a state agency, and Congress.`,
        "",
        "Young people can start by learning the basics, naming who decides, and checking official .gov sources before sharing information with others.",
        "",
        "A strong next step is to turn learning into action: attend a public meeting, contact an official with a clear ask, or help peers register and understand elections when they are eligible.",
        "",
        "WHY IT MATTERS FOR YOUTH",
        "School funding, safety, parks, and job opportunities all flow from policy choices. Understanding the story helps you participate — not only watch.",
        "",
        "VOCAB WATCH",
        "Policy — a rule or plan government uses to solve a problem.",
        "Stakeholder — someone affected by or involved in a decision.",
        "Public comment — speaking or writing to leaders during an official meeting process.",
        "",
        "DISCUSSION QUESTIONS",
        `1. Which level of government most affects ${topic} near you?`,
        "2. What official source would you check to verify facts?",
        "3. What is one action a high school student could take this month?",
      ].join("\n");
    }
    case "badge": {
      const short = message.trim().length < 20 || message.trim().split(/\s+/).length <= 2;
      return [
        short ? "STATUS: SLIGHT_IMPROVEMENT" : "STATUS: PASSED",
        "",
        "FEEDBACK:",
        short
          ? "Add a few more sentences about what you learned or did — include a specific example or source so we can celebrate your civic work."
          : "You showed real civic engagement in your response. Keep building on this — cite verified sources when you can.",
      ].join("\n");
    }
    case "chat":
    default:
      return chatFallback(message);
  }
}

export function getSystemPromptForTool(tool: string): string {
  const base = AI_TOOL_PROMPTS[tool] || AI_TOOL_PROMPTS.chat;
  // Skip long source list for tools that don't need civic citations
  if (tool === "resume" || tool === "badge") return base;
  return `${base}\n\n${formatVerifiedSourcesForPrompt()}`;
}
