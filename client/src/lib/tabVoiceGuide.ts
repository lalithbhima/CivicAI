/** Tab voice-guide: News / Events / Officials / Voting — precise orb targeting */

export type TabGuideId = "news" | "events" | "officials" | "voting";

/** Any `data-tab-orb` id on the page (section or item-specific). */
export type TabOrbAnchor = string;

export interface TabGuideConfig {
  id: TabGuideId;
  title: string;
  greeting: string;
  systemPrompt: string;
  routes: { keywords: string[]; anchor: TabOrbAnchor; tip: string }[];
  defaultAnchor: TabOrbAnchor;
}

const COARSE = new Set(["guide", "search", "list", "tools", "info"]);

const STOP = new Set([
  "the", "a", "an", "and", "or", "to", "of", "in", "on", "at", "for", "is", "are",
  "was", "were", "be", "this", "that", "these", "those", "it", "its", "my", "me",
  "i", "you", "your", "we", "our", "where", "what", "when", "who", "how", "why",
  "which", "can", "could", "would", "should", "do", "does", "did", "show", "tell",
  "find", "look", "please", "about", "here", "there", "with", "from", "into",
  "tap", "click", "go", "get", "see", "ask", "help", "want", "need", "just",
]);

const AREA_RULE = `Line 1 MUST be exactly [AREA:id] using an id from TARGETS.
Pick the MOST SPECIFIC target that matches what the student asked about:
- Named article/meeting/fact/button → that item's id (e.g. news-…, event-…, cat-…, fact-…)
- A filter/category by name → that cat-… id
- Only use coarse ids (search, list, tools, info) when they ask about the whole section
Never invent an id. Then 1–3 short spoken sentences as CIVICAI. Plain text only.`;

export const TAB_GUIDE_CONFIG: Record<TabGuideId, TabGuideConfig> = {
  news: {
    id: "news",
    title: "News",
    greeting:
      "I am your CIVICAI news guide. Ask me about search, categories, articles, or generating AI news. Tap the mic and speak.",
    systemPrompt: `You are CIVICAI on the News tab (same Gemini Flash-Lite as the AI Assistant). ${AREA_RULE}`,
    defaultAnchor: "tools",
    routes: [
      { keywords: ["search box", "search bar", "look up", "keyword", "query"], anchor: "search", tip: "Search" },
      { keywords: ["generate news", "ai news", "write article", "make an article", "compose"], anchor: "tools", tip: "AI news" },
      { keywords: ["category", "categories", "filter", "topic chip"], anchor: "list", tip: "Categories" },
      { keywords: ["featured", "top story", "headline featured"], anchor: "news-featured", tip: "Featured" },
      { keywords: ["reading tip", "tip"], anchor: "info", tip: "Tip" },
      { keywords: ["article", "story", "latest"], anchor: "news-featured", tip: "Articles" },
    ],
  },
  events: {
    id: "events",
    title: "Events",
    greeting:
      "I am your CIVICAI events guide. Ask about meetings near you, your address, categories, or the featured meeting. Tap the mic and speak.",
    systemPrompt: `You are CIVICAI on the Events tab (same Gemini Flash-Lite as the AI Assistant). ${AREA_RULE}`,
    defaultAnchor: "event-featured",
    routes: [
      { keywords: ["address", "location", "near me", "miles", "set location", "where i live"], anchor: "search", tip: "Location" },
      { keywords: ["category", "categories", "filter buttons"], anchor: "tools", tip: "Categories" },
      { keywords: ["featured", "live featured"], anchor: "event-featured", tip: "Featured" },
      { keywords: ["stat", "this week", "virtual", "how many", "count", "upcoming count"], anchor: "info", tip: "Stats" },
      { keywords: ["this week"], anchor: "stat-this-week", tip: "This week" },
      { keywords: ["virtual meetings", "virtual count"], anchor: "stat-virtual", tip: "Virtual" },
      { keywords: ["upcoming"], anchor: "stat-upcoming", tip: "Upcoming" },
      { keywords: ["meeting", "agenda", "public meeting", "event list"], anchor: "list", tip: "Meetings" },
    ],
  },
  officials: {
    id: "officials",
    title: "Officials",
    greeting:
      "I am your CIVICAI officials guide. Ask how to find senators by address, search by name, or open Congress data. Tap the mic and speak.",
    systemPrompt: `You are CIVICAI on the Officials tab (same Gemini Flash-Lite as the AI Assistant). ${AREA_RULE}`,
    defaultAnchor: "search",
    routes: [
      { keywords: ["address", "district", "senator", "representative", "my congress", "house member"], anchor: "search", tip: "Address lookup" },
      { keywords: ["search name", "find by name", "look up name", "by name"], anchor: "tools", tip: "Search name" },
      { keywords: ["committee", "congress data", "explore"], anchor: "info", tip: "Congress data" },
      { keywords: ["by state", "all congress", "members list", "members tab"], anchor: "list", tip: "Members" },
    ],
  },
  voting: {
    id: "voting",
    title: "Voting",
    greeting:
      "I am your CIVICAI voting guide. Ask about elections, registration, why voting matters, or voting facts. Tap the mic and speak.",
    systemPrompt: `You are CIVICAI on the Voting tab (same Gemini Flash-Lite as the AI Assistant). ${AREA_RULE}`,
    defaultAnchor: "tools",
    routes: [
      { keywords: ["election", "poll", "ballot", "register", "polling", "voter info", "lookup"], anchor: "tools", tip: "Elections" },
      { keywords: ["why vote", "why voting", "matters"], anchor: "list", tip: "Why vote" },
      { keywords: ["voting fact", "secret ballot", "turn 18", "when can i vote", "facts"], anchor: "info", tip: "Voting facts" },
      { keywords: ["how voting works", "steps"], anchor: "info", tip: "How voting works" },
    ],
  },
};

