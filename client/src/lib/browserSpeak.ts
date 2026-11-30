/**
 * CIVICAI speak path for main tabs + AI Voice.
 * Google AI Studio Gemini TTS (Kore, flash model) — voice name never shown in UI.
 * Falls back to Edge neural MP3 only if Gemini TTS is unavailable.
 */

import { GEMINI_API_KEY } from "@/config/gemini";
import {
  base64ToUint8Array,
  generateGeminiSpeech,
  GEMINI_TTS_MAX_CHARS,
  GEMINI_TTS_VOICE,
  pcm16ToWavBlob,
  sampleRateFromMime,
} from "@shared/geminiTts";
import { textForSpeech } from "@/lib/speech";

let stopFn: (() => void) | null = null;
let activeAudio: HTMLAudioElement | null = null;
let activeUrl: string | null = null;
let playGen = 0;
let abortCtrl: AbortController | null = null;

export function browserSpeechSupported(): boolean {
  return typeof window !== "undefined" && typeof Audio !== "undefined";
}

export function getKokoroLoadStatus(): "idle" | "ready" {
  return "ready";
}

export function isKokoroReady(): boolean {
  return true;
}

export function preloadBrowserVoice(): void {
  // no-op — Gemini TTS needs a real utterance
}

export async function playProofBeep(): Promise<boolean> {
  return true;
}

/** UI label — never expose Kore / model names. */
export function getVoiceLabel(): string {
  return "CIVICAI";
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
}

export function stopBrowserSpeak(): void {
  playGen += 1;
  abortCtrl?.abort();
  abortCtrl = null;
  const fn = stopFn;
  stopFn = null;
  if (fn) fn();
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
}

export interface BrowserSpeakHandlers {
  onLoading?: (loading: boolean, detail?: string) => void;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}

async function playBlob(
  blob: Blob,
  gen: number,
  cancelled: () => boolean,
  handlers: BrowserSpeakHandlers,
): Promise<void> {
  const url = URL.createObjectURL(blob);
  activeUrl = url;
  const audio = new Audio(url);
  activeAudio = audio;
  audio.volume = 1;
  audio.preload = "auto";

  await new Promise<void>((resolve, reject) => {
    audio.onplay = () => {
      if (!cancelled() && gen === playGen) {
        handlers.onLoading?.(false);
        handlers.onStart?.();
      }
    };
    audio.onended = () => {
      if (activeUrl === url) {
        URL.revokeObjectURL(url);
        activeUrl = null;
      }
      if (activeAudio === audio) activeAudio = null;
      if (!cancelled() && gen === playGen) handlers.onEnd?.();
      resolve();
    };
    audio.onerror = () => reject(new Error("Could not play audio"));
    void audio.play().catch(reject);
  });
}

async function synthesizeGeminiBlob(text: string, signal: AbortSignal): Promise<Blob> {
  const key = GEMINI_API_KEY?.trim();
  if (!key) throw new Error("Missing Gemini API key");

  const spoken = textForSpeech(text).slice(0, GEMINI_TTS_MAX_CHARS);
  const result = await generateGeminiSpeech(key, spoken, {
    voice: GEMINI_TTS_VOICE,
    signal,
  });

  const mime = result.mimeType || "";
  if (/wav|mpeg|mp3|ogg|webm/i.test(mime)) {
    return new Blob([base64ToUint8Array(result.base64)], {
      type: mime.split(";")[0] || "audio/wav",
    });
  }
  return pcm16ToWavBlob(base64ToUint8Array(result.base64), sampleRateFromMime(mime));
}

/** Quiet Edge fallback if Gemini TTS quota/network fails — never named in UI. */
async function synthesizeEdgeFallback(text: string): Promise<Blob> {
  const { EdgeTTS } = await import("edge-tts-universal/browser");
  const spoken = textForSpeech(text).slice(0, GEMINI_TTS_MAX_CHARS);
  const tts = new EdgeTTS(spoken, "en-US-AriaNeural");
  const result = await Promise.race([
    tts.synthesize(),
    new Promise<never>((_, reject) =>
      window.setTimeout(() => reject(new Error("Edge timeout")), 12000),
    ),
  ]);
  if (!result.audio || result.audio.size < 200) throw new Error("Edge empty");
  return result.audio;
}

/**
 * Speak with Google AI Studio TTS (Kore). Call from a user gesture when possible.
 */
export function speakBrowserText(text: string, handlers: BrowserSpeakHandlers = {}): () => void {
  stopBrowserSpeak();
  const gen = playGen;
  let cancelled = false;
  const isCancelled = () => cancelled || gen !== playGen;

  abortCtrl = new AbortController();
  const signal = abortCtrl.signal;

  const stop = () => {
    cancelled = true;
    if (gen === playGen) stopBrowserSpeak();
  };
  stopFn = stop;

  void (async () => {
    handlers.onLoading?.(true, "Loading…");
    try {
      await unlockFreeTtsAudio();
      if (isCancelled()) return;

      const spoken = textForSpeech(text).slice(0, GEMINI_TTS_MAX_CHARS);
      if (!spoken) throw new Error("empty");

      let blob: Blob;
      try {
        blob = await synthesizeGeminiBlob(spoken, signal);
      } catch (err) {
        if (signal.aborted || isCancelled()) return;
        console.warn("[CIVICAI voice] Gemini TTS unavailable, using backup", err);
        blob = await synthesizeEdgeFallback(spoken);
      }

      if (isCancelled()) return;
      await playBlob(blob, gen, isCancelled, handlers);
    } catch (err) {
      if (isCancelled()) return;
      const msg = err instanceof Error ? err.message : "Voice failed";
      console.error("[CIVICAI voice]", msg);
      handlers.onLoading?.(false);
      handlers.onError?.(msg);
      handlers.onEnd?.();
    }
  })();

  return stop;
}

// Aliases used by older imports
export const unlockGeminiAudio = unlockFreeTtsAudio;
export const stopGeminiAudio = stopBrowserSpeak;
export async function speakWithGemini(
  text: string,
  options: { onStart?: () => void; onEnd?: () => void; onError?: (r: string) => void } = {},
): Promise<() => void> {
  return speakBrowserText(text, {
    onStart: options.onStart,
    onEnd: options.onEnd,
    onError: options.onError,
  });
}
export const getGeminiVoiceLabel = getVoiceLabel;
