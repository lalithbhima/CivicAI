/**
 * Download Kokoro TTS model files into client/public/models for Firebase hosting.
 * Serves the voice from your CDN so every user loads it from CIVICAI, not Hugging Face.
 *
 * Usage: node scripts/download-kokoro-model.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const base =
  "https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main";
const outRoot = path.join(root, "client/public/models/Kokoro-82M-v1.0-ONNX");

/** q8 quantized (~92MB) — good balance of size vs quality for hosting */
const files = [
  "config.json",
  "tokenizer.json",
  "tokenizer_config.json",
  "onnx/model_quantized.onnx",
  "voices/af_heart.bin",
];

async function download(rel) {
  const url = `${base}/${rel}?download=true`;
  const dest = path.join(outRoot, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });

  if (fs.existsSync(dest) && fs.statSync(dest).size > 1000) {
    console.log(`skip (exists): ${rel} (${fs.statSync(dest).size} bytes)`);
    return;
  }

  console.log(`download: ${rel}`);
  const res = await fetch(url, { redirect: "follow" });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
  console.log(`  → ${buf.length} bytes`);
}

console.log(`Kokoro model → ${outRoot}`);
for (const f of files) {
  await download(f);
}
console.log("Done. Deploy hosting to publish under /models/Kokoro-82M-v1.0-ONNX/");
