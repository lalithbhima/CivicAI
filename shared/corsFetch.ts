/**
 * Browser-safe HTTP fetch with optional Cloudflare worker proxy and public relay fallbacks.
 * Node/server callers use direct fetch only.
 *
 * IMPORTANT: In the browser, keep per-attempt timeouts short. Long CORS failures were
 * stacking into multi-minute hangs on the Officials page.
 */

const UA =
  "Mozilla/5.0 (compatible; CivicAI/1.0; +https://civicai-31f76.web.app; civic-education)";

/** Prefer relays that usually fail fast rather than hang for 20s+. */
const PUBLIC_RELAYS = ["https://cors.eu.org/"] as const;

function resolveCivicFetchProxy(): string {
  try {
    if (typeof import.meta !== "undefined" && import.meta.env) {
      const fromEnv = import.meta.env.VITE_CIVIC_FETCH_PROXY as string | undefined;
      if (fromEnv?.startsWith("http")) return fromEnv.replace(/\/$/, "");
    }
  } catch {
    /* ignore */
  }
  return "";
}

function relayUrl(relay: string, target: string): string {
  if (relay.endsWith("=")) return `${relay}${encodeURIComponent(target)}`;
  return `${relay}${target}`;
}

function isBlockedBody(text: string): boolean {
  return (
    text.length < 80 ||
    (/Access Denied|Just a moment|cf-browser-verification|error code: 429|error code: 522|Rate limit/i.test(
      text,
    ) &&
      text.length < 8000)
  );
}

function browserTimeout(requested: number): number {
  if (typeof window === "undefined") return requested;
  return Math.min(requested, 4500);
}

async function attemptFetch(
  target: string,
  timeoutMs: number,
  accept: string,
): Promise<string | null> {
  try {
    const res = await fetch(target, {
      headers: { "User-Agent": UA, Accept: accept },
      signal: AbortSignal.timeout(timeoutMs),
      redirect: "follow",
      cache: "no-store",
    });
    if (!res.ok) return null;
    const text = await res.text();
    if (isBlockedBody(text)) return null;
    return text;
  } catch {
    return null;
  }
}

/** Fetch text; in the browser tries direct then worker proxy then one short public relay. */
export async function fetchTextWithCors(
  url: string,
  opts?: { timeoutMs?: number; accept?: string },
): Promise<string | null> {
  const timeoutMs = browserTimeout(opts?.timeoutMs ?? 8000);
  const accept = opts?.accept ?? "text/html,application/xhtml+xml,application/json,*/*";

  const direct = await attemptFetch(url, timeoutMs, accept);
  if (direct) return direct;

  if (typeof window === "undefined") return null;

  const worker = resolveCivicFetchProxy();
  if (worker) {
    const viaWorker = await attemptFetch(
      `${worker}?url=${encodeURIComponent(url)}`,
      timeoutMs,
      accept,
    );
    if (viaWorker) return viaWorker;
  }

  // One public relay only — stacking relays caused 10+ minute Officials hangs.
  for (const relay of PUBLIC_RELAYS) {
    if (url.startsWith(relay)) continue;
    const proxied = await attemptFetch(relayUrl(relay, url), timeoutMs, accept);
    if (proxied) return proxied;
  }

  return null;
}

/** Fetch JSON via {@link fetchTextWithCors}. */
export async function fetchJsonWithCors<T>(
  url: string,
  opts?: { timeoutMs?: number; forceProxy?: boolean },
): Promise<T | null> {
  const timeoutMs = browserTimeout(opts?.timeoutMs ?? 8000);

  if (opts?.forceProxy && typeof window !== "undefined") {
    const worker = resolveCivicFetchProxy();
    const targets = [
      ...(worker ? [`${worker}?url=${encodeURIComponent(url)}`] : []),
      ...PUBLIC_RELAYS.map((r) => relayUrl(r, url)),
    ];
    for (const target of targets) {
      const text = await attemptFetch(target, timeoutMs, "application/json,*/*");
      if (!text) continue;
      try {
        return JSON.parse(text) as T;
      } catch {
        /* try next relay */
      }
    }
    return null;
  }

  const text = await fetchTextWithCors(url, {
    timeoutMs,
    accept: "application/json,*/*",
  });
  if (!text) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

/** Race a promise against a hard deadline; returns fallback on timeout. */
export function withDeadline<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((resolve) => setTimeout(() => resolve(fallback), ms)),
  ]);
}
