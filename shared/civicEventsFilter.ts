/**
 * Civic relevance filtering for Ticketmaster (and similar) event feeds.
 * Heuristic pass first, then Gemini for precision.
 */

import { callGemini } from "./geminiClient";
import { resolveGeminiApiKey } from "./geminiCredentials";
import type { TicketmasterEvent } from "./ticketmasterApi";
import { ticketmasterToDisplayFields } from "./ticketmasterApi";

export type CivicEventCategory = "Community" | "Education" | "Celebration" | "Volunteer";

export interface FilteredCivicEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  category: CivicEventCategory;
  url?: string;
  isVirtual: boolean;
  ageAppropriate: boolean;
  source: "ticketmaster";
}

/** Ticketmaster Discovery keyword searches biased toward civic/community events. */
export const CIVIC_TICKETMASTER_KEYWORDS = [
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
] as const;

const FILTER_SYSTEM = `You filter events for CIVICAI, a youth civic education app for high school students.

KEEP events that are civic or community-minded:
- Government or city council meetings, town halls, public hearings
- Library or school civic programs, voter education, democracy workshops
- Volunteer opportunities, community service, nonprofit fundraisers for public good
- Educational talks about government, policy, journalism, activism, environment as civic issue
- Cultural celebrations tied to community identity (parades, heritage festivals)
- Youth engagement, student government, mentoring

REMOVE events that are NOT civic:
- Generic concerts, sports, comedy clubs, nightlife, theater shows, pure entertainment
- Commercial trade shows unless clearly public/civic

Respond with ONLY valid JSON (no markdown):
{"keep":[{"id":"event-id","category":"Community|Education|Celebration|Volunteer","ageAppropriate":true|false,"reason":"brief"}]}

Use only IDs from the input list. If none qualify, return {"keep":[]}.`;

const CIVIC_POSITIVE: Array<{ pattern: RegExp; score: number; category: CivicEventCategory }> = [
  { pattern: /\btown\s*hall\b|\bcity council\b|\bpublic hearing\b|\btown meeting\b/i, score: 5, category: "Community" },
  { pattern: /\bvolunteer\b|\bcommunity service\b|\bnonprofit\b|\bfood bank\b/i, score: 4, category: "Volunteer" },
  { pattern: /\bvoter\b|\bvoting\b|\belection forum\b|\bdemocracy\b|\bcivic\b/i, score: 4, category: "Education" },
  { pattern: /\blibrary\b|\bworkshop\b|\blecture\b|\bseminar\b|\bspeaker series\b/i, score: 3, category: "Education" },
  { pattern: /\bcommunity\b|\bneighborhood\b|\bpublic forum\b|\bopen house\b/i, score: 3, category: "Community" },
  { pattern: /\bheritage\b|\bparade\b|\bcultural festival\b|\bcommunity festival\b/i, score: 3, category: "Celebration" },
  { pattern: /\byouth\b|\bstudent government\b|\bmentoring\b|\bteen\b/i, score: 3, category: "Education" },
  { pattern: /\bfundraiser\b|\bcharity\b|\bactivism\b|\bpublic interest\b/i, score: 2, category: "Volunteer" },
  { pattern: /\bfestival\b|\bfair\b|\bcelebration\b/i, score: 1, category: "Celebration" },
];

const ENTERTAINMENT_BLOCK =
  /\b(concert|tour|vs\.|comedy|stand-?up|musical|opera|ballet|broadway|play\b|theater|theatre|dracula|hamilton|wicked|nfl|nba|mlb|nhl|soccer game|baseball game|basketball game|hockey game|rock\b|pop\b|hip hop|dj set|nightclub)\b/i;

const ENTERTAINMENT_SEGMENTS = /^(music|sports|arts)$/i;

function eventText(event: TicketmasterEvent): string {
  return [event.name, event.description, event.classification, event.genre].filter(Boolean).join(" ");
}

function scoreEvent(event: TicketmasterEvent): { score: number; category: CivicEventCategory } {
  const text = eventText(event);
  let score = 0;
  let category: CivicEventCategory = "Community";

  if (ENTERTAINMENT_BLOCK.test(text)) score -= 6;
  if (event.classification && ENTERTAINMENT_SEGMENTS.test(event.classification.trim())) score -= 4;

  for (const rule of CIVIC_POSITIVE) {
    if (rule.pattern.test(text)) {
      score += rule.score;
      category = rule.category;
    }
  }

  return { score, category };
}

