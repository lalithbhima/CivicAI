/**
 * Global CIVICAI agent — route catalog + intent tags for cross-screen navigation.
 */

import { chatWithGeminiStudio } from "@/lib/aiClient";
import { stripAiFormatting } from "@shared/aiText";

export interface AgentRoute {
  path: string;
  label: string;
  keywords: string[];
  /** Optional default on-page orb target after landing */
  defaultArea?: string;
  blurb: string;
}

/** Screens / tools the floating agent can open. */
export const AGENT_ROUTES: AgentRoute[] = [
  { path: "/", label: "Home", keywords: ["home", "main", "start", "dashboard"], defaultArea: "home-hero", blurb: "Your CIVICAI home screen." },
  { path: "/news", label: "News", keywords: ["news", "article", "headline", "stories"], defaultArea: "guide", blurb: "Youth civic news and AI articles." },
  { path: "/events", label: "Events", keywords: ["event", "meeting", "council", "agenda", "legistar"], defaultArea: "guide", blurb: "Public meetings near you." },
  { path: "/officials", label: "Officials", keywords: ["official", "senator", "representative", "congress", "mayor", "city council", "county", "school board", "supervisor"], defaultArea: "guide", blurb: "Find city, county, state, school board, and federal officials." },
  { path: "/voter-tools", label: "Voting", keywords: ["vote", "voting", "election", "ballot", "register"], defaultArea: "guide", blurb: "Elections and voting tools." },
  { path: "/games", label: "Civic Quest", keywords: ["game", "quest", "quiz game", "mega", "levels", "stars"], defaultArea: "home-games", blurb: "100-level Civic Quest game." },
  { path: "/curriculum", label: "Curriculum", keywords: ["curriculum", "lesson", "academy", "civic academy", "module"], defaultArea: "home-curriculum", blurb: "Civic Academy lessons." },
  { path: "/journal", label: "Journal", keywords: ["journal", "reflect", "reflection", "diary"], defaultArea: "home-journal", blurb: "Reflection journal." },
  { path: "/qr", label: "QR Resources", keywords: ["qr", "resource card", "qr code"], defaultArea: "home-qr", blurb: "QR civic resource cards." },
  { path: "/funding", label: "Funding", keywords: ["funding", "grant", "scholarship", "money", "matcher"], defaultArea: "home-funding", blurb: "Funding finder and scholarship matcher." },
  { path: "/connections", label: "Connections", keywords: ["connection", "internship", "job", "youth program", "partner", "mentor"], defaultArea: "home-connections", blurb: "Youth connections and partner org hub." },
  { path: "/glossary", label: "Glossary", keywords: ["glossary", "definition", "vocab", "term"], defaultArea: "home-glossary", blurb: "Civic glossary." },
  { path: "/portfolio", label: "Portfolio", keywords: ["portfolio", "resume", "pdf export", "civic portfolio"], defaultArea: "home-portfolio", blurb: "Youth civic portfolio with PDF export." },
  { path: "/circles", label: "Peer Circles", keywords: ["circle", "peer", "discussion", "live room", "host", "join code"], defaultArea: "home-circles", blurb: "Live peer discussion rooms with a host code." },
  { path: "/playbooks", label: "Playbooks", keywords: ["playbook", "petition", "school policy", "youth commission", "checklist"], defaultArea: "home-playbooks", blurb: "Action playbooks." },
  { path: "/accessibility", label: "Accessibility", keywords: ["accessibility", "dyslexia", "contrast", "captions", "reading level"], defaultArea: "home-accessibility", blurb: "Accessibility suite." },
  { path: "/verified-sources", label: "Verified Sources", keywords: ["source", "citation", "gov", "edu", "verified"], defaultArea: "home-verified", blurb: "Verified .gov/.edu source badges." },
  { path: "/civic-calendar", label: "Civic Calendar", keywords: ["calendar", "election", "reminder", "deadline", "registration"], defaultArea: "home-calendar", blurb: "Civic calendar and reminders." },
  { path: "/credentials", label: "Credentials", keywords: ["badge", "credential", "micro-credential", "skill"], defaultArea: "home-credentials", blurb: "Skills micro-credentials." },
  { path: "/parent-bridge", label: "Parent Bridge", keywords: ["parent", "guardian", "family", "share link"], defaultArea: "home-parent", blurb: "Parent/guardian share links." },
  { path: "/impact-map", label: "Impact Map", keywords: ["impact", "map", "zip", "community", "volunteer win"], defaultArea: "home-impact", blurb: "Community impact map." },
  { path: "/settings", label: "Settings", keywords: ["setting", "profile", "account", "location", "activity log", "progress report"], defaultArea: "home-settings", blurb: "Profile, location, and activity log." },
  { path: "/ai", label: "AI Assistant", keywords: ["chat", "assistant", "ask ai", "talk to ai"], defaultArea: "home-ai", blurb: "Open AI chat." },
  { path: "/ai-summarizer", label: "AI Summarizer", keywords: ["summarize", "summarizer", "summary"], blurb: "Summarize text with AI." },
  { path: "/ai-quiz", label: "AI Quiz", keywords: ["quiz", "practice quiz", "test me"], blurb: "Generate a civics quiz." },
  { path: "/ai-scenario", label: "Scenario Generator", keywords: ["scenario", "roleplay scenario"], blurb: "Generate a civic scenario." },
  { path: "/ai-voice", label: "Voice Assistant", keywords: ["voice assistant", "speak tool"], blurb: "Voice Q&A tool." },
  { path: "/ai-policy", label: "Policy Builder", keywords: ["policy", "draft policy"], blurb: "Draft a policy idea." },
  { path: "/ai-simplify", label: "Explain Simply", keywords: ["simplify", "explain simply", "metaphor"], blurb: "Simplify a civic concept." },
  { path: "/ai-judging", label: "Judging Simulation", keywords: ["judge", "judging", "court", "debate", "mock trial", "rag"], defaultArea: "judging-menu", blurb: "RAG mock court and debate simulation." },
];

