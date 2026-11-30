/**
 * Verified civic source helpers — prefer .gov / .edu citations.
 */

import {
  asFallbackSources,
  pickVerifiedSourcesForText,
  VERIFIED_CIVIC_SOURCES,
} from "@shared/verifiedCivicSources";

export interface ExtractedSource {
  url: string;
  domain: string;
  label: string;
}

export type VerifiedSource = ExtractedSource;

export interface SourceConfidence {
  level: "high" | "medium" | "low" | "none";
  label: string;
  pct: number;
}

export interface FallbackSource {
  url: string;
  title: string;
}

/** Full CIVICAI verified corpus (hub + badges + AI). */
export const KNOWN_CIVIC_SOURCES: FallbackSource[] = asFallbackSources();

export {
  VERIFIED_CIVIC_SOURCES,
  sourcesByCategory,
  SOURCE_CATEGORY_ORDER,
  pickVerifiedSourcesForText,
  formatVerifiedSourcesForPrompt,
} from "@shared/verifiedCivicSources";

const URL_RE = /https?:\/\/[^\s<>"')\]]+/gi;

function stripTrailingPunct(url: string): string {
  return url.replace(/[.,;:!?)]+$/g, "");
}

function domainOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
}

function isGovOrEdu(domain: string): boolean {
  return (
    domain.endsWith(".gov") ||
    domain.endsWith(".edu") ||
    domain.endsWith(".mil") ||
    /\.gov\.[a-z.]+$/i.test(domain) ||
    /\.edu\.[a-z.]+$/i.test(domain) ||
    domain === "constitutioncenter.org"
  );
}

function labelFor(domain: string, url: string): string {
  if (!domain) return url;
  const known = VERIFIED_CIVIC_SOURCES.find((s) => {
    try {
      return new URL(s.url).hostname.replace(/^www\./, "").toLowerCase() === domain
        || s.url.replace(/\/$/, "").toLowerCase() === url.replace(/\/$/, "").toLowerCase();
    } catch {
      return false;
    }
  });
  if (known) return known.title;
  const byDomain = KNOWN_CIVIC_SOURCES.find((s) => domainOf(s.url) === domain);
  if (byDomain) return byDomain.title;
  return domain;
}

export function extractGovEduUrls(text: string): ExtractedSource[] {
  if (!text) return [];
  const seen = new Set<string>();
  const out: ExtractedSource[] = [];
  const matches = text.match(URL_RE) || [];
  for (const raw of matches) {
    const url = stripTrailingPunct(raw);
    const domain = domainOf(url);
    if (!domain || !isGovOrEdu(domain)) continue;
    const k = url.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push({ url, domain, label: labelFor(domain, url) });
  }
  return out;
}

export function extractAllUrls(text: string): ExtractedSource[] {
  if (!text) return [];
  const seen = new Set<string>();
  const out: ExtractedSource[] = [];
  for (const raw of text.match(URL_RE) || []) {
    const url = stripTrailingPunct(raw);
    const domain = domainOf(url);
    if (!domain) continue;
    const k = url.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push({ url, domain, label: labelFor(domain, url) });
  }
  return out;
}

export function scoreSourceConfidence(
  sources: ExtractedSource[] | FallbackSource[],
): SourceConfidence {
  if (!sources.length) {
    return { level: "none", label: "No sources cited", pct: 0 };
  }

  let govEdu = 0;
  let other = 0;
  for (const s of sources) {
    const domain = "domain" in s && s.domain ? s.domain : domainOf(s.url);
    if (isGovOrEdu(domain)) govEdu += 1;
    else other += 1;
  }

  const total = govEdu + other;
  const pct = Math.round((govEdu / total) * 100);

  if (govEdu >= 2 || (govEdu >= 1 && other === 0)) {
    return { level: "high", label: "High — verified .gov/.edu sources", pct: Math.max(pct, 80) };
  }
  if (govEdu >= 1) {
    return { level: "medium", label: "Medium — at least one .gov/.edu source", pct: Math.max(pct, 55) };
  }
  return { level: "low", label: "Low — no .gov/.edu sources yet", pct: Math.min(pct, 35) };
}

const CITATION_NOTE = "\n\n—\nVerified civic sources to review:\n";

/**
 * If text has no .gov/.edu URLs, append topic-matched verified sources.
 */
export function ensureVerifiedCitations(
  text: string,
  fallbackSources?: FallbackSource[],
  contextHint?: string,
): { text: string; sources: ExtractedSource[]; confidence: SourceConfidence; appended: boolean } {
  const found = extractGovEduUrls(text);
  if (found.length) {
    return {
      text,
      sources: found,
      confidence: scoreSourceConfidence(found),
      appended: false,
    };
  }

  const picked = fallbackSources?.length
    ? fallbackSources
    : pickVerifiedSourcesForText(`${text}\n${contextHint || ""}`, 4).map((s) => ({
        url: s.url,
        title: s.title,
      }));

  const lines = picked.map((s) => `• ${s.title}: ${s.url}`).join("\n");
  const next = `${text.trimEnd()}${CITATION_NOTE}${lines}\n`;
  const sources: ExtractedSource[] = picked.map((s) => ({
    url: s.url,
    domain: domainOf(s.url),
    label: s.title,
  }));

  return {
    text: next,
    sources,
    confidence: scoreSourceConfidence(sources),
    appended: true,
  };
}
