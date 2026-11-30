const { onRequest } = require("firebase-functions/v2/https");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const { fetchNearby, DEFAULT_RADIUS } = require("./legistar");
const {
  sendOneReminder,
  sendCalendarInvite,
  processDueReminders,
} = require("./calendarReminders");

exports.eventsNearby = onRequest(
  { cors: true, region: "us-central1", timeoutSeconds: 60, memory: "512MiB" },
  async (req, res) => {
    if (req.method === "OPTIONS") {
      res.status(204).send("");
      return;
    }
    if (req.method !== "GET") {
      res.status(405).json({ error: "GET only" });
      return;
    }

    try {
      const zip = String(req.query.zip || "")
        .replace(/\D/g, "")
        .slice(0, 5);
      const radius = Math.min(200, Math.max(10, Number(req.query.radius) || DEFAULT_RADIUS));

      if (zip.length !== 5) {
        res.status(400).json({ error: "Valid 5-digit ZIP required" });
        return;
      }

      const result = await fetchNearby(zip, radius);
      res.set("Cache-Control", "public, max-age=300");
      res.json({
        events: result.events,
        jurisdiction: result.jurisdiction.label,
        regionalFallback: result.jurisdiction.regionalFallback ?? false,
        message: result.jurisdiction.regionalNote,
        sitesQueried: result.sitesQueried,
        sitesMatched: result.sitesMatched,
        radiusMiles: result.radiusMiles,
        live: true,
      });
    } catch (err) {
      res.status(500).json({ error: err.message || "Legistar API error" });
    }
  },
);

/**
 * FreeTTS neural TTS (Jenny) — https://freetts.org/developers
 * GET/POST /ttsSpeak?text=Hello&voice=en-US-JennyNeural
 */
const FREETTS_HEADERS = {
  "Content-Type": "application/json",
  Origin: "https://freetts.org",
  Referer: "https://freetts.org/",
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36",
};

async function synthesizeFreeTts(text, voice) {
  const apiKey = (process.env.FREETTS_API_KEY || "").trim();
  if (apiKey) {
    const res = await fetch("https://freetts.org/api/v1/tts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
      },
      body: JSON.stringify({ text, voice, rate: "+0%", pitch: "+0Hz" }),
    });
    if (!res.ok) throw new Error(`FreeTTS v1 ${res.status}`);
    const ct = res.headers.get("content-type") || "";
    if (ct.includes("audio")) return Buffer.from(await res.arrayBuffer());
    const json = await res.json();
    if (!json.file_id) throw new Error("FreeTTS v1: no file_id");
    const audio = await fetch(`https://freetts.org/api/audio/${json.file_id}`, {
      headers: { "x-api-key": apiKey },
    });
    if (!audio.ok) throw new Error(`FreeTTS audio ${audio.status}`);
    return Buffer.from(await audio.arrayBuffer());
  }

  const create = await fetch("https://freetts.org/api/tts", {
    method: "POST",
    headers: FREETTS_HEADERS,
    body: JSON.stringify({ text, voice, rate: "+0%", pitch: "+0Hz" }),
  });
  const created = await create.json().catch(() => ({}));
  if (!create.ok || !created.file_id) {
    throw new Error(created.detail || created.error || `FreeTTS create ${create.status}`);
  }
  const audio = await fetch(`https://freetts.org/api/audio/${created.file_id}`, {
    headers: {
      Origin: "https://freetts.org",
      Referer: "https://freetts.org/",
      "User-Agent": FREETTS_HEADERS["User-Agent"],
    },
  });
  if (!audio.ok) throw new Error(`FreeTTS audio ${audio.status}`);
  return Buffer.from(await audio.arrayBuffer());
}

exports.ttsSpeak = onRequest(
  { cors: true, region: "us-central1", timeoutSeconds: 60, memory: "256MiB" },
  async (req, res) => {
    if (req.method === "OPTIONS") {
      res.status(204).send("");
      return;
    }
    if (req.method !== "GET" && req.method !== "POST") {
      res.status(405).json({ error: "GET or POST only" });
      return;
    }

    try {
      const textRaw =
        req.method === "POST"
          ? String(req.body?.text || "")
          : String(req.query.text || "");
      const text = textRaw.replace(/\s+/g, " ").trim().slice(0, 1000);
      const voice = String(
        (req.method === "POST" ? req.body?.voice : req.query.voice) || "en-US-JennyNeural",
      ).slice(0, 80);

      if (!text) {
        res.status(400).json({ error: "text required" });
        return;
      }

      const buf = await synthesizeFreeTts(text, voice);

      res.set("Content-Type", "audio/mpeg");
      res.set("Cache-Control", "public, max-age=600");
      res.set("X-CIVICAI-TTS", `freetts:${voice}`);
      res.status(200).send(buf);
    } catch (err) {
      console.error("[ttsSpeak]", err);
      res.status(500).json({ error: err.message || "TTS failed" });
    }
  },
);