const AREA_TAG = /\[AREA:\s*([a-z0-9][a-z0-9_-]*)\s*\]/i;

export function parseAreaTag(reply: string): { anchor: TabOrbAnchor | null; spoken: string } {
  const match = reply.match(AREA_TAG);
  if (!match) return { anchor: null, spoken: reply.trim() };
  const anchor = match[1].toLowerCase();
  const spoken = reply.replace(AREA_TAG, "").replace(/^\s*\n/, "").trim();
  return { anchor, spoken };
}

export function slugOrbId(prefix: string, title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return `${prefix}-${slug || "item"}`;
}

export interface OrbTarget {
  id: string;
  label: string;
  keywords: string[];
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 3 && !STOP.has(w));
}

function keywordsFromLabel(label: string, id: string): string[] {
  const fromLabel = tokenize(label);
  const fromId = id.split(/[-_]/).filter((w) => w.length >= 3 && !STOP.has(w) && !/^\d+$/.test(w));
  return Array.from(new Set([...fromLabel, ...fromId]));
}

/** All visible orb targets on the current page (specific items first). */
export function listOrbTargets(): OrbTarget[] {
  if (typeof document === "undefined") return [];
  const out: OrbTarget[] = [];
  const seen = new Set<string>();
  document.querySelectorAll("[data-tab-orb]").forEach((node) => {
    const el = node as HTMLElement;
    const id = (el.getAttribute("data-tab-orb") || "").trim().toLowerCase();
    if (!id || seen.has(id)) return;
    seen.add(id);
    const labeled = (el.getAttribute("data-tab-label") || "").trim();
    const text = (el.innerText || "").replace(/\s+/g, " ").trim();
    const label = (labeled || text).slice(0, 140);
    if (label.length < 2 && id === "guide") {
      out.push({ id, label: "CIVICAI voice guide", keywords: ["guide", "orb", "voice"] });
      return;
    }
    if (label.length < 2) return;
    out.push({ id, label, keywords: keywordsFromLabel(label, id) });
  });

  // Prefer specific targets when listing (helps Gemini pick the right id)
  out.sort((a, b) => {
    const ac = COARSE.has(a.id) ? 1 : 0;
    const bc = COARSE.has(b.id) ? 1 : 0;
    return ac - bc;
  });
  return out;
}

function scoreMatch(query: string, target: OrbTarget): number {
  const q = query.toLowerCase();
  const l = target.label.toLowerCase();
  const i = target.id.toLowerCase();
  let score = 0;

  // Full / partial phrase overlap with label
  if (l.length >= 8 && q.includes(l)) score += 120;
  else if (l.length >= 8 && l.includes(q) && q.length >= 8) score += 90;

  // Multi-word phrases from the query that appear in the label
  const qWords = tokenize(q);
  for (let n = 3; n >= 2; n--) {
    for (let i0 = 0; i0 <= qWords.length - n; i0++) {
      const phrase = qWords.slice(i0, i0 + n).join(" ");
      if (phrase.length >= 6 && l.includes(phrase)) score += 28 + n * 8;
    }
  }

  // Keyword hits
  let hits = 0;
  for (const w of qWords) {
    if (target.keywords.some((k) => k === w || k.includes(w) || w.includes(k))) {
      hits += 1;
      score += 14 + Math.min(w.length, 10);
    } else if (l.includes(w)) {
      hits += 1;
      score += 10 + Math.min(w.length, 8);
    } else if (i.includes(w)) {
      hits += 1;
      score += 6;
    }
  }
  if (hits >= 2) score += 18;
  if (hits >= 3) score += 22;

  // Prefer item-level targets over coarse sections
  if (!COARSE.has(i)) score += 14;
  if (i.startsWith("cat-") || i.startsWith("news-") || i.startsWith("event-") || i.startsWith("fact-") || i.startsWith("vote-") || i.startsWith("stat-") || i.startsWith("officials-")) {
    score += 6;
  }

  return score;
}

