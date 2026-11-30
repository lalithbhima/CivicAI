/**
 * CIVICAI FreeTTS proxy — https://freetts.org/developers
 * Permanent backup when browser Edge WebSocket is blocked.
 */
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const FREETTS_HEADERS = {
  "Content-Type": "application/json",
  Origin: "https://freetts.org",
  Referer: "https://freetts.org/",
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36",
  Accept: "application/json, text/plain, */*",
};

const DEFAULT_VOICE = "en-US-JennyNeural";

function errMsg(err) {
  if (!err) return "TTS failed";
  if (typeof err === "string") return err;
  if (err.message) return String(err.message);
  if (err.detail) return typeof err.detail === "string" ? err.detail : JSON.stringify(err.detail);
  try {
    return JSON.stringify(err);
  } catch {
    return "TTS failed";
  }
}

async function synthesizeFreeTts(text, voice) {
  const spoken = String(text || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 1000);
  if (!spoken) throw new Error("text required");

  const create = await fetch("https://freetts.org/api/tts", {
    method: "POST",
    headers: FREETTS_HEADERS,
    body: JSON.stringify({
      text: spoken,
      voice: voice || DEFAULT_VOICE,
      rate: "+0%",
      pitch: "+0Hz",
    }),
  });
  const raw = await create.text();
  let created = {};
  try {
    created = JSON.parse(raw);
  } catch {
    throw new Error(`FreeTTS create ${create.status}: ${raw.slice(0, 160)}`);
  }
  if (!create.ok || !created.file_id) {
    throw new Error(errMsg(created.detail || created.error) || `FreeTTS create ${create.status}`);
  }

  const audio = await fetch(`https://freetts.org/api/audio/${created.file_id}`, {
    headers: {
      Origin: "https://freetts.org",
      Referer: "https://freetts.org/",
      "User-Agent": FREETTS_HEADERS["User-Agent"],
    },
  });
  if (!audio.ok) throw new Error(`FreeTTS audio ${audio.status}`);
  return audio.arrayBuffer();
}

/** Chunked Google Translate TTS fallback inside the worker. */
async function synthesizeGoogle(text) {
  const spoken = String(text || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 900);
  if (!spoken) throw new Error("text required");

  const chunks = [];
  let cur = "";
  for (const w of spoken.split(/\s+/)) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length > 150 && cur) {
      chunks.push(cur);
      cur = w;
    } else cur = next;
  }
  if (cur) chunks.push(cur);

  const parts = [];
  for (const chunk of chunks.slice(0, 10)) {
    const g =
      "https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=en&q=" +
      encodeURIComponent(chunk);
    const upstream = await fetch(g, {
      headers: { "User-Agent": FREETTS_HEADERS["User-Agent"] },
    });
    if (!upstream.ok) throw new Error(`Google TTS ${upstream.status}`);
    parts.push(new Uint8Array(await upstream.arrayBuffer()));
  }

  let total = 0;
  for (const p of parts) total += p.length;
  const out = new Uint8Array(total);
  let off = 0;
  for (const p of parts) {
    out.set(p, off);
    off += p.length;
  }
  return out.buffer;
}

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS });
    }

    const url = new URL(request.url);
    if (url.pathname !== "/tts" && url.pathname !== "/" && url.pathname !== "/api/tts") {
      return new Response("Not found", { status: 404, headers: CORS });
    }

    try {
      let text = "";
      let voice = DEFAULT_VOICE;
      if (request.method === "POST") {
        const body = await request.json().catch(() => ({}));
        text = body.text || "";
        voice = body.voice || voice;
      } else {
        text = url.searchParams.get("text") || "";
        voice = url.searchParams.get("voice") || voice;
      }

      let buf;
      let engine = "freetts";
      try {
        buf = await synthesizeFreeTts(text, voice);
      } catch (e) {
        engine = "google";
        buf = await synthesizeGoogle(text);
      }

      return new Response(buf, {
        status: 200,
        headers: {
          ...CORS,
          "Content-Type": "audio/mpeg",
          "Cache-Control": "public, max-age=600",
          "X-CIVICAI-TTS": `${engine}:${voice}`,
        },
      });
    } catch (err) {
      return Response.json(
        { error: errMsg(err) },
        { status: 502, headers: CORS },
      );
    }
  },
};
