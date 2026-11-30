/**
 * Free-tier calendar email via Google Apps Script (no Firebase Blaze).
 */

import { apiFetch } from "@/lib/api";
import { participantEmailsFromEvent } from "@shared/participantEmails";
import type { CivicCalendarEvent } from "@/lib/civicCalendarStorage";
import { computeSendAtIso } from "@/lib/civicCalendarStorage";

const APPS_SCRIPT_URL =
  typeof import.meta !== "undefined" && import.meta.env?.VITE_CALENDAR_APPS_SCRIPT_URL?.trim();

const WEBHOOK_SECRET =
  typeof import.meta !== "undefined" && import.meta.env?.VITE_CALENDAR_WEBHOOK_SECRET?.trim();

const CLOUD_REMINDER_URL =
  typeof import.meta !== "undefined" && import.meta.env?.VITE_CALENDAR_REMINDER_URL?.trim();

const CLOUD_INVITE_URL =
  typeof import.meta !== "undefined" && import.meta.env?.VITE_CALENDAR_INVITE_URL?.trim();

function eventPayload(ev: CivicCalendarEvent, organizerName?: string) {
  return {
    emails: participantEmailsFromEvent(ev),
    title: ev.title,
    date: ev.date,
    time: ev.time,
    location: ev.location,
    notes: ev.notes,
    type: ev.type,
    organizerName,
    eventId: ev.id,
  };
}

async function postAppsScript(body: Record<string, unknown>): Promise<boolean> {
  if (!APPS_SCRIPT_URL || !WEBHOOK_SECRET) return false;

  const payload = { ...body, secret: WEBHOOK_SECRET };

  try {
    const res = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) return false;
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean };
    return data.ok !== false;
  } catch {
    /* GET fallback — some Apps Script deployments handle GET more reliably */
  }

  try {
    const url =
      APPS_SCRIPT_URL +
      (APPS_SCRIPT_URL.includes("?") ? "&" : "?") +
      "payload=" +
      encodeURIComponent(JSON.stringify(payload));
    const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) return false;
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean };
    return data.ok !== false;
  } catch {
    return false;
  }
}

async function postCalendarEmail(
  apiPath: string,
  cloudUrl: string | false | undefined,
  body: Record<string, unknown>,
): Promise<boolean> {
  if (await postAppsScript(body)) return true;

  try {
    const res = await apiFetch(apiPath, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });
    if (res.ok) {
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean };
      if (data.ok !== false) return true;
    }
  } catch {
    /* try cloud */
  }

  if (!cloudUrl) return false;

  try {
    const res = await fetch(cloudUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) return false;
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean };
    return data.ok !== false;
  } catch {
    return false;
  }
}

export async function sendCalendarInviteEmail(
  ev: CivicCalendarEvent,
  organizerName?: string,
): Promise<boolean> {
  const emails = participantEmailsFromEvent(ev);
  if (!emails.length) return false;
  return postCalendarEmail(
    "/api/calendar/send-invite",
    CLOUD_INVITE_URL,
    { ...eventPayload(ev, organizerName), action: "send", kind: "invite" },
  );
}

export async function sendCalendarReminderEmail(
  ev: CivicCalendarEvent,
  organizerName?: string,
): Promise<boolean> {
  const emails = participantEmailsFromEvent(ev);
  if (!emails.length) return false;
  return postCalendarEmail(
    "/api/calendar/send-reminder",
    CLOUD_REMINDER_URL,
    { ...eventPayload(ev, organizerName), action: "send", kind: "reminder" },
  );
}

/** Schedule meeting-time reminder on Google Sheet (free — Apps Script cron sends it). */
export async function scheduleCalendarReminderOnSheet(
  ev: CivicCalendarEvent,
  organizerName?: string,
): Promise<boolean> {
  const emails = participantEmailsFromEvent(ev);
  if (!emails.length || !ev.date) return false;
  const sendAt = computeSendAtIso(ev.date, ev.time);
  if (!sendAt) return false;

  return postAppsScript({
    action: "schedule",
    kind: "reminder",
    sendAt,
    emails,
    eventId: ev.id,
    title: ev.title,
    date: ev.date,
    time: ev.time,
    location: ev.location,
    notes: ev.notes,
    type: ev.type,
    organizerName,
  });
}

export function isCalendarAppsScriptConfigured(): boolean {
  return Boolean(APPS_SCRIPT_URL && WEBHOOK_SECRET);
}
