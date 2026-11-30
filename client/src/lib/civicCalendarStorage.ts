/**
 * Civic calendar — user-entered events only (no seed templates in the UI).
 */

import type { CivicEventType } from "@/data/civicCalendarSeed";
import { scopedKey, loadJson, saveJson } from "@/lib/userScopedStorage";
import { syncCalendarReminder, removeCalendarReminder } from "@/lib/calendarReminderSync";
import { sendCalendarInviteEmail } from "@/lib/calendarEmailSend";
import { parseParticipantEmails, participantEmailsFromEvent } from "@shared/participantEmails";

export type { CivicEventType };

export type EmailReminderStatus = "none" | "scheduled" | "sent" | "failed";

export interface CivicCalendarEvent {
  id: string;
  title: string;
  date: string;
  time?: string;
  type: CivicEventType;
  location?: string;
  notes?: string;
  /** Email address(es) for automatic CIVICAI reminder emails — comma-separated ok */
  remindEmail?: string;
  /** Parsed participant list (preferred for multi-recipient sends) */
  participantEmails?: string[];
  /** @deprecated push reminders removed from UI */
  remindPush?: boolean;
  emailReminderStatus?: EmailReminderStatus;
  emailReminderSentAt?: string;
  /** Source id when added from Events recommendations */
  sourceEventId?: string;
  createdAt: string;
  fromSeed?: boolean;
}

const STORAGE_PREFIX = "civicai-civic-calendar";

function key(uid?: string | null): string {
  return scopedKey(STORAGE_PREFIX, uid);
}

