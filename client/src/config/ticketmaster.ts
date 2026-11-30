import { resolveTicketmasterApiKey } from "@shared/ticketmasterCredentials";

const viteKey =
  typeof import.meta !== "undefined" && import.meta.env
    ? (import.meta.env.VITE_TICKETMASTER_API_KEY as string | undefined)
    : undefined;

export const TICKETMASTER_API_KEY = resolveTicketmasterApiKey(viteKey);
