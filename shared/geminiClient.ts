import { GoogleGenAI } from "@google/genai";
import { stripAiFormatting } from "./aiText";
import {
  GEMINI_MODEL_CHAIN,
  GEMINI_MODEL_PREFERRED,
  isRetryableModelError,
  type GeminiModelId,
} from "./geminiCredentials";

export interface GeminiCallOptions {
  apiKey: string;
  systemPrompt: string;
  userMessage: string;
  maxOutputTokens?: number;
  /** Lower = faster / more focused (tab guide). Default 0.7 like AI Assistant. */
  temperature?: number;
  signal?: AbortSignal;
  /** When true, enable Grounding with Google Search for current web facts. */
  googleSearch?: boolean;
}

export class GeminiApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "GeminiApiError";
    this.status = status;
  }
}

/** Last model that succeeded in this session (for logging / display) */
let lastSuccessfulModel: GeminiModelId = GEMINI_MODEL_PREFERRED;

export function getActiveGeminiModel(): GeminiModelId {
  return lastSuccessfulModel;
}

function parseGeminiError(err: unknown): GeminiApiError {
  const raw = err instanceof Error ? err.message : String(err);
  let status: number | undefined;
  try {
    const parsed = JSON.parse(raw) as { error?: { code?: number; message?: string } };
    status = parsed.error?.code;
    if (parsed.error?.message) {
      return new GeminiApiError(parsed.error.message, status);
    }
  } catch {
    /* not JSON */
  }
  const statusMatch = raw.match(/\[(\d{3})\s/);
  if (statusMatch) status = Number(statusMatch[1]);
  return new GeminiApiError(raw, status);
}

function withAbort<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return promise;
  if (signal.aborted) return Promise.reject(new DOMException("Aborted", "AbortError"));
  return new Promise((resolve, reject) => {
    const onAbort = () => reject(new DOMException("Aborted", "AbortError"));
    signal.addEventListener("abort", onAbort, { once: true });
    promise.then(
      (v) => {
        signal.removeEventListener("abort", onAbort);
        resolve(v);
      },
      (e) => {
        signal.removeEventListener("abort", onAbort);
        reject(e);
      }
    );
  });
}

async function generateWithModel(
  ai: GoogleGenAI,
  model: string,
  systemPrompt: string,
  userMessage: string,
  maxOutputTokens: number | undefined,
  signal?: AbortSignal,
  temperature = 0.7,
  googleSearch = false,
): Promise<string> {
  const result = await withAbort(
    ai.models.generateContent({
      model,
      contents: userMessage,
      config: {
        systemInstruction: systemPrompt,
        ...(maxOutputTokens != null ? { maxOutputTokens } : {}),
        temperature,
        ...(googleSearch ? { tools: [{ googleSearch: {} }] } : {}),
      },
    }),
    signal
  );

  const text = result.text?.trim();
  if (!text) {
    throw new GeminiApiError(`Gemini ${model} returned an empty response.`);
  }
  return stripAiFormatting(text);
}

const GROUNDED_MODEL_CHAIN = [
  "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-3.1-flash-lite",
  "gemini-3.6-flash",
] as const;

/** Try free-tier models in order — cheapest working lite model wins. */
export async function callGemini({
  apiKey,
  systemPrompt,
  userMessage,
  maxOutputTokens,
  temperature = 0.7,
  signal,
  googleSearch = false,
}: GeminiCallOptions): Promise<string | null> {
  const key = apiKey?.trim();
  if (!key) return null;

  const ai = new GoogleGenAI({ apiKey: key });
  let lastError: unknown;
  const chain = googleSearch ? GROUNDED_MODEL_CHAIN : GEMINI_MODEL_CHAIN;

  for (const model of chain) {
    try {
      const text = await generateWithModel(
        ai,
        model,
        systemPrompt,
        userMessage,
        maxOutputTokens,
        signal,
        temperature,
        googleSearch,
      );
      lastSuccessfulModel = model as GeminiModelId;
      if (model !== GEMINI_MODEL_PREFERRED) {
        console.info(`[Gemini] Using fallback model: ${model}`);
      }
      return text;
    } catch (err) {
      lastError = err;
      // Quota: stop immediately — retrying every model just blanks the Officials UI for minutes
      const msg = err instanceof Error ? err.message : String(err);
      if (/429|RESOURCE_EXHAUSTED|quota/i.test(msg)) {
        console.warn(`[Gemini] Quota hit on ${model}; stopping model chain.`);
        break;
      }
      if (isRetryableModelError(err)) {
        console.warn(`[Gemini] ${model} unavailable, trying next…`);
        continue;
      }
      console.warn(`[Gemini] ${model} failed:`, err);
      return null;
    }
  }

  console.warn("[Gemini] All models failed:", lastError);
  return null;
}

/** Grounded with Google Search — for current elected-official facts. */
export async function callGeminiWithGoogleSearch(
  options: Omit<GeminiCallOptions, "googleSearch">,
): Promise<string | null> {
  return callGemini({ ...options, googleSearch: true, temperature: options.temperature ?? 0 });
}

/** Server-side — throws when every model in the chain fails. */
export async function callGeminiOrThrow(options: GeminiCallOptions): Promise<string> {
  const key = options.apiKey?.trim();
  if (!key) {
    throw new GeminiApiError("Gemini API key is not configured. Set GEMINI_API_KEY in .env");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 180000);

  try {
    const result = await callGemini({ ...options, signal: controller.signal });
    if (result) return result;

    throw new GeminiApiError(
      "All Gemini Flash-Lite models are unavailable. Check your free-tier quota in Google AI Studio."
    );
  } catch (err) {
    if (err instanceof GeminiApiError) throw err;
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new GeminiApiError("Gemini request timed out. Try a shorter message.");
    }
    throw parseGeminiError(err);
  } finally {
    clearTimeout(timeout);
  }
}

export { GEMINI_MODEL_PREFERRED as GEMINI_MODEL };
