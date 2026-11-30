/**
 * Sync civic calendar reminders — Google Apps Script + Sheet (free) or Firestore fallback.
 */

import { deleteDoc, doc, setDoc, type Firestore } from "firebase/firestore";
import { db } from "@/config/firebase";
import { scheduleCalendarReminderOnSheet } from "@/lib/calendarEmailSend";
import { participantEmailsFromEvent } from "@shared/participantEmails";

export interface CalendarReminderEventLike {
  id: string;
  title: string;
  date: string;
  time?: string;
  location?: string;
  notes?: string;
  type: string;
  remindEmail?: string;
  participantEmails?: string[];
  emailReminderStatus?: string;
  createdAt?: string;
}

function computeSendAtIso(date: string, time?: string): string | null {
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

export interface CalendarReminderDoc {
  eventId: string;
  uid: string;
  email: string;
  emails: string[];
  title: string;
  date: string;
  time?: string;
  location?: string;
  notes?: string;
  type: string;
  sendAt: string;
  status: "scheduled" | "sent" | "failed";
  updatedAt: string;
  createdAt: string;
  error?: string;
}

function reminderDocId(uid: string, eventId: string): string {
  return `${uid}_${eventId}`.replace(/[/\\]/g, "_");
}

export async function syncCalendarReminder(
  userId: string | null | undefined,
  event: CalendarReminderEventLike,
  organizerName?: string,
): Promise<void> {
  const emails = participantEmailsFromEvent(event);
  if (!emails.length || !event.date) {
    await removeCalendarReminder(userId, event.id);
    return;
  }

  // Free tier: schedule on Google Sheet via Apps Script (no Blaze)
  await scheduleCalendarReminderOnSheet(event, organizerName);

  // Optional Firestore copy for signed-in users (processed if Cloud Functions deployed)
  if (!db || !userId) return;
  const sendAt = computeSendAtIso(event.date, event.time);
  if (!sendAt) return;

  const id = reminderDocId(userId, event.id);
  const ref = doc(db as Firestore, "calendarReminders", id);
  const now = new Date().toISOString();
  const payload: CalendarReminderDoc = {
    eventId: event.id,
    uid: userId,
    email: emails[0],
    emails,
    title: event.title,
    date: event.date,
    time: event.time,
    location: event.location,
    notes: event.notes,
    type: event.type,
    sendAt,
    status: event.emailReminderStatus === "sent" ? "sent" : "scheduled",
    updatedAt: now,
    createdAt: event.createdAt || now,
  };
  try {
    await setDoc(ref, payload, { merge: true });
  } catch {
    /* Firestore optional on free tier */
  }
}

export async function removeCalendarReminder(
  userId: string | null | undefined,
  eventId: string,
): Promise<void> {
  if (!db || !userId) return;
  try {
    await deleteDoc(doc(db as Firestore, "calendarReminders", reminderDocId(userId, eventId)));
  } catch {
    /* ignore */
  }
}
