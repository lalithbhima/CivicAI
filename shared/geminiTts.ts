/**
 * Gemini TTS via Google AI Studio REST API.
 * Cheapest path: gemini-2.5-flash-preview-tts + Kore.
 * Voice name is never shown in the UI (speaks as CIVICAI).
 */

import { stripAiFormatting } from "./aiText";

/** Flash TTS only — lowest cost / token use for speech. */
export const GEMINI_TTS_MODELS = [
  "gemini-2.5-flash-preview-tts",
  "gemini-2.5-pro-preview-tts",
] as const;

/** Kore — keep internal; UI should say CIVICAI only. */
export const GEMINI_TTS_VOICE = "Kore";

/** Cap spoken chars to limit TTS token cost. */
export const GEMINI_TTS_MAX_CHARS = 420;

export type GeminiTtsResult = {
  base64: string;
  mimeType: string;
  model: string;
  voice: string;
};

function spokenPrompt(text: string): string {
  // No extra instruction prefix — saves tokens; model speaks the text as-is.
  return stripAiFormatting(text).replace(/\s+/g, " ").trim().slice(0, GEMINI_TTS_MAX_CHARS);
}

function extractAudio(json: unknown): { base64: string; mimeType: string } | null {
  const response = json as {
    candidates?: Array<{
      content?: { parts?: Array<{ inlineData?: { data?: string; mimeType?: string } }> };
    }>;
  };
  const parts = response.candidates?.[0]?.content?.parts || [];
  for (const part of parts) {
    if (part.inlineData?.data) {
      return {
        base64: part.inlineData.data,
        mimeType: part.inlineData.mimeType || "audio/L16;codec=pcm;rate=24000",
      };
    }
  }
  return null;
}

/**
 * Call Gemini TTS over REST — same auth as Google AI Studio text models.
 */
export async function generateGeminiSpeech(
  apiKey: string,
  text: string,
  options?: { voice?: string; signal?: AbortSignal },
): Promise<GeminiTtsResult> {
  const key = apiKey?.trim();
  if (!key) throw new Error("Gemini API key missing for TTS.");

  const voice = options?.voice || GEMINI_TTS_VOICE;
  const prompt = spokenPrompt(text);
  if (!prompt) throw new Error("Nothing to speak.");

  let lastError = "Gemini TTS failed.";

  for (const model of GEMINI_TTS_MODELS) {
    if (options?.signal?.aborted) throw new DOMException("Aborted", "AbortError");

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: options?.signal,
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: voice,
                },
              },
            },
          },
        }),
      });

      const json = (await res.json()) as {
        error?: { message?: string; status?: string };
        candidates?: unknown;
      };

      if (!res.ok) {
        lastError = json.error?.message || `HTTP ${res.status} from ${model}`;
        console.warn(`[Gemini TTS] ${model}:`, lastError);
        continue;
      }

      const audio = extractAudio(json);
      if (!audio?.base64) {
        lastError = `${model} returned no audio`;
        console.warn(`[Gemini TTS] ${lastError}`);
        continue;
      }

      console.info(`[Gemini TTS] OK model=${model}`);
      return { ...audio, model, voice };
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") throw err;
      lastError = err instanceof Error ? err.message : String(err);
      console.warn(`[Gemini TTS] ${model} error:`, lastError);
    }
  }

  throw new Error(lastError);
}

export function sampleRateFromMime(mimeType: string, fallback = 24000): number {
  const m = mimeType.match(/rate=(\d+)/i);
  return m ? Number(m[1]) : fallback;
}

export function base64ToUint8Array(base64: string): Uint8Array {
  const bin = atob(base64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/** Wrap PCM Int16 LE mono into a WAV Blob — playable by HTMLAudioElement. */
export function pcm16ToWavBlob(pcm: Uint8Array, sampleRate = 24000): Blob {
  const dataSize = pcm.length - (pcm.length % 2);
  const header = new ArrayBuffer(44);
  const view = new DataView(header);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, dataSize, true);

  const pcmSlice = dataSize === pcm.length ? pcm : pcm.subarray(0, dataSize);
  return new Blob([new Uint8Array(header), pcmSlice], { type: "audio/wav" });
}
