/**
 * Process Firestore calendarReminders and send CIVICAI emails via Gmail or Resend.
 */

const admin = require("firebase-admin");
const nodemailer = require("nodemailer");

const DEFAULT_FROM = "CIVICAI Reminders <civicaireminder@gmail.com>";
const DEFAULT_SMTP_USER = "civicaireminder@gmail.com";

function parseParticipantEmails(input) {
  if (!input) return [];
  const raw = Array.isArray(input) ? input : String(input).split(/[,;\n]+/);
  const seen = new Set();
  const out = [];
  for (const piece of raw) {
    const email = String(piece).trim().toLowerCase();
    if (!email || !email.includes("@") || seen.has(email)) continue;
    seen.add(email);
    out.push(email);
  }
  return out;
}

function safe(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function calendarEmailSubject(payload, kind = "reminder") {
  if (kind === "invite") return `CIVICAI Calendar Invite — ${payload.title}`;
  return `CIVICAI Reminder Meeting — ${payload.title}`;
}

function calendarEmailText(payload, kind = "reminder") {
  const when = [payload.date, payload.time].filter(Boolean).join(" · ");
  const intro =
    kind === "invite"
      ? "You have been invited to a civic calendar event on CIVICAI:"
      : "You have a civic calendar event coming up:";
  const footer =
    kind === "invite"
      ? "Open CIVICAI → Civic Calendar to view details and add this event to your schedule."
      : "Open CIVICAI to review your Civic Calendar and prepare.";

  return [
    kind === "invite" ? "CIVICAI Calendar Invitation" : "CIVICAI Reminder Meeting",
    "",
    intro,
    "",
    payload.title,
    when ? `When: ${when}` : null,
    payload.location ? `Where: ${payload.location}` : null,
    payload.type ? `Type: ${payload.type}` : null,
    payload.organizerName ? `Organizer: ${payload.organizerName}` : null,
    payload.notes ? `\nNotes:\n${payload.notes}` : null,
    "",
    footer,
    "",
    "— CIVICAI (civicaireminder@gmail.com)",
  ]
    .filter((line) => line != null && line !== "")
    .join("\n");
}

function calendarEmailHtml(payload, kind = "reminder") {
  const when = [payload.date, payload.time].filter(Boolean).join(" · ");
  const heading = kind === "invite" ? "Calendar Invitation" : "Reminder Meeting";
  const subheading =
    kind === "invite"
      ? "You are invited to a civic calendar event"
      : "Your civic calendar event is coming up";
  const footerNote =
    kind === "invite"
      ? "Invitation sent from CIVICAI Civic Calendar (civicaireminder@gmail.com)."
      : "Automated reminder from CIVICAI Civic Calendar (civicaireminder@gmail.com).";
  const cta =
    kind === "invite"
      ? "Open CIVICAI → Civic Calendar to view details and add this to your schedule."
      : "Open CIVICAI → Civic Calendar to review details and prepare your comments or questions.";

  return `<!DOCTYPE html>
<html><body style="margin:0;padding:0;background:#f1f5f9;font-family:Georgia,serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:32px 16px;">
<tr><td align="center">
<table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 8px 30px rgba(15,23,42,0.08);">
<tr><td style="background:linear-gradient(135deg,#2563eb,#7c3aed);padding:28px 32px;color:#fff;">
<div style="font-size:12px;letter-spacing:0.14em;text-transform:uppercase;opacity:0.9;font-family:system-ui,sans-serif;">CIVICAI</div>
<div style="font-size:26px;font-weight:700;margin-top:8px;">${heading}</div>
<div style="font-size:14px;margin-top:8px;opacity:0.95;font-family:system-ui,sans-serif;">${subheading}</div>
</td></tr>
<tr><td style="padding:28px 32px;color:#0f172a;">
<div style="font-size:20px;font-weight:700;margin-bottom:16px;">${safe(payload.title)}</div>
<table width="100%" style="font-family:system-ui,sans-serif;font-size:14px;color:#334155;">
${when ? `<tr><td style="padding:6px 0;width:88px;color:#64748b;">When</td><td style="padding:6px 0;font-weight:600;">${safe(when)}</td></tr>` : ""}
${payload.location ? `<tr><td style="padding:6px 0;color:#64748b;">Where</td><td style="padding:6px 0;">${safe(payload.location)}</td></tr>` : ""}
${payload.type ? `<tr><td style="padding:6px 0;color:#64748b;">Type</td><td style="padding:6px 0;text-transform:capitalize;">${safe(payload.type)}</td></tr>` : ""}
${payload.organizerName ? `<tr><td style="padding:6px 0;color:#64748b;">Organizer</td><td style="padding:6px 0;">${safe(payload.organizerName)}</td></tr>` : ""}
</table>
${
  payload.notes
    ? `<div style="margin-top:20px;padding:14px 16px;background:#f8fafc;border-radius:10px;border:1px solid #e2e8f0;font-family:system-ui,sans-serif;font-size:13px;color:#475569;white-space:pre-wrap;">${safe(payload.notes)}</div>`
    : ""
}
<p style="margin:24px 0 0;font-family:system-ui,sans-serif;font-size:13px;color:#64748b;">${cta}</p>
</td></tr>
<tr><td style="padding:16px 32px 24px;font-family:system-ui,sans-serif;font-size:11px;color:#94a3b8;border-top:1px solid #e2e8f0;">${footerNote}</td></tr>
</table>
</td></tr></table>
</body></html>`;
}

function reminderEmailSubject(title) {
  return calendarEmailSubject({ title }, "reminder");
}

function reminderEmailText(payload) {
  return calendarEmailText(payload, "reminder");
}

function reminderEmailHtml(payload) {
  return calendarEmailHtml(payload, "reminder");
}

function getFromAddress() {
  return (
    (process.env.REMINDER_FROM_EMAIL || process.env.RESEND_FROM_EMAIL || "").trim() ||
    DEFAULT_FROM
  );
}

function getSmtpTransport() {
  const pass = (process.env.SMTP_PASS || "").trim();
  const url = (process.env.SMTP_URL || "").trim();
  if (url) return nodemailer.createTransport(url);
  if (!pass) return null;
  const host = (process.env.SMTP_HOST || "smtp.gmail.com").trim();
  const user = (process.env.SMTP_USER || DEFAULT_SMTP_USER).trim();
  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user, pass },
  });
}

