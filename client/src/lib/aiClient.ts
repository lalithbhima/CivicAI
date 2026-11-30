import { GEMINI_API_KEY, GEMINI_MODEL } from "@/config/gemini";
import { callGemini, GEMINI_MODEL as SHARED_MODEL, getActiveGeminiModel } from "@shared/geminiClient";
import { QR_RESOURCE_PROMPT } from "@shared/qrPrompt";
import { generateAiFallback, getSystemPromptForTool } from "@shared/aiFallback";
import { ensureVerifiedCitations } from "@/lib/verifiedSources";
import { buildThinkDeeperUserMessage, type ThinkDeeperInput } from "@shared/thinkDeeper";
import { apiFetch } from "@/lib/api";
import { stripAiFormatting } from "@shared/aiText";

const ACTIVE_MODEL = SHARED_MODEL;

function isUsableReply(reply: string | undefined | null): reply is string {
  if (!reply?.trim()) return false;
  const lower = reply.toLowerCase();
  if (lower.startsWith("<!doctype") || lower.startsWith("<html")) return false;
  if (lower.includes("sorry, there was an error getting a response")) return false;
  if (lower.includes("ai is not configured")) return false;
  return true;
}

async function tryServerAssistant(message: string, tool: string): Promise<string | null> {
  try {
    const res = await apiFetch("/api/ai-assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, tool, model: ACTIVE_MODEL }),
      signal: AbortSignal.timeout(120000),
    });

    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) return null;
    if (!res.ok) return null;

    const data = (await res.json()) as { reply?: string };
    if (!isUsableReply(data.reply)) return null;
    return stripAiFormatting(data.reply);
  } catch {
    return null;
  }
}

async function callGeminiLive(
  systemPrompt: string,
  userMessage: string,
  temperature = 0.7,
): Promise<string | null> {
  if (!GEMINI_API_KEY?.trim()) return null;

  return callGemini({
    apiKey: GEMINI_API_KEY,
    systemPrompt,
    userMessage,
    temperature,
  });
}

const hasConfiguredKey = Boolean(GEMINI_API_KEY?.trim());

async function callLiveAI(
  systemPrompt: string,
  userMessage: string,
  tool: string
): Promise<string> {
  const gemini = await callGeminiLive(systemPrompt, userMessage);
  if (gemini) return gemini;

  const server = await tryServerAssistant(userMessage, tool);
  if (server) return server;

  if (hasConfiguredKey) {
    throw new Error(
      `Gemini did not respond (tried Flash-Lite models including ${ACTIVE_MODEL}). Check your free-tier quota at aistudio.google.com.`
    );
  }

  return generateAiFallback(tool, userMessage);
}

export async function chatWithAI(
  systemPrompt: string,
  userMessage: string,
  tool = "chat"
): Promise<string> {
  return callLiveAI(systemPrompt, userMessage, tool);
}

/**
 * Google AI Studio only — same Flash-Lite chain as the AI Assistant screen.
 * No Express/server fallback (faster for the voice orb guide).
 */
export async function chatWithGeminiStudio(
  systemPrompt: string,
  userMessage: string,
  temperature = 0.45,
): Promise<string> {
  if (!GEMINI_API_KEY?.trim()) {
    throw new Error("Gemini AI Studio key missing. Set VITE_GEMINI_API_KEY in .env");
  }
  const reply = await callGeminiLive(systemPrompt, userMessage, temperature);
  if (!isUsableReply(reply)) {
    throw new Error(
      `Gemini AI Studio did not respond (${ACTIVE_MODEL}). Check quota at aistudio.google.com.`,
    );
  }
  return stripAiFormatting(reply);
}

export async function generateQrResourceText(prompt: string): Promise<string> {
  return callLiveAI(QR_RESOURCE_PROMPT, prompt, "qr-resource");
}

export async function runThinkDeeperReview(input: ThinkDeeperInput): Promise<string> {
  const message = buildThinkDeeperUserMessage(input);
  return runAiTool("think-deeper", message);
}

/** Civic AI tools — Gemini with verified-source citation rules. */
export async function runAiTool(tool: string, message = ""): Promise<string> {
  const systemPrompt = getSystemPromptForTool(tool);
  try {
    const reply = await callLiveAI(systemPrompt, message, tool);
    if (tool === "resume" || tool === "badge" || reply.startsWith("Sorry —")) return reply;
    return ensureVerifiedCitations(reply, undefined, message).text;
  } catch (err) {
    const detail = err instanceof Error ? err.message : "Gemini request failed.";
    return `Sorry — ${detail}`;
  }
}

export { generateAiFallback, GEMINI_MODEL, ACTIVE_MODEL, getActiveGeminiModel };