function makeId(): string {
  return `ce-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function getUserEvents(userId?: string | null): CivicCalendarEvent[] {
  const list = loadJson<CivicCalendarEvent[]>(key(userId), []);
  return Array.isArray(list) ? list.filter((e) => e && !e.fromSeed) : [];
}

function persistUser(userId: string | null | undefined, list: CivicCalendarEvent[]): void {
  saveJson(key(userId), list);
}

/** User-entered events only — used by Civic Calendar UI. */
export function getCalendarEvents(userId?: string | null): CivicCalendarEvent[] {
  return getUserEvents(userId).sort((a, b) => {
    const d = a.date.localeCompare(b.date);
    if (d !== 0) return d;
    return (a.time || "").localeCompare(b.time || "");
  });
}

export const getEvents = getCalendarEvents;

export function computeSendAtIso(date: string, time?: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const [y, m, d] = date.split("-").map(Number);
  let hh = 9;
  let mm = 0;
  if (time) {
    const cleaned = time.trim();
    const ampm = cleaned.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    const h24 = cleaned.match(/^(\d{1,2}):(\d{2})$/);
    if (ampm) {
      hh = Number(ampm[1]) % 12;
      if (ampm[3].toUpperCase() === "PM") hh += 12;
      mm = Number(ampm[2]);
    } else if (h24) {
      hh = Number(h24[1]);
      mm = Number(h24[2]);
    }
  }
  const local = new Date(y, m - 1, d, hh, mm, 0, 0);
  if (Number.isNaN(local.getTime())) return null;
  return local.toISOString();
}

async function afterSave(
  userId: string | null | undefined,
  event: CivicCalendarEvent,
  options?: { sendInvites?: boolean; organizerName?: string },
): Promise<void> {
  const participants = participantEmailsFromEvent(event);
  if (participants.length) {
    await syncCalendarReminder(userId, event, options?.organizerName);
    if (options?.sendInvites) {
      await sendCalendarInviteEmail(event, options.organizerName);
    }
  } else {
    await removeCalendarReminder(userId, event.id);
  }
}

function normalizeParticipantFields(
  input: {
    remindEmail?: string;
    participantEmails?: string[];
  },
): { remindEmail?: string; participantEmails?: string[] } {
  const fromList = parseParticipantEmails(input.participantEmails);
  const fromText = parseParticipantEmails(input.remindEmail);
  const merged = parseParticipantEmails([...fromList, ...fromText]);
  if (!merged.length) {
    return { remindEmail: undefined, participantEmails: undefined };
  }
  return {
    remindEmail: merged.join(", "),
    participantEmails: merged,
  };
}

export function addCalendarEvent(
  userId: string | null | undefined,
  input: Omit<CivicCalendarEvent, "id" | "createdAt" | "fromSeed"> & { id?: string },
  options?: { sendInvites?: boolean; organizerName?: string },
): CivicCalendarEvent {
  const list = getUserEvents(userId);
  const participants = normalizeParticipantFields(input);
  const event: CivicCalendarEvent = {
    id: input.id || makeId(),
    title: input.title,
    date: input.date,
    time: input.time,
    type: input.type,
    location: input.location,
    notes: input.notes,
    remindEmail: participants.remindEmail,
    participantEmails: participants.participantEmails,
    remindPush: false,
    emailReminderStatus: participants.participantEmails?.length ? "scheduled" : "none",
    sourceEventId: input.sourceEventId,
    createdAt: new Date().toISOString(),
    fromSeed: false,
  };
  list.unshift(event);
  persistUser(userId, list);
  void afterSave(userId, event, {
    sendInvites: options?.sendInvites ?? Boolean(participants.participantEmails?.length),
    organizerName: options?.organizerName,
  });
  return event;
}

export function addEvent(
  input: Omit<CivicCalendarEvent, "id" | "createdAt" | "fromSeed"> & { id?: string },
  userId?: string | null,
  options?: { sendInvites?: boolean; organizerName?: string },
): CivicCalendarEvent {
  return addCalendarEvent(userId, input, options);
}

export function updateCalendarEvent(
  userId: string | null | undefined,
  id: string,
  patch: Partial<Omit<CivicCalendarEvent, "id" | "createdAt">>,
): CivicCalendarEvent | null {
  const list = getUserEvents(userId);
  const idx = list.findIndex((e) => e.id === id);
  if (idx < 0) return null;
  const nextParticipants =
    patch.remindEmail !== undefined || patch.participantEmails !== undefined
      ? normalizeParticipantFields({
          remindEmail: patch.remindEmail ?? list[idx].remindEmail,
          participantEmails: patch.participantEmails ?? list[idx].participantEmails,
        })
      : {
          remindEmail: list[idx].remindEmail,
          participantEmails: list[idx].participantEmails,
        };
  const nextEmail = nextParticipants.remindEmail;
  const dateChanged = patch.date !== undefined || patch.time !== undefined;
  const emailChanged =
    patch.remindEmail !== undefined ||
    patch.participantEmails !== undefined ||
    nextEmail !== list[idx].remindEmail;

  let emailReminderStatus = list[idx].emailReminderStatus || "none";
  if (patch.emailReminderStatus !== undefined) {
    emailReminderStatus = patch.emailReminderStatus;
  } else if (!nextEmail) {
    emailReminderStatus = "none";
  } else if (dateChanged || emailChanged) {
    emailReminderStatus = "scheduled";
  } else if (nextEmail && emailReminderStatus === "none") {
    emailReminderStatus = "scheduled";
  }

  list[idx] = {
    ...list[idx],
    ...patch,
    id: list[idx].id,
    createdAt: list[idx].createdAt,
    fromSeed: false,
    remindEmail: nextEmail,
    participantEmails: nextParticipants.participantEmails,
    remindPush: false,
    emailReminderStatus,
  };
  persistUser(userId, list);
  void afterSave(userId, list[idx]);
  return list[idx];
}

export function updateEvent(
  id: string,
  patch: Partial<Omit<CivicCalendarEvent, "id" | "createdAt">>,
  userId?: string | null,
): CivicCalendarEvent | null {
  return updateCalendarEvent(userId, id, patch);
}

export function removeCalendarEvent(userId: string | null | undefined, id: string): void {
  const list = getUserEvents(userId);
  persistUser(
    userId,
    list.filter((e) => e.id !== id),
  );
  void removeCalendarReminder(userId, id);
}

export function removeEvent(id: string, userId?: string | null): void {
  removeCalendarEvent(userId, id);
}

export function getUpcomingEvents(
  userId?: string | null,
  days = 30,
  now: Date = new Date(),
): CivicCalendarEvent[] {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + days);
  const startStr = start.toISOString().slice(0, 10);
  const endStr = end.toISOString().slice(0, 10);
  return getCalendarEvents(userId).filter((e) => e.date >= startStr && e.date <= endStr);
}

/** Events with email reminders due soon (for UI / local worker). */
export function getEventsNeedingReminder(
  userId?: string | null,
  now: Date = new Date(),
): CivicCalendarEvent[] {
  return getUpcomingEvents(userId, 3, now).filter(
    (e) => participantEmailsFromEvent(e).length > 0 && e.emailReminderStatus !== "sent",
  );
}

export async function emailParticipantsForEvent(
  userId: string | null | undefined,
  eventId: string,
  organizerName?: string,
): Promise<boolean> {
  const event = getUserEvents(userId).find((e) => e.id === eventId);
  if (!event) return false;
  return sendCalendarInviteEmail(event, organizerName);
}

export function markEmailReminderSent(
  userId: string | null | undefined,
  eventId: string,
): void {
  updateCalendarEvent(userId, eventId, {
    emailReminderStatus: "sent",
    emailReminderSentAt: new Date().toISOString(),
  });
}

export function categoryToEventType(category: string): CivicEventType {
  const c = category.toLowerCase();
  if (c.includes("volunteer")) return "volunteer";
  if (c.includes("education")) return "hearing";
  if (c.includes("community")) return "meeting";
  if (c.includes("celebration")) return "other";
  return "meeting";
}

/** Parse display or ISO dates into YYYY-MM-DD. */
export function toIsoDateString(input: string, fallbackIso?: string): string | null {
  if (fallbackIso && /^\d{4}-\d{2}-\d{2}$/.test(fallbackIso)) return fallbackIso;
  const raw = (input || "").trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10);
  const cleaned = raw.replace(/\s*—.*$/, "").replace(/\s*-\s*\d{1,2},?\s*\d{4}$/, "").trim();
  const d = new Date(cleaned);
  if (Number.isNaN(d.getTime())) return null;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function normalizeEventTime(time?: string): string | undefined {
  if (!time) return undefined;
  const t = time.trim();
  if (!t || /see agenda|tbd|tba/i.test(t)) return undefined;
  const ampm = t.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (ampm) {
    let hh = Number(ampm[1]) % 12;
    if (ampm[3].toUpperCase() === "PM") hh += 12;
    return `${String(hh).padStart(2, "0")}:${ampm[2]}`;
  }
  const h24 = t.match(/^(\d{1,2}):(\d{2})/);
  if (h24) return `${String(Number(h24[1])).padStart(2, "0")}:${h24[2]}`;
  return undefined;
}
