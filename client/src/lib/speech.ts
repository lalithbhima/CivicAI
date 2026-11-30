import { stripAiFormatting } from "@shared/aiText";

/** Extra cleanup so text sounds natural when read aloud */
export function textForSpeech(text: string): string {
  return stripAiFormatting(text)
    .replace(/[•·▪▸►]/g, "")
    .replace(/^\s*[-–—]\s+/gm, "")
    .replace(/\bA-T-S\b/gi, "A T S")
    .replace(/\bATS\b/g, "A T S")
    .replace(/\bL-CAP\b/gi, "el cap")
    .replace(/\bLCAP\b/g, "el cap")
    .replace(/\bSB\/AB\b/gi, "Senate Bill or Assembly Bill")
    .replace(/\bAI\b/g, "A I")
    .replace(/\s+/g, " ")
    .trim();
}

function isChromium(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  return /Chrome|Chromium|Edg|CriOS/i.test(ua) && !/FxiOS/i.test(ua);
}

/**
 * Preferred human voices.
 * Chrome on macOS often lists Samantha but cannot play macOS system voices —
 * Google voices must come first in Chromium.
 */
export const PREFERRED_VOICE_NAMES_CHROME = [
  "Google US English",
  "Google UK English Female",
  "Google UK English Male",
  "Microsoft Aria Online (Natural) - English (United States)",
  "Microsoft Jenny Online (Natural) - English (United States)",
  "Samantha",
  "Karen",
  "Moira",
  "Kathy",
  "Fred",
] as const;

export const PREFERRED_VOICE_NAMES_SAFARI = [
  "Samantha",
  "Karen",
  "Moira",
  "Tessa",
  "Daniel",
  "Kathy",
  "Alex",
  "Victoria",
  "Fred",
] as const;

export interface VoiceInfo {
  name: string;
  lang: string;
  localService: boolean;
  default: boolean;
  score: number;
}

function preferredList(): readonly string[] {
  return isChromium() ? PREFERRED_VOICE_NAMES_CHROME : PREFERRED_VOICE_NAMES_SAFARI;
}

function scoreVoice(v: SpeechSynthesisVoice): number {
  const name = v.name;
  const nameL = name.toLowerCase();
  const lang = v.lang.toLowerCase();
  let score = 0;

  if (!lang.startsWith("en")) return -1000;
  if (lang.startsWith("en-us")) score += 30;
  else if (lang.startsWith("en")) score += 15;

  const prefs = preferredList();
  const prefIdx = prefs.findIndex(
    (p) => name === p || nameL === p.toLowerCase() || nameL.includes(p.toLowerCase()),
  );
  if (prefIdx >= 0) score += 200 - prefIdx * 5;

  if (isChromium()) {
    if (/google us english/i.test(name)) score += 80;
    if (/google.*english/i.test(name)) score += 50;
    // Samantha often silent in Chrome — demote hard
    if (/samantha/i.test(name)) score -= 40;
  } else if (/samantha/i.test(name)) {
    score += 60;
  }

  if (/neural|natural|online \(natural\)|premium|enhanced/i.test(name)) score += 30;

  if (/robot|whisper|bad news|good news|bells|zarvox|trinoids|organ|albert|bahh|boing|bubbles|cellos|jester|superstar|wobble|junior|ralph/i.test(nameL)) {
    score -= 120;
  }

  return score;
}

let cachedVoice: SpeechSynthesisVoice | null = null;
let lastVoiceLabel = "Browser default";

export function listAllVoices(): VoiceInfo[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  return window.speechSynthesis
    .getVoices()
    .map((v) => ({
      name: v.name,
      lang: v.lang,
      localService: v.localService,
      default: v.default,
      score: scoreVoice(v),
    }))
    .sort((a, b) => b.score - a.score);
}