const ROUTE_TAG = /\[ROUTE:\s*(\/[a-z0-9/_-]*)\s*\]/i;
const AREA_TAG = /\[AREA:\s*([a-z0-9][a-z0-9_-]*)\s*\]/i;

export function parseAgentTags(reply: string): {
  route: string | null;
  area: string | null;
  spoken: string;
} {
  let spoken = reply;
  let route: string | null = null;
  let area: string | null = null;
  const r = spoken.match(ROUTE_TAG);
  if (r) {
    route = r[1];
    spoken = spoken.replace(ROUTE_TAG, "");
  }
  const a = spoken.match(AREA_TAG);
  if (a) {
    area = a[1].toLowerCase();
    spoken = spoken.replace(AREA_TAG, "");
  }
  return { route, area, spoken: spoken.replace(/^\s*\n+/, "").trim() };
}

/** Fast keyword match when Gemini is slow or offline. */
export function resolveRouteFromText(text: string): AgentRoute | null {
  const q = text.toLowerCase();
  let best: AgentRoute | null = null;
  let bestScore = 0;
  for (const route of AGENT_ROUTES) {
    let score = 0;
    for (const kw of route.keywords) {
      if (q.includes(kw)) score += kw.length;
    }
    if (q.includes(route.label.toLowerCase())) score += 8;
    if (score > bestScore) {
      bestScore = score;
      best = route;
    }
  }
  return bestScore > 0 ? best : null;
}

export function getRouteByPath(path: string): AgentRoute | undefined {
  const clean = path.split("?")[0].replace(/\/$/, "") || "/";
  return AGENT_ROUTES.find((r) => r.path === clean || (clean.startsWith(r.path) && r.path !== "/"));
}

export const GLOBAL_AGENT_SYSTEM = `You are CIVICAI, a live floating guide orb for a high school civics app in the United States.

The student asks you to go somewhere or do something. You navigate them and explain briefly.

Response format (strict):
Line 1: [ROUTE:/path] using one path from ROUTES (or [ROUTE:/] for home)
Line 2 (optional): [AREA:id] if they need a spot on that screen (use ids from AREAS if provided, else omit)
Then 1–3 short spoken sentences as CIVICAI explaining where you took them and what to do next.

Rules:
- Prefer opening the right screen over long lectures.
- If they only ask a civics question with no navigation need, still pick the best related screen (e.g. voting question → /voter-tools) OR stay with [ROUTE:SAME] if they are already on the right page — use their CURRENT path when staying.
- Plain text only — no markdown, asterisks, or hash symbols.
- Sound warm and clear for teens. Start the spoken part with phrases like "Here is what I found" or "Taking you to…" when navigating.`;