/** Send one CIVICAI calendar reminder email immediately. */
exports.sendCalendarReminder = onRequest(
  {
    cors: true,
    region: "us-central1",
    timeoutSeconds: 30,
    memory: "256MiB",
  },
  async (req, res) => {
    if (req.method === "OPTIONS") {
      res.status(204).send("");
      return;
    }
    if (req.method !== "POST") {
      res.status(405).json({ error: "POST only" });
      return;
    }
    try {
      const result = await sendOneReminder(req.body || {});
      if (!result.ok) {
        res.status(result.error?.includes("RESEND") || result.error?.includes("SMTP") ? 503 : 400).json(result);
        return;
      }
      res.json(result);
    } catch (err) {
      console.error("[sendCalendarReminder]", err);
      res.status(500).json({ ok: false, error: err.message || "Send failed" });
    }
  },
);

/** Send CIVICAI calendar invitation emails to participants immediately. */
exports.sendCalendarInvite = onRequest(
  {
    cors: true,
    region: "us-central1",
    timeoutSeconds: 30,
    memory: "256MiB",
  },
  async (req, res) => {
    if (req.method === "OPTIONS") {
      res.status(204).send("");
      return;
    }
    if (req.method !== "POST") {
      res.status(405).json({ error: "POST only" });
      return;
    }
    try {
      const result = await sendCalendarInvite(req.body || {});
      if (!result.ok) {
        res.status(result.error?.includes("RESEND") || result.error?.includes("SMTP") ? 503 : 400).json(result);
        return;
      }
      res.json(result);
    } catch (err) {
      console.error("[sendCalendarInvite]", err);
      res.status(500).json({ ok: false, error: err.message || "Send failed" });
    }
  },
);

/** Drain due Firestore calendar reminders (also callable manually). */
exports.processCalendarReminders = onRequest(
  {
    cors: true,
    region: "us-central1",
    timeoutSeconds: 60,
    memory: "256MiB",
  },
  async (req, res) => {
    if (req.method === "OPTIONS") {
      res.status(204).send("");
      return;
    }
    try {
      const out = await processDueReminders();
      res.json({ ok: true, ...out });
    } catch (err) {
      console.error("[processCalendarReminders]", err);
      res.status(500).json({ ok: false, error: err.message || "Process failed" });
    }
  },
);

/** Every 5 minutes — send due CIVICAI meeting reminder emails. */
exports.calendarReminderTick = onSchedule(
  {
    schedule: "every 5 minutes",
    region: "us-central1",
    timeoutSeconds: 60,
    memory: "256MiB",
  },
  async () => {
    const out = await processDueReminders();
    console.log("[calendarReminderTick]", JSON.stringify(out));
  },
);

const { housingSearch } = require("./housing");
exports.housingSearch = housingSearch;

const { lookupLocalOfficialsByAddress } = require("./localOfficials");

/** Live city / county / state / school-board officials for an address (server-side; no browser CORS). */
exports.localOfficials = onRequest(
  {
    cors: true,
    region: "us-central1",
    timeoutSeconds: 120,
    memory: "512MiB",
  },
  async (req, res) => {
    if (req.method === "OPTIONS") {
      res.status(204).send("");
      return;
    }
    if (req.method !== "GET" && req.method !== "POST") {
      res.status(405).json({ error: "GET or POST only" });
      return;
    }
    try {
      const address =
        (req.method === "POST"
          ? req.body?.address || req.body?.query
          : req.query.address || req.query.q) || "";
      const q = String(address).trim();
      if (q.length < 3) {
        res.status(400).json({ error: "address required (city or street)" });
        return;
      }
      const result = await lookupLocalOfficialsByAddress(q);
      res.set("Cache-Control", "public, max-age=300");
      res.json({ ...result, live: true });
    } catch (err) {
      console.error("[localOfficials]", err);
      res.status(500).json({ error: err.message || "Local officials lookup failed" });
    }
  },
);