export function pickBestHumanVoice(voices?: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const list =
    voices ??
    (typeof window !== "undefined" && "speechSynthesis" in window
      ? window.speechSynthesis.getVoices()
      : []);
  if (!list.length) return null;

  for (const preferred of preferredList()) {
    const hit = list.find(
      (v) =>
        v.name === preferred ||
        v.name.toLowerCase() === preferred.toLowerCase() ||
        (preferred.startsWith("Google") && v.name.toLowerCase().includes(preferred.toLowerCase())),
    );
    if (hit && hit.lang.toLowerCase().startsWith("en")) {
      // Skip Samantha in Chrome — known silent
      if (isChromium() && /samantha/i.test(hit.name)) continue;
      return hit;
    }
  }

  const ranked = [...list].filter((v) => scoreVoice(v) > -50).sort((a, b) => scoreVoice(b) - scoreVoice(a));
  return ranked[0] ?? null;
}

export function getSelectedVoiceName(): string {
  return lastVoiceLabel || cachedVoice?.name || "Browser default";
}

export function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return Promise.resolve([]);
  }

  const existing = window.speechSynthesis.getVoices();
  if (existing.length > 0) {
    cachedVoice = pickBestHumanVoice(existing);
    if (cachedVoice) lastVoiceLabel = cachedVoice.name;
    return Promise.resolve(existing);
  }

  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      const voices = window.speechSynthesis.getVoices();
      cachedVoice = pickBestHumanVoice(voices);
      if (cachedVoice) lastVoiceLabel = cachedVoice.name;
      resolve(voices);
    };
    window.speechSynthesis.addEventListener("voiceschanged", finish, { once: true });
    window.speechSynthesis.getVoices();
    window.setTimeout(finish, 500);
  });
}

/**
 * Unlock Web Speech API from a real user tap (required by Chrome).
 * Call in the click/mic handler BEFORE any async Gemini work.
 */
export function unlockSpeech(): void {
  if ("speechSynthesis" in window) {
    try {
      window.speechSynthesis.resume();
      const warm = new SpeechSynthesisUtterance("");
      warm.volume = 0;
      warm.rate = 2;
      warm.lang = "en-US";
      window.speechSynthesis.speak(warm);
    } catch {
      /* ignore */
    }
    const voices = window.speechSynthesis.getVoices();
    if (voices.length) {
      cachedVoice = pickBestHumanVoice(voices);
      if (cachedVoice) lastVoiceLabel = cachedVoice.name;
    }
  }
  void loadVoices();
}

/** Last resort: plain browser default voice (never Gemini TTS). */
function speakWithAudioFallback(
  text: string,
  options: SpeakOptions,
): () => void {
  if (!("speechSynthesis" in window)) {
    options.onError?.("Speech not supported in this browser");
    return () => undefined;
  }

  const spoken = textForSpeech(text);
  let cancelled = false;
  const utterance = new SpeechSynthesisUtterance(spoken);
  utterance.rate = 1;
  utterance.pitch = 1;
  utterance.volume = 1;
  utterance.lang = "en-US";
  // Do not assign utterance.voice — let the OS pick any default voice
  utterance.onstart = () => {
    if (!cancelled) options.onStart?.();
  };
  utterance.onend = () => {
    if (!cancelled) options.onEnd?.();
  };
  utterance.onerror = (ev) => {
    if (cancelled) return;
    const reason = (ev as SpeechSynthesisErrorEvent).error || "error";
    if (reason === "interrupted" || reason === "canceled") return;
    options.onError?.(reason);
  };

  try {
    window.speechSynthesis.resume();
  } catch {
    /* ignore */
  }
  window.speechSynthesis.speak(utterance);

  return () => {
    cancelled = true;
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* ignore */
    }
  };
}

export function getAudioFallbackVoiceName(): string {
  return "Browser default";
}

