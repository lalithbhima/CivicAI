/**
 * CIVICAI Civic Calendar — paste this into civicaireminder@gmail.com ONLY.
 *
 * Signed in as: civicaireminder@gmail.com
 * From address: civicaireminder@gmail.com  (whoever deploys = sender)
 * To address:   the user's personal email from Civic Calendar
 * When:         at the event date/time (trigger checks every 5 minutes)
 *
 * SETUP IN THIS ACCOUNT:
 * 1. sheets.new → Extensions → Apps Script → delete default code → paste this file → Save
 * 2. Gear → Project Settings → Script properties → Add:
 *      WEBHOOK_SECRET = civicai-calendar-webhook-31f76-2026
 * 3. Select setupSheet → Run → Approve Sheets
 * 4. Select authorizeAndTestEmail → Run → Approve Mail
 *    You should get a test email FROM civicaireminder@gmail.com
 * 5. Deploy → New deployment → Web app
 *      Execute as: Me (civicaireminder@gmail.com)
 *      Who has access: Anyone
 *    Copy the /exec URL into CivicAI
 * 6. Triggers (clock) → Add trigger
 *      Function: processDueReminders
 *      Event: Time-driven → Every 5 minutes
 */

const SCRIPT_VERSION = "civicai-calendar-v4-formatted";
const REPLY_EMAIL = "civicaireminder@gmail.com";
const FROM_NAME = "CIVICAI";
const APP_URL = "https://civicai-31f76.web.app/civic-calendar";

const SHEET_NAME = "CalendarEmails";
const HEADERS = [
  "CreatedAt",
  "SendAt",
  "Status",
  "Kind",
  "Emails",
  "Title",
  "Date",
  "Time",
  "Location",
  "Type",
  "Notes",
  "Organizer",
  "Error",
];

