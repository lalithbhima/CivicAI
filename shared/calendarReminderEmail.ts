/**
 * CIVICAI Civic Calendar — formatted invite + reminder emails.
 */

export interface ReminderEmailPayload {
  title: string;
  date: string;
  time?: string;
  location?: string;
  notes?: string;
  type?: string;
  organizerName?: string;
}

export type CalendarEmailKind = "reminder" | "invite";

const APP_URL = "https://civicai-31f76.web.app/civic-calendar";
const FROM_LABEL = "civicaireminder@gmail.com";

function emailSafe(s: string): string {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function formatCalendarWhen(date: string, time?: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "")) {
    return [date, time].filter(Boolean).join(" · ");
  }
  const [y, m, d] = date.split("-").map(Number);
  let hh = 9;
  let mm = 0;
  if (time) {
    const h24 = time.trim().match(/^(\d{1,2}):(\d{2})/);
    if (h24) {
      hh = Number(h24[1]);
      mm = Number(h24[2]);
    }
  }
  const dt = new Date(y, m - 1, d, hh, mm);
  if (Number.isNaN(dt.getTime())) return [date, time].filter(Boolean).join(" · ");
  const dateLabel = dt.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  if (!time) return dateLabel;
  const timeLabel = dt.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return `${dateLabel} · ${timeLabel}`;
}

export function calendarEmailSubject(
  payload: ReminderEmailPayload,
  kind: CalendarEmailKind = "reminder",
): string {
  return kind === "invite"
    ? `You're invited · ${payload.title}`
    : `Reminder · ${payload.title}`;
}

export function reminderEmailSubject(payload: ReminderEmailPayload): string {
  return calendarEmailSubject(payload, "reminder");
}

export function calendarEmailText(
  payload: ReminderEmailPayload,
  kind: CalendarEmailKind = "reminder",
): string {
  const when = formatCalendarWhen(payload.date, payload.time);
  return [
    kind === "invite" ? "CIVICAI · Calendar invitation" : "CIVICAI · Meeting reminder",
    "",
    payload.title,
    when ? `When: ${when}` : "",
    payload.location ? `Where: ${payload.location}` : "",
    payload.type ? `Type: ${payload.type}` : "",
    payload.organizerName ? `From: ${payload.organizerName}` : "",
    payload.notes ? `\n${payload.notes}` : "",
    "",
    `Open Civic Calendar: ${APP_URL}`,
    "",
    `— CIVICAI · ${FROM_LABEL}`,
  ]
    .filter((line) => line !== "")
    .join("\n");
}

export function reminderEmailText(payload: ReminderEmailPayload): string {
  return calendarEmailText(payload, "reminder");
}

function metaRow(label: string, value?: string): string {
  if (!value) return "";
  return `<tr>
    <td style="padding:10px 0;width:92px;font-family:system-ui,-apple-system,sans-serif;font-size:12px;letter-spacing:0.04em;text-transform:uppercase;color:#64748b;vertical-align:top;">${label}</td>
    <td style="padding:10px 0;font-family:system-ui,-apple-system,sans-serif;font-size:15px;font-weight:600;color:#0f172a;">${emailSafe(value)}</td>
  </tr>`;
}

export function calendarEmailHtml(
  payload: ReminderEmailPayload,
  kind: CalendarEmailKind = "reminder",
): string {
  const when = formatCalendarWhen(payload.date, payload.time);
  const isInvite = kind === "invite";
  const kicker = isInvite ? "Invitation" : "Reminder";
  const heading = isInvite ? "You're invited" : "It's time";
  const subheading = isInvite
    ? "A civic event was added to a CIVICAI calendar"
    : "Your civic event is happening now";
  const badgeBg = isInvite ? "#dbeafe" : "#fce7f3";
  const badgeFg = isInvite ? "#1d4ed8" : "#be185d";
  const typeLabel = payload.type
    ? payload.type.charAt(0).toUpperCase() + payload.type.slice(1)
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>CIVICAI ${kicker}</title>
</head>
<body style="margin:0;padding:0;background:#0f172a;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:linear-gradient(180deg,#1e1b4b 0%,#0f172a 40%,#f1f5f9 40%);padding:28px 12px 40px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
          <tr>
            <td style="padding:8px 8px 20px;font-family:system-ui,-apple-system,sans-serif;">
              <div style="font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:#c4b5fd;">CIVICAI</div>
              <div style="font-size:13px;color:#94a3b8;margin-top:4px;">Civic Calendar</div>
            </td>
          </tr>
          <tr>
            <td style="background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 20px 50px rgba(15,23,42,0.28);">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="background:linear-gradient(135deg,#4f46e5 0%,#7c3aed 55%,#db2777 100%);padding:32px 36px;color:#fff;">
                    <span style="display:inline-block;font-family:system-ui,sans-serif;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;background:${badgeBg};color:${badgeFg};padding:5px 10px;border-radius:999px;">${kicker}</span>
                    <div style="font-size:28px;font-weight:800;margin-top:14px;line-height:1.2;letter-spacing:-0.02em;">${heading}</div>
                    <div style="font-size:14px;margin-top:8px;opacity:0.92;font-family:system-ui,sans-serif;">${subheading}</div>
                  </td>
                </tr>
                <tr>
                  <td style="padding:32px 36px 12px;">
                    <div style="font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:700;color:#0f172a;line-height:1.35;">${emailSafe(payload.title)}</div>
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:18px;border-top:1px solid #e2e8f0;">
                      ${metaRow("When", when)}
                      ${metaRow("Where", payload.location)}
                      ${metaRow("Type", typeLabel)}
                      ${metaRow("From", payload.organizerName)}
                    </table>
                    ${
                      payload.notes
                        ? `<div style="margin-top:8px;padding:16px 18px;background:#f8fafc;border-radius:12px;border-left:4px solid #7c3aed;font-family:system-ui,sans-serif;font-size:14px;line-height:1.55;color:#334155;white-space:pre-wrap;">${emailSafe(payload.notes)}</div>`
                        : ""
                    }
                    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0 8px;">
                      <tr>
                        <td style="border-radius:12px;background:linear-gradient(135deg,#4f46e5,#7c3aed);">
                          <a href="${APP_URL}" style="display:inline-block;padding:14px 22px;font-family:system-ui,sans-serif;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;">Open Civic Calendar →</a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td style="padding:16px 36px 28px;font-family:system-ui,sans-serif;font-size:11px;line-height:1.5;color:#94a3b8;border-top:1px solid #e2e8f0;">
                    Automated ${isInvite ? "invitation" : "reminder"} from CIVICAI Civic Calendar.<br />
                    Sent by ${FROM_LABEL} · Reply to this message if you have questions.
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function reminderEmailHtml(payload: ReminderEmailPayload): string {
  return calendarEmailHtml(payload, "reminder");
}
