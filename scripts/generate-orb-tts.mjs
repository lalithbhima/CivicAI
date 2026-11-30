/**
 * Pre-generate Microsoft Edge neural TTS (Aria) MP3s for curriculum orb lines.
 * Aria is a firm/clear voice — closest free Edge match to Gemini Kore.
 * Static files work on Firebase Spark — no Cloud Functions, no Puter login.
 *
 * Usage: node scripts/generate-orb-tts.mjs
 */
import { createHash } from "node:crypto";
import { mkdir, writeFile, readFile, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { EdgeTTS } from "edge-tts-universal";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const outDir = path.join(root, "client/public/orb-tts");
const voice = "en-US-AriaNeural";

/** Mirror client/src/lib/speech.ts textForSpeech (orb lines are already clean). */
function textForSpeech(text) {
  return String(text)
    .replace(/[•·▪▸►]/g, "")
    .replace(/^\s*[-–—]\s+/gm, "")
    .replace(/\bA-T-S\b/gi, "A T S")
    .replace(/\bATS\b/g, "A T S")
    .replace(/\bL-CAP\b/gi, "el cap")
    .replace(/\bLCAP\b/g, "el cap")
    .replace(/\bSB\/AB\b/gi, "Senate Bill or Assembly Bill")
    .replace(/\bAI\b/g, "A I")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 1200);
}

function clipId(spoken) {
  return createHash("sha256").update(`${voice}\n${spoken}`).digest("hex").slice(0, 24);
}

/** Pull double-quoted string literals from MODULE_LINES / ACTIVITY_CLOSER blocks. */
function extractQuotedLines(src) {
  const texts = new Set([
    "I’m CIVICAI, your guide for this lesson.",
    "I’ll keep things short so you can focus on the work.",
    "Tap me anytime if you want another walkthrough.",
    "Work through the activity, then save when you’re ready.",
  ]);

  const moduleBlock = src.match(/const MODULE_LINES[\s\S]*?^};/m)?.[0] || "";
  const closerBlock = src.match(/const ACTIVITY_CLOSER[\s\S]*?^};/m)?.[0] || "";
  const re = /"((?:\\.|[^"\\])*)"/g;
  for (const block of [moduleBlock, closerBlock]) {
    let m;
    while ((m = re.exec(block))) {
      const raw = m[1]
        .replace(/\\n/g, "\n")
        .replace(/\\"/g, '"')
        .replace(/\\\\/g, "\\");
      // Skip object keys that look like module ids
      if (/^[a-z0-9-]+$/.test(raw) && raw.length < 40) continue;
      if (raw.length < 12) continue;
      texts.add(raw);
    }
  }
  return [...texts];
}

async function main() {
  const scriptPath = path.join(root, "client/src/lib/curriculumOrbScript.ts");
  const src = await readFile(scriptPath, "utf8");
  const lines = extractQuotedLines(src);
  await rm(outDir, { recursive: true, force: true });
  await mkdir(outDir, { recursive: true });

  const manifest = {};
  let made = 0;
  let skipped = 0;

  console.log(`Generating ${lines.length} Edge TTS clips (${voice}) → ${outDir}`);

  for (const line of lines) {
    const spoken = textForSpeech(line);
    if (!spoken) continue;
    const id = clipId(spoken);
    const file = `${id}.mp3`;
    const dest = path.join(outDir, file);
    manifest[spoken] = file;

    try {
      const existing = await readFile(dest);
      if (existing.length > 500) {
        skipped += 1;
        continue;
      }
    } catch {
      /* generate */
    }

    process.stdout.write(`  ${id} … `);
    const tts = new EdgeTTS(spoken, voice);
    const result = await tts.synthesize();
    const buf = Buffer.from(await result.audio.arrayBuffer());
    await writeFile(dest, buf);
    console.log(`${buf.length} bytes`);
    made += 1;
    // Be gentle with Microsoft's free endpoint
    await new Promise((r) => setTimeout(r, 200));
  }

  await writeFile(path.join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2));
  console.log(`Done. created=${made} cached=${skipped} total=${Object.keys(manifest).length}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
