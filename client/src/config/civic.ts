/** Google Civic Information API — browser + server */
import { resolveCivicApiKey } from "@shared/civicCredentials";

const viteKey =
  typeof import.meta !== "undefined" && import.meta.env
    ? (import.meta.env.VITE_CIVIC_API_KEY as string | undefined)
    : undefined;

export const CIVIC_API_KEY = resolveCivicApiKey(viteKey);