function getSecret_() {
  return PropertiesService.getScriptProperties().getProperty("WEBHOOK_SECRET") || "";
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

function safe_(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function parseEmails_(input) {
  if (!input) return [];
  const raw = Array.isArray(input) ? input : String(input).split(/[,;\n]+/);
  const seen = {};
  const out = [];
  for (var i = 0; i < raw.length; i++) {
    var email = String(raw[i]).trim().toLowerCase();
    if (!email || email.indexOf("@") < 1 || seen[email]) continue;
    seen[email] = true;
    out.push(email);
  }
  return out;
}

function formatWhen_(dateStr, timeStr) {
  try {
    var parts = String(dateStr || "").split("-");
    if (parts.length !== 3) return [dateStr, timeStr].filter(Boolean).join(" · ");
    var y = Number(parts[0]);
    var mo = Number(parts[1]) - 1;
    var d = Number(parts[2]);
    var hh = 9;
    var mm = 0;
    if (timeStr) {
      var h24 = String(timeStr).match(/^(\d{1,2}):(\d{2})/);
      if (h24) {
        hh = Number(h24[1]);
        mm = Number(h24[2]);
      }
    }
    var dt = new Date(y, mo, d, hh, mm);
    var tz = Session.getScriptTimeZone() || "America/Los_Angeles";
    var dateLabel = Utilities.formatDate(dt, tz, "EEEE, MMMM d, yyyy");
    if (!timeStr) return dateLabel;
    return dateLabel + " · " + Utilities.formatDate(dt, tz, "h:mm a");
  } catch (e) {
    return [dateStr, timeStr].filter(Boolean).join(" · ");
  }
}

function subject_(payload, kind) {
  return kind === "invite" ? "You're invited · " + payload.title : "Reminder · " + payload.title;
}

function textBody_(payload, kind) {
  var when = formatWhen_(payload.date, payload.time);
  var lines = [
    kind === "invite" ? "CIVICAI · Calendar invitation" : "CIVICAI · Meeting reminder",
    "",
    payload.title,
  ];
  if (when) lines.push("When: " + when);
  if (payload.location) lines.push("Where: " + payload.location);
  if (payload.type) lines.push("Type: " + payload.type);
  if (payload.organizerName) lines.push("From: " + payload.organizerName);
  if (payload.notes) lines.push("\n" + payload.notes);
  lines.push("", "Open Civic Calendar: " + APP_URL, "", "— CIVICAI · " + REPLY_EMAIL);
  return lines.join("\n");
}

function metaRow_(label, value) {
  if (!value) return "";
  return (
    "<tr><td style='padding:10px 0;width:92px;font-family:system-ui,sans-serif;font-size:12px;letter-spacing:0.04em;text-transform:uppercase;color:#64748b;vertical-align:top;'>" +
    label +
    "</td><td style='padding:10px 0;font-family:system-ui,sans-serif;font-size:15px;font-weight:600;color:#0f172a;'>" +
    safe_(value) +
    "</td></tr>"
  );
}

function htmlBody_(payload, kind) {
  var when = formatWhen_(payload.date, payload.time);
  var isInvite = kind === "invite";
  var kicker = isInvite ? "Invitation" : "Reminder";
  var heading = isInvite ? "You're invited" : "It's time";
  var sub = isInvite
    ? "A civic event was added to a CIVICAI calendar"
    : "Your civic event is happening now";
  var badgeBg = isInvite ? "#dbeafe" : "#fce7f3";
  var badgeFg = isInvite ? "#1d4ed8" : "#be185d";
  var typeLabel = payload.type
    ? String(payload.type).charAt(0).toUpperCase() + String(payload.type).slice(1)
    : "";

  return (
    "<!DOCTYPE html><html lang='en'><head><meta charset='utf-8'/><meta name='viewport' content='width=device-width,initial-scale=1'/></head>" +
    "<body style='margin:0;padding:0;background:#0f172a;'>" +
    "<table width='100%' cellpadding='0' cellspacing='0' style='background:linear-gradient(180deg,#1e1b4b 0%,#0f172a 40%,#f1f5f9 40%);padding:28px 12px 40px;'>" +
    "<tr><td align='center'><table width='600' cellpadding='0' cellspacing='0' style='max-width:600px;width:100%;'>" +
    "<tr><td style='padding:8px 8px 20px;font-family:system-ui,sans-serif;'>" +
    "<div style='font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:#c4b5fd;'>CIVICAI</div>" +
    "<div style='font-size:13px;color:#94a3b8;margin-top:4px;'>Civic Calendar</div></td></tr>" +
    "<tr><td style='background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 20px 50px rgba(15,23,42,0.28);'>" +
    "<table width='100%' cellpadding='0' cellspacing='0'><tr><td style='background:linear-gradient(135deg,#4f46e5 0%,#7c3aed 55%,#db2777 100%);padding:32px 36px;color:#fff;'>" +
    "<span style='display:inline-block;font-family:system-ui,sans-serif;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;background:" +
    badgeBg +
    ";color:" +
    badgeFg +
    ";padding:5px 10px;border-radius:999px;'>" +
    kicker +
    "</span>" +
    "<div style='font-size:28px;font-weight:800;margin-top:14px;line-height:1.2;letter-spacing:-0.02em;'>" +
    heading +
    "</div>" +
    "<div style='font-size:14px;margin-top:8px;opacity:0.92;font-family:system-ui,sans-serif;'>" +
    sub +
    "</div></td></tr>" +
    "<tr><td style='padding:32px 36px 12px;'>" +
    "<div style=\"font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:700;color:#0f172a;line-height:1.35;\">" +
    safe_(payload.title) +
    "</div>" +
    "<table width='100%' cellpadding='0' cellspacing='0' style='margin-top:18px;border-top:1px solid #e2e8f0;'>" +
    metaRow_("When", when) +
    metaRow_("Where", payload.location) +
    metaRow_("Type", typeLabel) +
    metaRow_("From", payload.organizerName) +
    "</table>" +
    (payload.notes
      ? "<div style='margin-top:8px;padding:16px 18px;background:#f8fafc;border-radius:12px;border-left:4px solid #7c3aed;font-family:system-ui,sans-serif;font-size:14px;line-height:1.55;color:#334155;white-space:pre-wrap;'>" +
        safe_(payload.notes) +
        "</div>"
      : "") +
    "<table cellpadding='0' cellspacing='0' style='margin:28px 0 8px;'><tr><td style='border-radius:12px;background:linear-gradient(135deg,#4f46e5,#7c3aed);'>" +
    "<a href='" +
    APP_URL +
    "' style='display:inline-block;padding:14px 22px;font-family:system-ui,sans-serif;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;'>Open Civic Calendar →</a>" +
    "</td></tr></table></td></tr>" +
    "<tr><td style='padding:16px 36px 28px;font-family:system-ui,sans-serif;font-size:11px;line-height:1.5;color:#94a3b8;border-top:1px solid #e2e8f0;'>" +
    "Automated " +
    (isInvite ? "invitation" : "reminder") +
    " from CIVICAI Civic Calendar.<br/>Sent by " +
    safe_(REPLY_EMAIL) +
    " · Reply to this message if you have questions.</td></tr>" +
    "</table></td></tr></table></td></tr></table></body></html>"
  );
}

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    setupSheet();
    sheet = ss.getSheetByName(SHEET_NAME);
  }
  return sheet;
}

function setupSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  sheet.clear();
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  sheet.setFrozenRows(1);
  sheet.getRange("A:A").setNumberFormat("yyyy-mm-dd hh:mm:ss");
  sheet.getRange("B:B").setNumberFormat("yyyy-mm-dd hh:mm:ss");
}

function normalizePayload_(body) {
  return {
    title: String(body.title || "Civic event").slice(0, 200),
    date: String(body.date || "").slice(0, 40),
    time: body.time ? String(body.time).slice(0, 40) : "",
    location: body.location ? String(body.location).slice(0, 200) : "",
    notes: body.notes ? String(body.notes).slice(0, 2000) : "",
    type: body.type ? String(body.type).slice(0, 40) : "",
    organizerName: body.organizerName ? String(body.organizerName).slice(0, 80) : "",
  };
}

function isValidEmail_(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

function getExecutionInfo_() {
  var effective = "";
  try {
    effective = Session.getEffectiveUser().getEmail() || "(none)";
  } catch (e) {
    effective = "unknown";
  }
  return { effectiveUser: effective };
}

function activeExecutorEmail_() {
  try {
    return String(Session.getEffectiveUser().getEmail() || "").trim();
  } catch (e) {
    return "";
  }
}

function sendCalendarMail_(toList, subject, plainBody, htmlBody) {
  var mailOptions = {
    to: toList.join(","),
    subject: subject,
    body: plainBody,
    htmlBody: htmlBody,
    name: FROM_NAME,
    replyTo: REPLY_EMAIL,
  };
  MailApp.sendEmail(mailOptions);
}

function isFromAliasError_(msg) {
  var m = String(msg || "").toLowerCase();
  return m.indexOf("replyto") >= 0 || m.indexOf("invalid argument") >= 0;
}

function sendMail_(recipients, payload, kind) {
  var list = parseEmails_(recipients);
  if (!list.length) return { ok: false, error: "No valid emails" };
  var html = htmlBody_(payload, kind);
  var text = textBody_(payload, kind);
  var subj = subject_(payload, kind);
  var execInfo = getExecutionInfo_();

  try {
    sendCalendarMail_(list, subj, text, html);
    return {
      ok: true,
      sent: list.length,
      provider: "mailapp",
      replyTo: REPLY_EMAIL,
      executor: execInfo.effectiveUser,
    };
  } catch (err1) {
    var message = String(err1.message || err1);
    if (isFromAliasError_(message)) {
      try {
        MailApp.sendEmail({
          to: list.join(","),
          subject: subj,
          body: text,
          htmlBody: html,
          name: FROM_NAME,
        });
        return {
          ok: true,
          sent: list.length,
          provider: "mailapp",
          note: "Sent without replyTo after: " + message,
          executor: execInfo.effectiveUser,
        };
      } catch (err2) {
        message = String(err2.message || err2);
      }
    }
    return {
      ok: false,
      error:
        message +
        " Deploy must use Execute as: Me. Effective user: " +
        execInfo.effectiveUser +
        ". Run authorizeAndTestEmail() once.",
    };
  }
}

/**
 * RUN ONCE (▶ Run) — grants MailApp permission and sends a test to your inbox.
 */
function authorizeAndTestEmail() {
  var testTo = activeExecutorEmail_() || REPLY_EMAIL;
  var subject = "CIVICAI Calendar test — email is working";
  var body =
    "If you received this, Civic Calendar invites/reminders from this Sheet are configured.\n\n" +
    "Script: " +
    SCRIPT_VERSION +
    "\n" +
    "Reply-To for calendar emails: " +
    REPLY_EMAIL +
    "\n" +
    "Time: " +
    new Date().toString();

  MailApp.sendEmail({
    to: testTo,
    subject: subject,
    body: body,
    name: FROM_NAME,
    replyTo: REPLY_EMAIL,
  });
  Logger.log("Test email sent to " + testTo);
}

function appendRow_(row) {
  var sheet = getSheet_();
  sheet.appendRow(row);
}

function scheduleReminder_(body) {
  var emails = parseEmails_(body.emails || body.email);
  if (!emails.length) return { ok: false, error: "No valid emails" };
  var payload = normalizePayload_(body);
  var sendAt = body.sendAt;
  if (!sendAt) return { ok: false, error: "sendAt required" };

  // Upsert: remove prior scheduled row for same eventId if provided
  if (body.eventId) {
    cancelScheduled_(body.eventId, emails.join(","), payload.title);
  }

  appendRow_([
    new Date(),
    new Date(sendAt),
    "scheduled",
    "reminder",
    emails.join(", "),
    payload.title,
    payload.date,
    payload.time,
    payload.location,
    payload.type,
    payload.notes,
    payload.organizerName,
    "",
  ]);
  return { ok: true, scheduled: true };
}

function cancelScheduled_(eventId, emails, title) {
  var sheet = getSheet_();
  var data = sheet.getDataRange().getValues();
  for (var r = data.length - 1; r >= 1; r--) {
    var row = data[r];
    if (row[2] === "scheduled" && row[3] === "reminder" && row[5] === title && row[4] === emails) {
      sheet.deleteRow(r + 1);
    }
  }
}

function authorize_(body) {
  var secret = getSecret_();
  if (!secret) return { ok: false, error: "Set WEBHOOK_SECRET in Script properties" };
  if (String(body.secret || "") !== secret) return { ok: false, error: "Unauthorized" };
  return { ok: true };
}

function handleRequest_(body) {
  var auth = authorize_(body);
  if (!auth.ok) return auth;

  var action = String(body.action || "send");
  var kind = String(body.kind || "invite");
  var payload = normalizePayload_(body);
  var emails = body.emails || body.email;

  if (action === "schedule") {
    return scheduleReminder_(body);
  }

  var result = sendMail_(emails, payload, kind);
  appendRow_([
    new Date(),
    new Date(),
    result.ok ? "sent" : "failed",
    kind,
    parseEmails_(emails).join(", "),
    payload.title,
    payload.date,
    payload.time,
    payload.location,
    payload.type,
    payload.notes,
    payload.organizerName,
    result.ok ? "" : result.error,
  ]);
  return result;
}

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents);
    return json_(handleRequest_(body));
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  }
}