export function primeSpeech(): void {
  if (!("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.resume();
  } catch {
    /* ignore */
  }
  void loadVoices();
}

/**
 * Dead-simple Web Speech API — OS/browser voice only.
 * Call from a click handler when possible. No Gemini TTS. No servers.
 */
export function speakSimple(
  text: string,
  options: SpeakOptions = {},
): () => void {
  const spoken = textForSpeech(text);
  if (!spoken) {
    options.onError?.("empty");
    return () => undefined;
  }
  if (!("speechSynthesis" in window)) {
    options.onError?.("unsupported");
    return () => undefined;
  }

  let cancelled = false;
  try {
    window.speechSynthesis.cancel();
    window.speechSynthesis.resume();
  } catch {
    /* ignore */
  }

  const u = new SpeechSynthesisUtterance(spoken);
  u.lang = "en-US";
  u.rate = 1;
  u.pitch = 1;
  u.volume = 1;
  // Leave voice unset — use whatever the browser installed

  u.onstart = () => {
    if (!cancelled) options.onStart?.();
  };
  u.onend = () => {
    if (!cancelled) options.onEnd?.();
  };
  u.onerror = (ev) => {
    if (cancelled) return;
    const reason = (ev as SpeechSynthesisErrorEvent).error || "error";
    if (reason === "interrupted" || reason === "canceled") return;
    options.onError?.(reason);
  };

  window.speechSynthesis.speak(u);

  return () => {
    cancelled = true;
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* ignore */
    }
  };
}

export interface SpeakOptions {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (reason?: string) => void;
  style?: "default" | "guide";
  /** When true, do not cancel existing speech first (safer for first click). */
  softStart?: boolean;
}

type VoiceMode = "preferred" | "none" | "google" | "any-en";

function pickVoiceForMode(mode: VoiceMode): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  if (mode === "none") return null;
  if (mode === "preferred") return pickBestHumanVoice(voices);
  if (mode === "google") {
    return voices.find((v) => /google us english/i.test(v.name))
      ?? voices.find((v) => /google.*english/i.test(v.name))
      ?? null;
  }
  return voices.find((v) => v.lang.toLowerCase().startsWith("en-us"))
    ?? voices.find((v) => v.lang.toLowerCase().startsWith("en"))
    ?? null;
}

/**
 * Speak text aloud. Call from a click handler.
 * Retries with alternate voice modes if the first attempt stays silent
 * (common Chrome + macOS Samantha failure).
 */
