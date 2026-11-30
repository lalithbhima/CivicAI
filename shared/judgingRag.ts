/**
 * Lightweight keyword RAG over the judging corpus (no vector DB).
 * Returns the most relevant document chunks to ground the AI judge.
 */

import { JUDGING_CORPUS, type JudgingDocChunk } from "./judgingCorpus";

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s'-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2);
}

function scoreChunk(queryTokens: string[], chunk: JudgingDocChunk): number {
  const hay = `${chunk.title} ${chunk.text} ${chunk.keywords.join(" ")}`.toLowerCase();
  let score = 0;
  for (const t of queryTokens) {
    if (chunk.keywords.some((k) => k.includes(t) || t.includes(k))) score += 3;
    if (hay.includes(t)) score += 1;
  }
  return score;
}

export function retrieveJudgingDocs(query: string, limit = 5): JudgingDocChunk[] {
  const tokens = tokenize(query);
  if (!tokens.length) {
    return JUDGING_CORPUS.filter((c) =>
      ["const-preamble", "amend-1", "amend-14", "sep-powers", "debate-rules"].includes(c.id),
    );
  }
  return [...JUDGING_CORPUS]
    .map((chunk) => ({ chunk, score: scoreChunk(tokens, chunk) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r) => r.chunk);
}

/** Format retrieved chunks for injection into the judge prompt. */
export function formatRetrievedDocs(chunks: JudgingDocChunk[]): string {
  if (!chunks.length) return "(No matching corpus excerpts — use only general civic principles and say when unsure.)";
  return chunks
    .map((c, i) => {
      const url = c.officialUrl ? `\nOfficial source: ${c.officialUrl}` : "";
      return `[DOC ${i + 1}] Source: ${c.source} — ${c.title}${url}\n${c.text}`;
    })
    .join("\n\n");
}

export function buildJudgeGroundingBlock(topicAndArgs: string): string {
  const docs = retrieveJudgingDocs(topicAndArgs, 6);
  return [
    "AUTHORIZED DOCUMENT PACK (you may ONLY rely on these excerpts for legal/constitutional claims):",
    formatRetrievedDocs(docs),
    "",
    "RULES: Do not invent case holdings, statutes, or quotes outside this pack. If the pack is incomplete, say what is missing. This is an educational simulation, not legal advice.",
  ].join("\n");
}
