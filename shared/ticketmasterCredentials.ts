/** Ticketmaster Discovery API — free at developer.ticketmaster.com */
export function resolveTicketmasterApiKey(envKey?: string | null): string {
  return envKey?.trim() || "";
}
