/** Minimalist digital tap — quiet, rounded, ~20ms, no harsh treble. */

const SAMPLE_RATE = 44100;
/** 15–25ms transient */
const TAP_DURATION_S = 0.02;
/** ~-20 dBFS peak in generated buffer */
const TAP_PEAK = 0.09;
/** Playback gain keeps perceived level around -18 to -24 dB vs full-scale UI */
const TAP_PLAYBACK_VOLUME = 0.38;
const TAP_FREQ_HZ = 1360;
const TAP_FREQ_GLIDE = 1520;

let clickAudio: HTMLAudioElement | null = null;
let sharedAudioCtx: AudioContext | null = null;

function writeWavHeader(view: DataView, dataSize: number): void {
  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, dataSize, true);
}

/** Rounded blip envelope — fast attack, no brittle highs (fundamental-only sine). */
function tapEnvelope(t: number): number {
  const attack = Math.min(1, t / 0.0025);
  const decay = Math.exp(-t * 140);
  return attack * decay;
}

function tapTone(t: number): number {
  const env = tapEnvelope(t);
  const glide = TAP_FREQ_HZ + (TAP_FREQ_GLIDE - TAP_FREQ_HZ) * (1 - Math.exp(-t * 180));
  const sine = Math.sin(2 * Math.PI * glide * t);
  return Math.tanh(sine * 1.15) * env * TAP_PEAK;
}

function buildClickWavDataUrl(): string {
  const numSamples = Math.floor(SAMPLE_RATE * TAP_DURATION_S);
  const dataSize = numSamples * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);
  writeWavHeader(view, dataSize);

  for (let i = 0; i < numSamples; i++) {
    const t = i / SAMPLE_RATE;
    const sample = Math.max(-1, Math.min(1, tapTone(t)));
    view.setInt16(44 + i * 2, sample * 32767, true);
  }

  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

function getClickAudio(): HTMLAudioElement {
  if (!clickAudio) {
    clickAudio = new Audio(buildClickWavDataUrl());
    clickAudio.volume = TAP_PLAYBACK_VOLUME;
    clickAudio.preload = "auto";
  }
  return clickAudio;
}

function getSharedAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
    sharedAudioCtx = new AudioCtx();
  }
  return sharedAudioCtx;
}

let lastPlayedAt = 0;

export function playClickSound(): void {
  if (typeof window === "undefined") return;

  const now = Date.now();
  if (now - lastPlayedAt < 28) return;
  lastPlayedAt = now;

  try {
    const audio = getClickAudio();
    audio.currentTime = 0;
    const promise = audio.play();
    if (promise) {
      promise.catch(() => {
        playWebAudioFallback();
      });
    }
  } catch {
    playWebAudioFallback();
  }
}

function playWebAudioFallback(): void {
  try {
    const ctx = getSharedAudioContext();
    if (!ctx) return;

    void ctx.resume().then(() => {
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const lowpass = ctx.createBiquadFilter();

      osc.type = "sine";
      osc.frequency.setValueAtTime(TAP_FREQ_HZ, t);
      osc.frequency.exponentialRampToValueAtTime(TAP_FREQ_GLIDE, t + TAP_DURATION_S);

      lowpass.type = "lowpass";
      lowpass.frequency.setValueAtTime(2400, t);
      lowpass.Q.setValueAtTime(0.6, t);

      const peak = TAP_PEAK * TAP_PLAYBACK_VOLUME;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + TAP_DURATION_S);

      osc.connect(lowpass);
      lowpass.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + TAP_DURATION_S + 0.005);
    });
  } catch {
    // ignore
  }
}

export function primeClickSound(): void {
  try {
    const audio = getClickAudio();
    audio.muted = true;
    const p = audio.play();
    if (p) {
      p.then(() => {
        audio.pause();
        audio.currentTime = 0;
        audio.muted = false;
      }).catch(() => {
        audio.muted = false;
      });
    }
    void getSharedAudioContext()?.resume();
  } catch {
    // ignore
  }
}