function doGet(e) {
  if (e && (e.parameter.payload || e.parameter.data)) {
    try {
      var raw = e.parameter.payload || e.parameter.data;
      var body = JSON.parse(raw);
      return json_(handleRequest_(body));
    } catch (err) {
      return json_({ ok: false, error: String(err.message || err) });
    }
  }

  var quota = "";
  try {
    quota = " MailApp quota remaining: " + MailApp.getRemainingDailyQuota() + ".";
  } catch (ex) {
    quota = " Run authorizeAndTestEmail() to grant Mail permission.";
  }
  var execInfo = getExecutionInfo_();
  return ContentService.createTextOutput(
    SCRIPT_VERSION +
      " — CIVICAI Civic Calendar email handler is running." +
      quota +
      " Reply-To: " +
      REPLY_EMAIL +
      ". Deploy: Execute as Me | Anyone. Effective user: " +
      execInfo.effectiveUser +
      ".",
  );
}

/** Time-driven trigger — every 5 minutes */
function processDueReminders() {
  var sheet = getSheet_();
  var data = sheet.getDataRange().getValues();
  var now = new Date();
  for (var r = 1; r < data.length; r++) {
    var row = data[r];
    if (row[2] !== "scheduled" || row[3] !== "reminder") continue;
    var sendAt = row[1];
    if (!sendAt || sendAt > now) continue;

    var payload = {
      title: row[5],
      date: row[6],
      time: row[7],
      location: row[8],
      type: row[9],
      notes: row[10],
      organizerName: row[11],
    };
    var result = sendMail_(row[4], payload, "reminder");
    sheet.getRange(r + 1, 3).setValue(result.ok ? "sent" : "failed");
    sheet.getRange(r + 1, 13).setValue(result.ok ? "" : result.error);
  }
}
