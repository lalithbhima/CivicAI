/**
 * When the app is open, send due CIVICAI calendar reminder emails at event time.
 */

import { sendCalendarReminderEmail } from "@/lib/calendarEmailSend";
import {
  computeSendAtIso,
  getCalendarEvents,
  markEmailReminderSent,
  type CivicCalendarEvent,
} from "@/lib/civicCalendarStorage";
import { participantEmailsFromEvent } from "@shared/participantEmails";

export async function flushDueCalendarReminders(userId?: string | null): Promise<number> {
  const now = Date.now();
  const events = getCalendarEvents(userId).filter(
    (e) => participantEmailsFromEvent(e).length > 0 && e.emailReminderStatus !== "sent",
  );
  let sent = 0;
  for (const ev of events) {
    const sendAt = computeSendAtIso(ev.date, ev.time);
    if (!sendAt) continue;
    const t = new Date(sendAt).getTime();
    if (t > now + 30_000) continue;
    if (now - t > 24 * 60 * 60 * 1000) continue;
    const ok = await sendCalendarReminderEmail(ev);
    if (ok) {
      markEmailReminderSent(userId, ev.id);
      sent += 1;
    }
  }
  return sent;
}
