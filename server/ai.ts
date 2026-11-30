import { resolveGeminiApiKey, GEMINI_MODEL_ID } from "@shared/geminiCredentials";
import { callGeminiOrThrow } from "@shared/geminiClient";
import { QR_RESOURCE_PROMPT } from "@shared/qrPrompt";
import { AI_TOOL_PROMPTS, THINK_DEEPER_PROMPT } from "@shared/aiPrompts";
import { getSystemPromptForTool } from "@shared/aiFallback";

function getGeminiKey(): string {
  return resolveGeminiApiKey(process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY);
}

export async function chatWithAI(
  systemPrompt: string,
  userMessage: string,
): Promise<string> {
  return callGeminiOrThrow({
    apiKey: getGeminiKey(),
    systemPrompt,
    userMessage,
  });
}

/** @deprecated use chatWithAI */
export const chatWithGroq = chatWithAI;

export const AI_SYSTEM_PROMPTS: Record<string, string> = {
  chat: getSystemPromptForTool("chat"),
  summarize: getSystemPromptForTool("summarize"),
  quiz: getSystemPromptForTool("quiz"),
  scenario: getSystemPromptForTool("scenario"),
  voice: getSystemPromptForTool("voice"),
  policy: getSystemPromptForTool("policy"),
  simplify: getSystemPromptForTool("simplify"),
  "think-deeper": getSystemPromptForTool("think-deeper"),
  journal: getSystemPromptForTool("journal"),
  resume: AI_TOOL_PROMPTS.resume,
  news: getSystemPromptForTool("news"),
  judging: getSystemPromptForTool("judging"),
  badge: AI_TOOL_PROMPTS.badge,
  housing: getSystemPromptForTool("housing"),
  "qr-resource": QR_RESOURCE_PROMPT,
};

export { GEMINI_MODEL_ID, getSystemPromptForTool, THINK_DEEPER_PROMPT };
