/**
 * Google AI Studio — Gemini Flash-Lite (auto-fallback on free tier).
 * Prefers gemini-2.5-flash-lite; falls back to gemini-flash-lite-latest, then gemini-3.1-flash-lite.
 */
import { GEMINI_API_KEY_FALLBACK, GEMINI_MODEL_ID, resolveGeminiApiKey } from "@shared/geminiCredentials";

const viteKey =
  typeof import.meta !== "undefined" && import.meta.env
    ? ((import.meta.env.VITE_GEMINI_API_KEY as string | undefined) ||
        (import.meta.env.GEMINI_API_KEY as string | undefined))
    : undefined;

export const GEMINI_API_KEY = resolveGeminiApiKey(viteKey);

/** Preferred model; runtime may fall back to gemini-flash-lite-latest on free tier */
export const GEMINI_MODEL = GEMINI_MODEL_ID;
