/**
 * Gemini writes the answer → we read it aloud.
 *
 * On Firebase Spark (no Cloud Functions):
 *   Edge neural MP3 when a static /orb-tts clip exists (curriculum),
 *   otherwise browser speechSynthesis (always works from Hear tap).
 *
 * With local Express or Blaze + ttsSpeak function:
 *   live Edge Aria via /api/tts.
 */

import { textForSpeech, speakAloud } from "@/lib/speech";
import { ORB_TTS_VOICE, orbTtsClipId } from "@/lib/orbTtsHash";

export const EDGE_TTS_VOICE = ORB_TTS_VOICE;

const CLOUD_TTS_URL =
  "https://us-central1-civicai-31f76.cloudfunctions.net/ttsSpeak";

let activeAudio: HTMLAudioElement | null = null;
let activeUrl: string | null = null;
let playGen = 0;
let synthStop: (() => void) | null = null;

export function getFreeTtsVoiceLabel(): string {
  return "Edge · Aria";
}

export async function unlockFreeTtsAudio(): Promise<void> {
  try {
    const silent = new Audio(
      "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA",
    );
    silent.volume = 0.01;
    await silent.play();
    silent.pause();
  } catch {
    /* ignore */
  }
  try {
    if ("speechSynthesis" in window) window.speechSynthesis.resume();
  } catch {
    /* ignore */
  }
}

export function stopFreeTtsAudio(): void {
  playGen += 1;
  synthStop?.();
  synthStop = null;
  if (activeAudio) {
    try {
      activeAudio.onended = null;
      activeAudio.onplay = null;
      activeAudio.onerror = null;
      activeAudio.pause();
      activeAudio.removeAttribute("src");
      activeAudio.load();
    } catch {
      /* ignore */
    }
    activeAudio = null;
  }
  if (activeUrl) {
    URL.revokeObjectURL(activeUrl);
    activeUrl = null;
  }
  try {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  } catch {
    /* ignore */
  }
}

async function tryFetchAudio(url: string, timeoutMs: number): Promise<Blob | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
    if (!res.ok) return null;
    const ct = res.headers.get("content-type") || "";
    if (ct.includes("application/json") || ct.includes("text/html")) return null;
    const blob = await res.blob();
    if (blob.size < 100) return null;
    return blob;
  } catch {
    return null;
  }
}

async function synthesizeLiveEdge(text: string, voice: string): Promise<Blob> {
  const { EdgeTTS } = await import("edge-tts-universal/browser");
  const tts = new EdgeTTS(text, voice);
  const result = await Promise.race([
    tts.synthesize(),
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("Edge synthesize timeout")), 8000),
    ),
  ]);
  const blob = result.audio;
  if (!blob || blob.size < 100) throw new Error("Edge TTS returned empty audio");
  return blob;
}

function isLocalHost(): boolean {
  if (typeof window === "undefined") return false;
  const h = window.location.hostname;
  return h === "localhost" || h === "127.0.0.1";
}

/** Try Edge neural MP3 sources quickly; return null if none available. */
async function tryEdgeMp3(text: string, voice: string): Promise<Blob | null> {
  const spoken = textForSpeech(text).slice(0, 1200);
  if (!spoken) return null;

  const id = await orbTtsClipId(spoken, voice);
  const staticBlob = await tryFetchAudio(`/orb-tts/${id}.mp3`, 4000);
  if (staticBlob) return staticBlob;

  const qs = new URLSearchParams({ text: spoken, voice });

  // Local Express (dev) — Edge works here
  if (isLocalHost()) {
    for (const port of [5001, 5000, 5002]) {
      const blob = await tryFetchAudio(`http://${window.location.hostname}:${port}/api/tts?${qs}`, 6000);
      if (blob) return blob;
    }
  }

  // Production Cloud Function / hosting rewrite (needs Blaze) — fail fast
  const remote = await tryFetchAudio(`${window.location.origin}/api/tts?${qs}`, 2500);
  if (remote) return remote;
  const cloud = await tryFetchAudio(`${CLOUD_TTS_URL}?${qs}`, 2500);
  if (cloud) return cloud;

  // Direct browser Edge WebSocket — often CORS-blocked on hosting; short timeout
  try {
    return await synthesizeLiveEdge(spoken, voice);
  } catch {
    return null;
  }
}

function playBlob(
  blob: Blob,
  gen: number,
  options: FreeTtsSpeakOptions,
  isStopped: () => boolean,
): Promise<() => void> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    activeUrl = url;
    const audio = new Audio(url);
    activeAudio = audio;
    audio.volume = 1;

    const cleanup = () => {
      if (gen === playGen) stopFreeTtsAudio();
    };

    audio.onplay = () => {
      if (!isStopped() && gen === playGen) options.onStart?.();
    };
    audio.onended = () => {
      if (activeUrl === url) {
        URL.revokeObjectURL(url);
        activeUrl = null;
      }
      if (activeAudio === audio) activeAudio = null;
      if (!isStopped() && gen === playGen) options.onEnd?.();
    };
    audio.onerror = () => reject(new Error("Could not play audio"));

    void audio.play().then(() => resolve(cleanup)).catch(reject);
  });
}

/** Browser read-aloud — works from a user tap (Hear). */
function speakWithBrowserSynth(
  text: string,
  gen: number,
  options: FreeTtsSpeakOptions,
): () => void {
  const stop = speakAloud(text, {
    style: "guide",
    onStart: () => {
      if (gen === playGen) options.onStart?.();
    },
    onEnd: () => {
      if (gen === playGen) options.onEnd?.();
    },
    onError: (m) => {
      if (gen === playGen) options.onError?.(m);
    },
  });
  synthStop = stop;
  return () => {
    stop();
    if (synthStop === stop) synthStop = null;
  };
}

export interface FreeTtsSpeakOptions {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}

/**
 * Read Gemini's text aloud.
 * Prefer Edge Aria MP3; if unavailable, use browser voice so Hear never stays silent.
 */
export async function speakWithFreeTts(
  text: string,
  options: FreeTtsSpeakOptions = {},
): Promise<() => void> {
  stopFreeTtsAudio();
  const gen = playGen;
  let stopped = false;
  const isStopped = () => stopped || gen !== playGen;
  const markStop = () => {
    stopped = true;
    if (gen === playGen) stopFreeTtsAudio();
  };

  const edge = await tryEdgeMp3(text, EDGE_TTS_VOICE);
  if (isStopped()) return markStop;

  if (edge) {
    try {
      return await playBlob(edge, gen, options, isStopped);
    } catch (err) {
      console.warn("[TTS] Edge MP3 play failed, using browser voice", err);
    }
  }

  if (isStopped()) return markStop;
  return speakWithBrowserSynth(text, gen, options);
}

export const getGeminiVoiceLabel = getFreeTtsVoiceLabel;
export const unlockGeminiAudio = unlockFreeTtsAudio;
export const stopGeminiAudio = stopFreeTtsAudio;
export const speakWithGemini = speakWithFreeTts;
