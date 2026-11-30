/** Google Civic Information API key */
export const CIVIC_API_KEY_FALLBACK =
  "AIzaSyDy0ucnPXhUtMFbhCdLMJbEZEsHcenJfiU";

export function resolveCivicApiKey(envKey?: string | null): string {
  const trimmed = envKey?.trim();
  if (trimmed) return trimmed;
  return CIVIC_API_KEY_FALLBACK;
}
