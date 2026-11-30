/** api.data.gov / Congress.gov API key */
export const DATA_GOV_API_KEY_FALLBACK =
  "65lmQxr0cwn6msR9aQRA6l3ERnuSMkXSzqDMvMtv";

export function resolveDataGovApiKey(envKey?: string | null): string {
  const trimmed = envKey?.trim();
  if (trimmed) return trimmed;
  return DATA_GOV_API_KEY_FALLBACK;
}
