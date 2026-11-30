/** Shared hash for static Edge TTS clip filenames (must match scripts/generate-orb-tts.mjs). */

/** Firm, clear US female — closest free Edge analogue to Gemini “Kore”. */
export const ORB_TTS_VOICE = "en-US-AriaNeural";

export async function orbTtsClipId(spokenText: string, voice = ORB_TTS_VOICE): Promise<string> {
  const data = new TextEncoder().encode(`${voice}\n${spokenText}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(buf)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, 24);
}