function bestTargetForText(
  text: string,
  targets: OrbTarget[],
  opts?: { allowCoarse?: boolean; minScore?: number },
): { id: string; score: number } | null {
  const allowCoarse = opts?.allowCoarse ?? true;
  const minScore = opts?.minScore ?? 24;
  let bestId: string | null = null;
  let best = 0;
  for (const t of targets) {
    if (t.id === "guide") continue;
    if (!allowCoarse && COARSE.has(t.id)) continue;
    const s = scoreMatch(text, t);
    if (s > best) {
      best = s;
      bestId = t.id;
    }
  }
  if (!bestId || best < minScore) return null;
  return { id: bestId, score: best };
}

/** Keyword fallback when no DOM fuzzy match. */
export function pickTabAnchor(tab: TabGuideId, text: string): TabOrbAnchor {
  const lower = text.toLowerCase();
  const fromTag = lower.match(AREA_TAG);
  if (fromTag) return fromTag[1].toLowerCase();

  const routes = TAB_GUIDE_CONFIG[tab].routes;
  let best: TabOrbAnchor | null = null;
  let bestScore = 0;
  for (const route of routes) {
    let score = 0;
    for (const k of route.keywords) {
      if (lower.includes(k)) score += k.length * 2;
    }
    if (score > bestScore) {
      bestScore = score;
      best = route.anchor;
    }
  }
  return best || TAB_GUIDE_CONFIG[tab].defaultAnchor;
}

/**
 * Decide where the blue orb should go.
 * Priority: specific DOM match from user words → AI [AREA:…] (refined) → keywords.
 */
export function resolveOrbTarget(
  tab: TabGuideId,
  question: string,
  preferred?: string | null,
): TabOrbAnchor {
  const targets = listOrbTargets();
  const byId = new Map(targets.map((t) => [t.id, t]));
  const q = `${question}`.trim();

  // 1) Strong specific match from what the user said (or AI answer text)
  const specific = bestTargetForText(q, targets, { allowCoarse: false, minScore: 32 });
  const anyBest = bestTargetForText(q, targets, { allowCoarse: true, minScore: 28 });

  if (preferred) {
    const id = preferred.toLowerCase();
    if (byId.has(id)) {
      // If AI picked a coarse section but user clearly named a specific item, prefer the item
      if (COARSE.has(id) && specific && specific.score >= 36) return specific.id;
      return id;
    }
    // Fuzzy the AI id against targets
    const fuzzyPreferred = bestTargetForText(id.replace(/-/g, " "), targets, {
      allowCoarse: true,
      minScore: 18,
    });
    if (fuzzyPreferred) {
      if (COARSE.has(fuzzyPreferred.id) && specific && specific.score >= 36) return specific.id;
      return fuzzyPreferred.id;
    }
  }

  if (specific && (!anyBest || specific.score + 8 >= anyBest.score)) return specific.id;
  if (anyBest) return anyBest.id;

  const routed = pickTabAnchor(tab, question);
  if (byId.has(routed)) return routed;
  if ((routed.startsWith("news-") || routed.startsWith("event-")) && byId.has("list")) return "list";
  if (routed.startsWith("cat-") && byId.has("tools")) return "tools";
  return byId.has(TAB_GUIDE_CONFIG[tab].defaultAnchor)
    ? TAB_GUIDE_CONFIG[tab].defaultAnchor
    : "guide";
}

export function tipForAnchor(tab: TabGuideId, anchor: TabOrbAnchor): string {
  if (typeof document !== "undefined") {
    try {
      const el = document.querySelector(
        `[data-tab-orb="${CSS.escape(anchor)}"]`,
      ) as HTMLElement | null;
      const labeled = el?.getAttribute("data-tab-label")?.trim();
      if (labeled) return labeled.slice(0, 48);
      const text = el?.innerText?.replace(/\s+/g, " ").trim();
      if (text) return text.slice(0, 48);
    } catch {
      /* ignore */
    }
  }
  return (
    TAB_GUIDE_CONFIG[tab].routes.find((r) => r.anchor === anchor)?.tip ||
    (anchor === "guide" ? "Guide" : anchor.replace(/-/g, " "))
  );
}

/** TARGET list for Gemini — specific items first so it picks precise ids. */
export function collectTabScreenContext(tab: TabGuideId): string {
  if (typeof document === "undefined") return "";

  const targets = listOrbTargets();
  const lines = targets
    .filter((t) => t.id !== "guide")
    .map((t) => `- ${t.id}: ${t.label.slice(0, 90)}`)
    .slice(0, 48);

  const title = TAB_GUIDE_CONFIG[tab].title;
  const body = lines.join("\n").slice(0, 3600);
  return `Tab: ${title}
TARGETS (use the most specific matching id):
${body || "- guide: Voice guide"}`;
}

/** User message for Gemini AI Studio (same model chain as AI Assistant). */
export function buildTabGuideUserMessage(tab: TabGuideId, question: string): string {
  const screen = collectTabScreenContext(tab);
  return `${screen}

Student said: "${question.trim()}"

If they named a specific button, category, article, meeting, or fact, [AREA:] MUST be that item's id.
Reply: [AREA:id] then a short answer pointing there.`;
}