export function speakAloud(text: string, options: SpeakOptions = {}): () => void {
  if (!text.trim()) {
    options.onError?.("empty");
    return () => undefined;
  }

  if (!("speechSynthesis" in window)) {
    return speakWithAudioFallback(text, options);
  }

  const spoken = textForSpeech(text);
  let cancelled = false;
  let keepAlive: number | null = null;
  let watchdog: number | null = null;
  let started = false;
  let attempt = 0;
  let fallbackCleanup: (() => void) | null = null;

  const modes: VoiceMode[] = isChromium()
    ? ["google", "preferred", "none", "any-en"]
    : ["preferred", "none", "google", "any-en"];

  const cleanup = () => {
    cancelled = true;
    if (keepAlive != null) window.clearInterval(keepAlive);
    if (watchdog != null) window.clearTimeout(watchdog);
    keepAlive = null;
    watchdog = null;
    fallbackCleanup?.();
    fallbackCleanup = null;
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* ignore */
    }
  };

  const finishKeepAlive = () => {
    if (keepAlive != null) {
      window.clearInterval(keepAlive);
      keepAlive = null;
    }
  };

  const useFallback = () => {
    if (cancelled) return;
    fallbackCleanup = speakWithAudioFallback(text, options);
  };

  const speakWithMode = (mode: VoiceMode) => {
    if (cancelled) return;

    const utterance = new SpeechSynthesisUtterance(spoken);
    const guide = options.style === "guide";
    utterance.rate = guide ? 0.92 : 0.95;
    utterance.pitch = 1;
    utterance.volume = 1;
    utterance.lang = "en-US";

    const voice = pickVoiceForMode(mode);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang || "en-US";
      cachedVoice = voice;
      lastVoiceLabel = voice.name;
    } else {
      cachedVoice = null;
      lastVoiceLabel = "Browser default";
    }

    console.info(
      `[CIVICAI speech] attempt=${attempt + 1} mode=${mode} voice=${voice?.name ?? "browser-default"}`,
    );

    utterance.onstart = () => {
      if (cancelled) return;
      started = true;
      if (watchdog != null) {
        window.clearTimeout(watchdog);
        watchdog = null;
      }
      keepAlive = window.setInterval(() => {
        if (cancelled) return;
        try {
          if (window.speechSynthesis.paused) window.speechSynthesis.resume();
        } catch {
          /* ignore */
        }
      }, 2000);
      options.onStart?.();
    };

    utterance.onend = () => {
      finishKeepAlive();
      if (cancelled) return;
      options.onEnd?.();
    };

    utterance.onerror = (ev) => {
      finishKeepAlive();
      if (cancelled) return;
      const reason = (ev as SpeechSynthesisErrorEvent).error || "error";
      if (reason === "interrupted" || reason === "canceled") return;

      attempt += 1;
      if (attempt < modes.length) {
        speakWithMode(modes[attempt]);
        return;
      }
      useFallback();
    };

    try {
      window.speechSynthesis.resume();
    } catch {
      /* ignore */
    }
    window.speechSynthesis.speak(utterance);

    // Give Chrome time to start — 450ms was too aggressive and caused false "silent" failures
    watchdog = window.setTimeout(() => {
      if (cancelled || started) return;
      console.warn("[CIVICAI speech] silent failure, retrying…");
      try {
        window.speechSynthesis.cancel();
      } catch {
        /* ignore */
      }
      attempt += 1;
      if (attempt < modes.length) {
        window.setTimeout(() => speakWithMode(modes[attempt]), 60);
      } else {
        useFallback();
      }
    }, 2000);
  };

  if (!options.softStart && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* ignore */
    }
    window.setTimeout(() => {
      if (!cancelled) speakWithMode(modes[0]);
    }, 40);
  } else {
    speakWithMode(modes[0]);
  }

  return cleanup;
}

export function stopSpeaking(): void {
  if ("speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* ignore */
    }
  }
}

export function isSpeechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

type SpeechRecognitionResultList = {
  length: number;
  [i: number]: { [j: number]: { transcript: string }; isFinal: boolean };
};

type SpeechRecognitionCtor = new () => {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((ev: { results: SpeechRecognitionResultList }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(
    (window as unknown as { SpeechRecognition?: SpeechRecognitionCtor }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: SpeechRecognitionCtor }).webkitSpeechRecognition
  );
}

export function listenForSpeech(
  onTranscript: (text: string, isFinal: boolean) => void,
  onError?: (message: string) => void
): () => void {
  const Ctor =
    (window as unknown as { SpeechRecognition?: SpeechRecognitionCtor }).SpeechRecognition ||
    (window as unknown as { webkitSpeechRecognition?: SpeechRecognitionCtor }).webkitSpeechRecognition;

  if (!Ctor) {
    onError?.("Speech recognition is not supported in this browser.");
    return () => undefined;
  }

  const recognition = new Ctor();
  recognition.lang = "en-US";
  recognition.interimResults = true;
  recognition.continuous = false;

  recognition.onresult = (event) => {
    let text = "";
    let isFinal = false;
    for (let i = 0; i < event.results.length; i++) {
      text += event.results[i][0].transcript;
      if (event.results[i].isFinal) isFinal = true;
    }
    onTranscript(text.trim(), isFinal);
  };

  recognition.onerror = (event) => {
    onError?.(event.error || "Could not hear you. Try again.");
  };

  try {
    recognition.start();
  } catch {
    onError?.("Microphone is busy. Try again.");
  }

  return () => {
    try {
      recognition.stop();
    } catch {
      /* ignore */
    }
  };
}
