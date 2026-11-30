/** Parse comma/semicolon/newline-separated participant emails. */
export function parseParticipantEmails(input: string | string[] | undefined | null): string[] {
  if (!input) return [];
  const raw = Array.isArray(input) ? input : String(input).split(/[,;\n]+/);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const piece of raw) {
    const email = piece.trim().toLowerCase();
    if (!email || !email.includes("@")) continue;
    if (seen.has(email)) continue;
    seen.add(email);
    out.push(email);
  }
  return out;
}

export function participantEmailsFromEvent(event: {
  participantEmails?: string[];
  remindEmail?: string;
}): string[] {
  if (event.participantEmails?.length) return parseParticipantEmails(event.participantEmails);
  return parseParticipantEmails(event.remindEmail);
}
