/**
 * One-off: fetch Ticketmaster CA events and classify civic relevance.
 * Run: node scripts/test-ca-civic-events.mjs
 */
import { readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

function loadEnv() {
  const text = readFileSync(resolve(root, ".env"), "utf8");
  const get = (key) => text.match(new RegExp(`^${key}=(.+)$`, "m"))?.[1]?.trim() || "";
  return {
    tm: get("TICKETMASTER_API_KEY"),
    gemini: get("GEMINI_API_KEY") || get("VITE_GEMINI_API_KEY"),
  };
}

const CIVIC_KEYWORDS = [
  "community",
  "town hall",
  "volunteer",
  "civic",
  "voter",
  "library",
  "public forum",
  "workshop",
  "town meeting",
  "nonprofit",
  "heritage festival",
  "youth",
];

const CIVIC_POSITIVE = [
  { pattern: /\btown\s*hall\b|\bcity council\b|\bpublic hearing\b|\btown meeting\b/i, score: 5 },
  { pattern: /\bvolunteer\b|\bcommunity service\b|\bnonprofit\b|\bfood bank\b/i, score: 4 },
  { pattern: /\bvoter\b|\bvoting\b|\belection forum\b|\bdemocracy\b|\bcivic\b/i, score: 4 },
  { pattern: /\blibrary\b|\bworkshop\b|\blecture\b|\bseminar\b|\bspeaker series\b/i, score: 3 },
  { pattern: /\bcommunity\b|\bneighborhood\b|\bpublic forum\b|\bopen house\b/i, score: 3 },
  { pattern: /\bheritage\b|\bparade\b|\bcultural festival\b|\bcommunity festival\b/i, score: 3 },
  { pattern: /\byouth\b|\bstudent government\b|\bmentoring\b|\bteen\b/i, score: 3 },
  { pattern: /\bfundraiser\b|\bcharity\b|\bactivism\b|\bpublic interest\b/i, score: 2 },
  { pattern: /\bfestival\b|\bfair\b|\bcelebration\b/i, score: 1 },
];
const ENTERTAINMENT_BLOCK =
  /\b(concert|tour|vs\.|comedy|stand-?up|musical|opera|ballet|broadway|play\b|theater|theatre|dracula|hamilton|wicked|nfl|nba|mlb|nhl|soccer game|baseball game|basketball game|hockey game|rock\b|pop\b|hip hop|dj set|nightclub)\b/i;
const ENTERTAINMENT_SEGMENTS = /^(music|sports|arts)$/i;

function parseEvent(raw) {
  const id = raw.id;
  const name = raw.name;
  if (!id || !name) return null;
  const start = raw.dates?.start;
  const venue = raw._embedded?.venues?.[0];
  const cls = raw.classifications?.[0];
  const city = venue?.city?.name;
  const state = venue?.state?.stateCode;
  const venueName = venue?.name || "";
  const line1 = venue?.address?.line1 || "";
  return {
    id,
    name,
    description: raw.info || raw.pleaseNote || "",
    city,
    state,
    venueName,
    venueAddress: [venueName, line1, city, state].filter(Boolean).join(", "),
    classification: cls?.segment?.name,
    genre: cls?.genre?.name,
    startDate: start?.localDate,
    url: raw.url,
  };
}

function scoreEvent(event) {
  const text = [event.name, event.description, event.classification, event.genre].filter(Boolean).join(" ");
  let score = 0;
  if (ENTERTAINMENT_BLOCK.test(text)) score -= 6;
  if (event.classification && ENTERTAINMENT_SEGMENTS.test(event.classification.trim())) score -= 4;
  for (const rule of CIVIC_POSITIVE) {
    if (rule.pattern.test(text)) score += rule.score;
  }
  return score;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchCaPage(apiKey, { page = 0, size = 50, keyword } = {}) {
  const qs = new URLSearchParams({
    apikey: apiKey,
    stateCode: "CA",
    countryCode: "US",
    size: String(size),
    page: String(page),
    sort: "date,asc",
    startDateTime: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
  });
  if (keyword) qs.set("keyword", keyword);
  const res = await fetch(`https://app.ticketmaster.com/discovery/v2/events.json?${qs}`);
  const data = await res.json();
  if (data.fault) throw new Error(data.fault.faultstring || "Ticketmaster error");
  const total = data.page?.totalElements ?? 0;
  const events = (data._embedded?.events || []).map(parseEvent).filter(Boolean);
  return { events, total, page: data.page?.number ?? page };
}

async function fetchAllCa(apiKey, keyword, maxPages = 5) {
  const seen = new Map();
  let total = 0;
  for (let page = 0; page < maxPages; page++) {
    await sleep(350);
    const batch = await fetchCaPage(apiKey, { page, keyword });
    total = batch.total;
    for (const e of batch.events) seen.set(e.id, e);
    if (batch.events.length < 50) break;
    if ((page + 1) * 50 >= total) break;
  }
  return { events: [...seen.values()], total };
}

async function geminiFilter(events, apiKey) {
  if (!apiKey || !events.length) return [];
  const { GoogleGenAI } = await import("@google/genai");
  const ai = new GoogleGenAI({ apiKey });
  const payload = events.map((e) => ({
    id: e.id,
    name: e.name,
    description: (e.description || "").slice(0, 150),
    classification: e.classification,
    genre: e.genre,
    city: e.city,
  }));
  const system = `You filter events for a youth civic education app. KEEP civic/community events (town halls, volunteer, voter education, library programs, community festivals). REMOVE concerts, sports, comedy, theater entertainment. Respond ONLY with JSON: {"keep":[{"id":"...","category":"Community|Education|Celebration|Volunteer","reason":"brief"}]}`;
  const result = await ai.models.generateContent({
    model: "gemini-2.0-flash-lite",
    contents: `California events:\n${JSON.stringify(payload)}`,
    config: { systemInstruction: system, maxOutputTokens: 2000, temperature: 0.3 },
  });
  const text = result.text || "";
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) return [];
  try {
    const parsed = JSON.parse(m[0]);
    return parsed.keep || [];
  } catch {
    return [];
  }
}

const { tm, gemini } = loadEnv();
if (!tm) {
  console.error("Missing TICKETMASTER_API_KEY in .env");
  process.exit(1);
}

console.log("=== Ticketmaster California audit ===\n");

// 1) Broad CA sample (paginated, no keyword)
const broad = await fetchAllCa(tm, undefined, 5);
console.log(`Broad CA search: ${broad.events.length} unique events fetched (${broad.total} total in API)\n`);

// 2) Civic keyword merges
const civicSeen = new Map();
for (const kw of CIVIC_KEYWORDS) {
  await sleep(350);
  const { events } = await fetchAllCa(tm, kw, 1);
  for (const e of events) civicSeen.set(e.id, e);
}
console.log(`Civic keyword searches: ${civicSeen.size} unique events\n`);

// Merge all
const all = new Map();
for (const e of broad.events) all.set(e.id, e);
for (const e of civicSeen.values()) all.set(e.id, e);
const allEvents = [...all.values()];

// Cities / venues
const cities = new Map();
for (const e of allEvents) {
  const city = e.city || "Unknown";
  if (!cities.has(city)) cities.set(city, []);
  cities.get(city).push(e);
}
console.log(`Unique cities with events: ${cities.size}\n`);

// Heuristic civic scoring
const scored = allEvents.map((e) => ({ event: e, score: scoreEvent(e) }));
const civicHeuristic = scored.filter((s) => s.score >= 2).sort((a, b) => b.score - a.score);
const maybeCivic = scored.filter((s) => s.score === 1);
const notCivic = scored.filter((s) => s.score <= 0);

console.log(`Heuristic civic (score >= 2): ${civicHeuristic.length}`);
console.log(`Maybe civic (score 1): ${maybeCivic.length}`);
console.log(`Not civic (score <= 0): ${notCivic.length}\n`);

// Gemini on heuristic candidates (score >= 1), batched
const candidates = scored.filter((s) => s.score >= 1).map((s) => s.event);
let geminiKept = [];
if (gemini && candidates.length) {
  console.log(`Running Gemini on ${Math.min(candidates.length, 40)} candidates...`);
  try {
    geminiKept = await geminiFilter(candidates.slice(0, 40), gemini);
    console.log(`Gemini confirmed civic: ${geminiKept.length}\n`);
  } catch (err) {
    console.log(`Gemini skipped (${err instanceof Error ? err.message.slice(0, 80) : err})\n`);
  }
}

console.log("--- CIVIC RELATED (heuristic score >= 2) ---");
for (const { event, score } of civicHeuristic.slice(0, 30)) {
  console.log(`[${score}] ${event.name}`);
  console.log(`    ${event.city || "?"} | ${event.classification || "?"} / ${event.genre || "?"}`);
  console.log(`    ${event.venueAddress}`);
}

if (geminiKept.length) {
  console.log("\n--- GEMINI CONFIRMED CIVIC ---");
  const byId = new Map(allEvents.map((e) => [e.id, e]));
  for (const k of geminiKept) {
    const e = byId.get(k.id);
    if (!e) continue;
    console.log(`[${k.category}] ${e.name} — ${k.reason || ""}`);
    console.log(`    ${e.city} | ${e.venueAddress}`);
  }
}

console.log("\n--- CITIES WITH ANY CIVIC EVENT (heuristic) ---");
const civicCities = new Set(civicHeuristic.map((s) => s.event.city || "Unknown"));
console.log([...civicCities].sort().join(", ") || "(none)");

console.log("\n--- SAMPLE NON-CIVIC (entertainment) ---");
for (const { event } of notCivic.slice(0, 10)) {
  console.log(`- ${event.name} (${event.city}) — ${event.classification}/${event.genre}`);
}