export function buildGlobalAgentMessage(opts: {
  question: string;
  currentPath: string;
  areaIds: string[];
}): string {
  const routesBlock = AGENT_ROUTES.map((r) => `${r.path} — ${r.label}: ${r.blurb}`).join("\n");
  const areas =
    opts.areaIds.length > 0
      ? opts.areaIds.slice(0, 40).join(", ")
      : "(none detected yet — omit AREA or use guide)";
  return [
    `CURRENT path: ${opts.currentPath}`,
    "",
    "ROUTES:",
    routesBlock,
    "",
    "AREAS on current or destination screen (prefer these for [AREA:]):",
    areas,
    "",
    `Student said: ${opts.question}`,
  ].join("\n");
}

export function listAgentOrbTargets(): { id: string; label: string }[] {
  const out: { id: string; label: string }[] = [];
  document.querySelectorAll("[data-agent-orb], [data-tab-orb], [data-civic-orb]").forEach((node) => {
    const el = node as HTMLElement;
    const id =
      el.getAttribute("data-agent-orb") ||
      el.getAttribute("data-tab-orb") ||
      el.getAttribute("data-civic-orb");
    if (!id) return;
    const label =
      el.getAttribute("data-agent-label") ||
      el.getAttribute("data-tab-label") ||
      el.getAttribute("aria-label") ||
      id;
    out.push({ id, label });
  });
  return out;
}

/** Custom event so Home “Super Agent” card can open the same floating orb. */
export const OPEN_SUPER_AGENT_EVENT = "civicai-open-super-agent";
export const AGENT_HANDOFF_EVENT = "civicai-agent-handoff";
export const AGENT_HANDOFF_KEY = "civicai-agent-handoff";

export function openSuperAgent(): void {
  window.dispatchEvent(new CustomEvent(OPEN_SUPER_AGENT_EVENT));
}

export interface AgentHandoff {
  route: string;
  area?: string | null;
  spoken: string;
  /** Shared Framer layout id for orb morph from Super Agent page → destination */
  orbLayoutId?: string;
  at: number;
}

export function saveAgentHandoff(handoff: Omit<AgentHandoff, "at">): void {
  const full: AgentHandoff = { ...handoff, at: Date.now() };
  try {
    sessionStorage.setItem(AGENT_HANDOFF_KEY, JSON.stringify(full));
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent(AGENT_HANDOFF_EVENT, { detail: full }));
}

export function consumeAgentHandoff(): AgentHandoff | null {
  try {
    const raw = sessionStorage.getItem(AGENT_HANDOFF_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(AGENT_HANDOFF_KEY);
    const parsed = JSON.parse(raw) as AgentHandoff;
    if (!parsed?.route || !parsed?.spoken) return null;
    // Ignore stale handoffs (> 30s)
    if (Date.now() - (parsed.at || 0) > 30000) return null;
    return parsed;
  } catch {
    return null;
  }
}

/** Resolve a user question into route + spoken reply (Gemini + keyword fallback). */
export async function resolveAgentMission(
  question: string,
  currentPath: string,
): Promise<{ route: string; area: string | null; spoken: string }> {
  const quick = resolveRouteFromText(question);
  const areas = typeof document !== "undefined" ? listAgentOrbTargets().map((t) => t.id) : [];

  try {
    const userMessage = buildGlobalAgentMessage({
      question,
      currentPath,
      areaIds: areas,
    });
    const reply = await Promise.race([
      chatWithGeminiStudio(GLOBAL_AGENT_SYSTEM, userMessage, 0.35),
      new Promise<string>((_, reject) =>
        window.setTimeout(() => reject(new Error("timeout")), 14000),
      ),
    ]);
    const cleaned = stripAiFormatting(reply).trim();
    let { route, area, spoken } = parseAgentTags(cleaned);
    if ((!route || route === "SAME") && quick) {
      route = quick.path;
      area = area || quick.defaultArea || null;
    }
    if (route === "SAME") route = currentPath;
    if (!route) {
      route = quick?.path || currentPath;
      area = area || quick?.defaultArea || null;
    }
    if (!spoken) {
      const r = getRouteByPath(route);
      spoken = r
        ? `Here is what I found. Taking you to ${r.label}. ${r.blurb}`
        : "Here is what I found. Follow the highlight on screen.";
    }
    return { route, area: area || null, spoken };
  } catch {
    const r = quick || getRouteByPath(currentPath);
    return {
      route: quick?.path || currentPath,
      area: quick?.defaultArea || null,
      spoken: r
        ? `Here is what I found. I opened ${r.label} for you. ${r.blurb}`
        : "Here is what I found. Try naming a screen like News or Judging.",
    };
  }
}
