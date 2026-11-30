/** Preferred model — Google now routes new keys to 3.5 flash-lite */
export const GEMINI_MODEL_PREFERRED = "gemini-3.5-flash-lite" as const;

/**
 * Free-tier fallback chain (fast lite models first).
 * Tried in order until one responds.
 * Do NOT put heavy flash models first — uncapped gemini-3.6-flash took ~95s in timing tests.
 */
export const GEMINI_MODEL_CHAIN = [
  GEMINI_MODEL_PREFERRED,
  "gemini-flash-lite-latest",
  "gemini-3.1-flash-lite",
  "gemini-3.6-flash",
] as const;

export type GeminiModelId = (typeof GEMINI_MODEL_CHAIN)[number];

/** Primary export — first model in chain (resolved at runtime) */
export const GEMINI_MODEL_ID = GEMINI_MODEL_PREFERRED;

/** Optional build-time fallback — leave empty; use GEMINI_API_KEY / VITE_GEMINI_API_KEY in .env */
export const GEMINI_API_KEY_FALLBACK = "";

export function resolveGeminiApiKey(envKey?: string | null): string {
  const trimmed = envKey?.trim();
  if (trimmed) return trimmed;
  return GEMINI_API_KEY_FALLBACK;
}

function isRetryableModelError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  if (/no longer available|not found|404/i.test(msg)) return true;
  if (/429|quota|rate limit/i.test(msg)) return true;
  return false;
}

export { isRetryableModelError };