async function sendViaSmtp(recipients, payload, kind) {
  const transport = getSmtpTransport();
  if (!transport) return { ok: false, error: "SMTP not configured" };
  const from = getFromAddress();
  const subject = calendarEmailSubject(payload, kind);
  const html = calendarEmailHtml(payload, kind);
  const text = calendarEmailText(payload, kind);
  try {
    await transport.sendMail({
      from,
      to: recipients.join(", "),
      subject,
      html,
      text,
    });
    return { ok: true, provider: "smtp", sent: recipients.length };
  } catch (err) {
    return { ok: false, error: err.message || "SMTP failed" };
  }
}

async function sendViaResend(recipients, payload, kind) {
  const key = (process.env.RESEND_API_KEY || "").trim();
  if (!key) return { ok: false, error: "RESEND_API_KEY not set" };
  const from = getFromAddress();
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: recipients,
      subject: calendarEmailSubject(payload, kind),
      html: calendarEmailHtml(payload, kind),
      text: calendarEmailText(payload, kind),
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    return { ok: false, error: `Resend ${res.status}: ${body.slice(0, 280)}` };
  }
  return { ok: true, provider: "resend", sent: recipients.length };
}

async function sendCalendarEmail(recipients, payload, kind = "reminder") {
  const list = parseParticipantEmails(recipients);
  if (!list.length) return { ok: false, error: "Valid email required" };

  const smtp = await sendViaSmtp(list, payload, kind);
  if (smtp.ok) return smtp;

  const resend = await sendViaResend(list, payload, kind);
  if (resend.ok) return resend;

  return {
    ok: false,
    error:
      smtp.error && resend.error
        ? `${smtp.error}; ${resend.error}`
        : smtp.error || resend.error || "Email send failed",
  };
}

function normalizePayload(body) {
  return {
    title: String(body.title || "Civic event").slice(0, 200),
    date: String(body.date || "").slice(0, 40),
    time: body.time ? String(body.time).slice(0, 40) : undefined,
    location: body.location ? String(body.location).slice(0, 200) : undefined,
    notes: body.notes ? String(body.notes).slice(0, 2000) : undefined,
    type: body.type ? String(body.type).slice(0, 40) : undefined,
    organizerName: body.organizerName ? String(body.organizerName).slice(0, 80) : undefined,
  };
}

function recipientsFromBody(body) {
  if (Array.isArray(body.emails)) return parseParticipantEmails(body.emails);
  if (body.email) return parseParticipantEmails(body.email);
  return [];
}

/**
 * Send one reminder immediately (HTTP body payload).
 */
async function sendOneReminder(body) {
  const recipients = recipientsFromBody(body);
  if (!recipients.length) return { ok: false, error: "Valid email required" };
  return sendCalendarEmail(recipients, normalizePayload(body), "reminder");
}

/**
 * Send calendar invitation to participants immediately.
 */
async function sendCalendarInvite(body) {
  const recipients = recipientsFromBody(body);
  if (!recipients.length) return { ok: false, error: "Valid email required" };
  return sendCalendarEmail(recipients, normalizePayload(body), "invite");
}

function ensureAdmin() {
  if (!admin.apps.length) {
    admin.initializeApp();
  }
  return admin.firestore();
}

/**
 * Drain due Firestore reminders (status=scheduled, sendAt <= now).
 */
async function processDueReminders() {
  const db = ensureAdmin();
  const nowIso = new Date().toISOString();
  const snap = await db
    .collection("calendarReminders")
    .where("sendAt", "<=", nowIso)
    .limit(80)
    .get();

  const results = [];
  for (const docSnap of snap.docs) {
    const data = docSnap.data() || {};
    if (data.status && data.status !== "scheduled") continue;
    const recipients = data.emails
      ? parseParticipantEmails(data.emails)
      : parseParticipantEmails(data.email);
    const send = await sendCalendarEmail(recipients, {
      title: data.title,
      date: data.date,
      time: data.time,
      location: data.location,
      notes: data.notes,
      type: data.type,
      organizerName: data.organizerName,
    }, "reminder");
    if (send.ok) {
      await docSnap.ref.set(
        {
          status: "sent",
          sentAt: nowIso,
          updatedAt: nowIso,
          error: admin.firestore.FieldValue.delete(),
        },
        { merge: true },
      );
      results.push({ id: docSnap.id, ok: true, sent: send.sent });
    } else {
      await docSnap.ref.set(
        { status: "failed", error: send.error, updatedAt: nowIso },
        { merge: true },
      );
      results.push({ id: docSnap.id, ok: false, error: send.error });
    }
  }
  return { checked: snap.size, results };
}

module.exports = {
  sendOneReminder,
  sendCalendarInvite,
  processDueReminders,
  reminderEmailSubject,
  reminderEmailHtml,
  reminderEmailText,
  parseParticipantEmails,
};
