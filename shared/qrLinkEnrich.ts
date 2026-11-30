import type { QRResourceLink } from "./qrParse";
import { getCuratedLinksForPrompt, labelForKnownUrl, UNIVERSAL_CIVIC_LINKS } from "./qrCuratedLinks";

const MIN_LINKS = 6;
const MAX_LINKS = 10;

/** Domains we trust for AI-suggested links (substring match on hostname) */
const TRUSTED_HOST_PATTERNS = [
  ".gov",
  ".edu",
  "usa.gov",
  "youth.gov",
  "grants.gov",
  "vote.gov",
  "congress.gov",
  "ballotpedia.org",
  "commoncause.org",
  "aclu.org",
  "loc.gov",
  "gpo.gov",
  "census.gov",
  "americorps.gov",
  "volunteer.gov",
  "regulations.gov",
  "nsba.org",
  "csba.org",
  "constitutioncenter.org",
  "oyez.org",
  "archives.gov",
];

const BLOCKED_HOST_PATTERNS = [
  "localhost",
  "127.0.0.1",
  "example.com",
  "example.org",
  "fake",
  "placeholder",
  "your-site",
  "website.com",
];

export function normalizeUrl(raw: string): string | null {
  let url = raw.trim().replace(/[)\].,;'"<>]+$/g, "");
  if (!url) return null;
  if (!/^https?:\/\//i.test(url)) {
    if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(url)) url = `https://${url}`;
    else return null;
  }
  try {
    const parsed = new URL(url);
    if (!["http:", "https:"].includes(parsed.protocol)) return null;
    parsed.hash = "";
    // Canonicalize trailing slash on path-only roots
    if (parsed.pathname !== "/" && parsed.pathname.endsWith("/")) {
      parsed.pathname = parsed.pathname.slice(0, -1);
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function isTrustedUrl(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (BLOCKED_HOST_PATTERNS.some((b) => host.includes(b))) return false;
    return TRUSTED_HOST_PATTERNS.some((t) => host.includes(t.replace(/^\./, "")) || host.endsWith(t));
  } catch {
    return false;
  }
}

function hostLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function improveLabel(label: string | undefined, url: string): string {
  const known = labelForKnownUrl(url);
  if (known) return known;
  const host = hostLabel(url);
  const cleaned = (label || "").trim();
  if (!cleaned || cleaned === host || cleaned === url || /^https?:\/\//i.test(cleaned)) {
    try {
      const path = new URL(url).pathname.replace(/\/$/, "");
      if (path && path !== "/") {
        const slug = path.split("/").filter(Boolean).pop() || "";
        const pretty = slug.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
        return `${host} — ${pretty}`;
      }
    } catch {
      /* fall through */
    }
    return host;
  }
  return cleaned;
}

function dedupeLinks(links: QRResourceLink[]): QRResourceLink[] {
  const seen = new Set<string>();
  const out: QRResourceLink[] = [];
  for (const link of links) {
    const url = normalizeUrl(link.url);
    if (!url) continue;
    const key = url.replace(/\/$/, "").toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      label: improveLabel(link.label, url),
      url,
    });
  }
  return out;
}

/** Merge AI links with topic-matched curated links; drop untrusted URLs */
export function enrichQRLinks(prompt: string, aiLinks: QRResourceLink[]): QRResourceLink[] {
  const trustedAi = dedupeLinks(aiLinks).filter((l) => isTrustedUrl(l.url));
  const curated = getCuratedLinksForPrompt(prompt, 8);

  // Prefer curated (verified + descriptive) first for the topic, then trusted AI extras
  const merged = dedupeLinks([...curated, ...trustedAi]);

  if (merged.length < MIN_LINKS) {
    const withUniversal = dedupeLinks([...merged, ...UNIVERSAL_CIVIC_LINKS]);
    return withUniversal.slice(0, MAX_LINKS);
  }

  return merged.slice(0, MAX_LINKS);
}

/** Server-side: HEAD/GET check that a URL responds (not 404/5xx). Many .gov sites return 403 to bots — treat as OK. */
export async function validateUrlReachable(url: string, timeoutMs = 8000): Promise<boolean> {
  const normalized = normalizeUrl(url);
  if (!normalized || !isTrustedUrl(normalized)) return false;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    let res = await fetch(normalized, {
      method: "HEAD",
      signal: controller.signal,
      redirect: "follow",
      headers: { "User-Agent": "Mozilla/5.0 (compatible; CIVICAI-LinkChecker/1.0)" },
    });
    if (res.status === 405 || res.status === 501 || res.status === 403) {
      res = await fetch(normalized, {
        method: "GET",
        signal: controller.signal,
        redirect: "follow",
        headers: { "User-Agent": "Mozilla/5.0 (compatible; CIVICAI-LinkChecker/1.0)" },
      });
    }
    // 403 from congress.gov etc. usually means the page exists but blocks bots
    if (res.status === 403 || res.status === 401) return true;
    return res.ok || (res.status >= 300 && res.status < 400);
  } catch {
    // Trusted curated/AI links: keep if network check fails (offline / blocked)
    return isTrustedUrl(normalized);
  } finally {
    clearTimeout(timer);
  }
}

export async function filterReachableLinks(links: QRResourceLink[]): Promise<QRResourceLink[]> {
  const checks = await Promise.all(
    links.map(async (link) => ({
      link,
      ok: await validateUrlReachable(link.url),
    })),
  );
  return checks.filter((c) => c.ok).map((c) => c.link);
}

export async function enrichAndValidateQRLinks(
  prompt: string,
  aiLinks: QRResourceLink[],
  validateReachability = false,
): Promise<QRResourceLink[]> {
  let links = enrichQRLinks(prompt, aiLinks);
  if (validateReachability && links.length > 0) {
    const reachable = await filterReachableLinks(links);
    if (reachable.length >= 4) links = reachable;
    else links = enrichQRLinks(prompt, [...reachable, ...getCuratedLinksForPrompt(prompt, 10)]);
  }
  return links.slice(0, MAX_LINKS);
}
