#!/usr/bin/env node
// Fetch MuSiQue-Ans v1.0 dev from Hugging Face, with an accessible mirror fallback.
// Usage: node scripts/fetch-data.mjs [--mirror hf-mirror]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "data", "musique_ans_v1.0_dev.jsonl");
const SHA = "15fa63794d18a94ce12411aca6e2327e65b6e83b0b1490efab3f1962e48abf3b";
const urls = process.argv.includes("--mirror")
  ? ["https://hf-mirror.com/datasets/voidful/MuSiQue/resolve/main/musique_ans_v1.0_dev.jsonl"]
  : [
      "https://huggingface.co/datasets/voidful/MuSiQue/resolve/main/musique_ans_v1.0_dev.jsonl",
      "https://hf-mirror.com/datasets/voidful/MuSiQue/resolve/main/musique_ans_v1.0_dev.jsonl",
    ];
fs.mkdirSync(path.dirname(OUT), { recursive: true });
if (fs.existsSync(OUT) && createHash("sha256").update(fs.readFileSync(OUT)).digest("hex") === SHA) {
  console.log("already present, sha256 matches"); process.exit(0);
}
let saved = false;
for (const url of urls) {
  console.log("fetching", url);
  try {
    const res = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 lineage-v2-research" }, signal: AbortSignal.timeout(120000) });
    if (!res.ok) { console.log("HTTP", res.status); continue; }
    const bytes = Buffer.from(await res.arrayBuffer());
    const sha = createHash("sha256").update(bytes).digest("hex");
    if (sha !== SHA) { console.log("sha mismatch", sha); continue; }
    fs.writeFileSync(OUT, bytes);
    saved = true;
    console.log("saved", bytes.length, "bytes, sha256", sha);
    break;
  } catch (err) { console.log("fetch failed:", String(err?.message || err)); }
}
if (!saved) { console.error("download failed; try `node scripts/fetch-data.mjs --mirror hf-mirror`"); process.exit(1); }
