/**
 * Gemini AI Studio TTS playback helpers (re-exports browserSpeak).
 * UI must never show the voice name (Kore).
 */

export {
  speakWithGemini,
  unlockGeminiAudio,
  stopGeminiAudio,
  getGeminiVoiceLabel,
  unlockFreeTtsAudio,
  stopBrowserSpeak,
  speakBrowserText,
  browserSpeechSupported,
} from "@/lib/browserSpeak";
