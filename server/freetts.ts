/**
 * FreeTTS.org neural TTS (Jenny) — https://freetts.org/developers
 * Uses browser-style Origin/Referer so the free /api/tts endpoint accepts the call.
 */

const FREETTS_HEADERS = {
  "Content-Type": "application/json",
  Origin: "https://freetts.org",
  Referer: "https://freetts.org/",
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36",
} as const;

export const FREETTS_DEFAULT_VOICE = "en-US-JennyNeural";

export async function synthesizeFreeTts(
  text: string,
  voice = FREETTS_DEFAULT_VOICE,
): Promise<Buffer> {
  const spoken = text.replace(/\s+/g, " ").trim().slice(0, 1000);
  if (!spoken) throw new Error("text required");

  const apiKey = process.env.FREETTS_API_KEY?.trim();

  if (apiKey) {
    const res = await fetch("https://freetts.org/api/v1/tts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
      },
      body: JSON.stringify({
        text: spoken,
        voice,
        rate: "+0%",
        pitch: "+0Hz",
      }),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(`FreeTTS v1 ${res.status}: ${detail.slice(0, 200)}`);
    }
    const ct = res.headers.get("content-type") || "";
    if (ct.includes("audio")) {
      return Buffer.from(await res.arrayBuffer());
    }
    const json = (await res.json()) as { file_id?: string };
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
    body: JSON.stringify({
      text: spoken,
      voice,
      rate: "+0%",
      pitch: "+0Hz",
    }),
  });
  const created = (await create.json().catch(() => ({}))) as {
    file_id?: string;
    detail?: string;
    error?: string;
  };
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