export function filterEventsHeuristic(
  events: TicketmasterEvent[],
  options?: {
    minScore?: number;
    limit?: number;
    displayFields?: (e: TicketmasterEvent) => { date: string; time: string; location: string };
  },
): FilteredCivicEvent[] {
  const minScore = options?.minScore ?? 2;
  const limit = options?.limit ?? 12;
  const fields = options?.displayFields;

  const ranked = events
    .map((event) => ({ event, ...scoreEvent(event) }))
    .filter(({ score }) => score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return ranked.map(({ event, category }) => toFiltered(event, category, true, fields));
}

function geminiKey(explicit?: string): string {
  return resolveGeminiApiKey(explicit);
}

function summarizeForModel(events: TicketmasterEvent[]): string {
  return JSON.stringify(
    events.map((e) => ({
      id: e.id,
      name: e.name,
      description: (e.description || "").slice(0, 200),
      classification: e.classification,
      genre: e.genre,
      city: e.city,
      state: e.state,
    })),
    null,
    0,
  );
}

function parseFilterResponse(text: string): Array<{
  id: string;
  category: CivicEventCategory;
  ageAppropriate: boolean;
}> {
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) return [];
  try {
    const parsed = JSON.parse(jsonMatch[0]) as {
      keep?: Array<{ id?: string; category?: string; ageAppropriate?: boolean }>;
    };
    const validCategories = new Set(["Community", "Education", "Celebration", "Volunteer"]);
    return (parsed.keep || [])
      .filter((k) => k.id)
      .map((k) => ({
        id: k.id!,
        category: validCategories.has(k.category || "")
          ? (k.category as CivicEventCategory)
          : "Community",
        ageAppropriate: k.ageAppropriate !== false,
      }));
  } catch {
    return [];
  }
}

export async function filterEventsForCivicRelevance(
  events: TicketmasterEvent[],
  locationLabel: string,
  options?: {
    apiKey?: string;
    displayFields?: (e: TicketmasterEvent) => { date: string; time: string; location: string };
  },
): Promise<FilteredCivicEvent[]> {
  if (!events.length) return [];

  const fields = options?.displayFields;
  const heuristicCandidates = filterEventsHeuristic(events, { minScore: 1, limit: 30, displayFields: fields });
  const candidateIds = new Set(heuristicCandidates.map((e) => e.id));
  const forGemini = events.filter((e) => candidateIds.has(e.id));

  if (!forGemini.length) return [];

  const key = geminiKey(options?.apiKey);
  const raw = await callGemini({
    apiKey: key,
    systemPrompt: FILTER_SYSTEM,
    userMessage: `Location: ${locationLabel}\n\nEvents to filter:\n${summarizeForModel(forGemini)}`,
  });

  if (raw) {
    const kept = parseFilterResponse(raw);
    if (kept.length) {
      const byId = new Map(events.map((e) => [e.id, e]));
      return kept
        .map((k) => {
          const event = byId.get(k.id);
          if (!event) return null;
          return toFiltered(event, k.category, k.ageAppropriate, fields);
        })
        .filter((e): e is FilteredCivicEvent => e !== null);
    }
  }

  return filterEventsHeuristic(events, { minScore: 2, limit: 10, displayFields: fields });
}

function toFiltered(
  event: TicketmasterEvent,
  category: CivicEventCategory,
  ageAppropriate: boolean,
  displayFields?: (e: TicketmasterEvent) => { date: string; time: string; location: string },
): FilteredCivicEvent {
  const display = displayFields ? displayFields(event) : ticketmasterToDisplayFields(event);
  return {
    id: event.id,
    title: event.name,
    description: event.description || `${event.classification || "Event"}${event.genre ? ` · ${event.genre}` : ""} near you`,
    date: display.date,
    time: display.time,
    location: display.location,
    category,
    url: event.url,
    isVirtual: event.isVirtual ?? false,
    ageAppropriate,
    source: "ticketmaster",
  };
}
