/** api.data.gov / Congress.gov — browser + server */
import { resolveDataGovApiKey } from "@shared/dataGovCredentials";

const viteKey =
  typeof import.meta !== "undefined" && import.meta.env
    ? (import.meta.env.VITE_DATA_GOV_API_KEY as string | undefined)
    : undefined;

export const DATA_GOV_API_KEY = resolveDataGovApiKey(viteKey);
