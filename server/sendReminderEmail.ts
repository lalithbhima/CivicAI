/**
 * Send CIVICAI calendar reminder / invitation emails (Gmail SMTP or Resend).
 */

import { parseParticipantEmails } from "../shared/participantEmails";
import {
  calendarEmailHtml,
  calendarEmailSubject,
  calendarEmailText,
  type CalendarEmailKind,
  type ReminderEmailPayload,
} from "../shared/calendarReminderEmail";

const DEFAULT_FROM = "CIVICAI Reminders <civicaireminder@gmail.com>";
const DEFAULT_SMTP_USER = "civicaireminder@gmail.com";

function normalizeRecipients(to: string | string[]): string[] {
  return parseParticipantEmails(to);
}

export async function sendReminderEmail(
  to: string | string[],
  payload: ReminderEmailPayload,
  env: NodeJS.ProcessEnv = process.env,
  kind: CalendarEmailKind = "reminder",
): Promise<{ ok: true; provider: string; sent: number } | { ok: false; error: string }> {
  const recipients = normalizeRecipients(to);
  if (!recipients.length) {
    return { ok: false, error: "Valid email required" };
  }

  const subject = calendarEmailSubject(payload, kind);
  const html = calendarEmailHtml(payload, kind);
  const text = calendarEmailText(payload, kind);
  const from =
    env.REMINDER_FROM_EMAIL?.trim() ||
    env.RESEND_FROM_EMAIL?.trim() ||
    DEFAULT_FROM;

  const smtpPass = env.SMTP_PASS?.trim();
  const smtpHost = env.SMTP_HOST?.trim() || (smtpPass ? "smtp.gmail.com" : "");
  const smtpUser = env.SMTP_USER?.trim() || (smtpPass ? DEFAULT_SMTP_USER : "");

  if (smtpPass && smtpHost) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const nodemailer = require("nodemailer") as {
        createTransport: (opts: unknown) => {
          sendMail: (mail: Record<string, unknown>) => Promise<unknown>;
        };
      };
      const transport = nodemailer.createTransport({
        host: smtpHost,
        port: Number(env.SMTP_PORT || 587),
        secure: env.SMTP_SECURE === "true",
        auth: { user: smtpUser, pass: smtpPass },
      });
      await transport.sendMail({
        from,
        to: recipients.join(", "),
        subject,
        text,
        html,
      });
      return { ok: true, provider: "smtp", sent: recipients.length };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : "SMTP failed" };
    }
  }

  const smtpUrl = env.SMTP_URL?.trim();
  if (smtpUrl) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const nodemailer = require("nodemailer") as {
        createTransport: (opts: unknown) => {
          sendMail: (mail: Record<string, unknown>) => Promise<unknown>;
        };
      };
      const transport = nodemailer.createTransport(smtpUrl);
      await transport.sendMail({
        from,
        to: recipients.join(", "),
        subject,
        text,
        html,
      });
      return { ok: true, provider: "smtp", sent: recipients.length };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : "SMTP failed" };
    }
  }

  const resendKey = env.RESEND_API_KEY?.trim();
  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ from, to: recipients, subject, html, text }),
      });
      if (!res.ok) {
        const body = await res.text();
        return { ok: false, error: `Resend ${res.status}: ${body.slice(0, 300)}` };
      }
      return { ok: true, provider: "resend", sent: recipients.length };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : "Resend failed" };
    }
  }

  return {
    ok: false,
    error:
      "No email provider configured. Set SMTP_PASS for civicaireminder@gmail.com (Gmail app password) or RESEND_API_KEY.",
  };
}
