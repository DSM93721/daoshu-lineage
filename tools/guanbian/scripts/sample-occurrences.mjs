#!/usr/bin/env node
// Deterministically sample 60 keyword occurrences (5 groups x 12) from 3 prose chapters.
// Node 20+, no external deps. Usage: node tools/guanbian/scripts/sample-occurrences.mjs [outDir]
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../../..");
const outDir = path.resolve(process.argv[2] || path.join(repoRoot, "research/change-field/annotation/round1"));

const CHAPTERS = [
  "research/sources/texts/zengshan-07-dongbian.md",
  "research/sources/texts/zengshan-10-wangshuai.md",
  "research/sources/texts/zengshan-26-xunkong.md",
];
const GROUPS = [
  { id: "G1_focal", surfaces: ["用神"], quota: 12 },
  { id: "G2_yuanji", surfaces: ["元神", "原神", "忌神", "仇神"], quota: 12 },
  { id: "G3_wangshuai", surfaces: ["旺相", "休囚", "帝旺", "長生", "日月", "日辰", "月建", "旺", "衰"], quota: 12 },
  { id: "G4_dongbian", surfaces: ["回頭生", "回頭克", "生扶", "克害", "相生", "相克", "動", "變", "化", "靜", "沖", "生", "克"], quota: 12 },
  { id: "G5_kongfu", surfaces: ["到底空", "旬空", "空亡", "出空", "出旬", "填實", "塡實", "沖空", "實空", "沖實", "合空", "沖起", "值日", "月破", "真空", "伏神", "不現", "空", "伏"], quota: 12 },
];
const SEED = 20261227;
const DIAGRAM = /[⚊⚋○ㄨ]/u;
const isProse = (line) => {
  const t = line.trim();
  if (!t) return false;
  if (t.startsWith("#") || t.startsWith("---")) return false;
  if (t.startsWith("來源") || t.startsWith("本書")) return false;
  if (DIAGRAM.test(t)) return false;
  return true;
};

// Longest-surface-first token table; a token belongs to exactly one group.
const tokens = [];
for (const g of GROUPS) for (const s of g.surfaces) tokens.push({ surface: s, group: g.id });
tokens.sort((a, b) => b.surface.length - a.surface.length || a.surface.localeCompare(b.surface));

const sha256 = (buf) => crypto.createHash("sha256").update(buf).digest("hex");
const fileHashes = {};
const pools = new Map(GROUPS.map((g) => [g.id, []]));

for (const rel of CHAPTERS) {
  const abs = path.join(repoRoot, rel);
  const buf = fs.readFileSync(abs);
  fileHashes[rel] = sha256(buf);
  const lines = buf.toString("utf8").split(/\r?\n/);
  for (let li = 0; li < lines.length; li++) {
    const line = lines[li];
    if (!isProse(line)) continue;
    let i = 0;
    while (i < line.length) {
      const hit = tokens.find((t) => line.startsWith(t.surface, i));
      if (!hit) { i += 1; continue; }
      pools.get(hit.group).push({
        file: rel, line: li + 1, term: hit.surface, group: hit.group,
        char_offset: i, sentence: line,
      });
      i += hit.surface.length;
    }
  }
}

// Even-spaced selection within each group's pool (file order then line/offset order).
const selected = [];
const selection = {};
for (const g of GROUPS) {
  const pool = pools.get(g.id);
  const n = Math.min(g.quota, pool.length);
  const idx = [];
  for (let i = 0; i < n; i++) idx.push(Math.floor(((i + 0.5) * pool.length) / n));
  selection[g.id] = { poolSize: pool.length, quota: g.quota, picked: n, indices: idx };
  for (const i of idx) selected.push({ ...pool[i] });
}

// Seeded Fisher-Yates shuffle; IDs then assigned in shuffled order.
let state = SEED >>> 0;
const rnd = () => {
  state ^= state << 13; state >>>= 0;
  state ^= state >>> 17;
  state ^= state << 5; state >>>= 0;
  return state / 0x100000000;
};
for (let i = selected.length - 1; i > 0; i--) {
  const j = Math.floor(rnd() * (i + 1));
  [selected[i], selected[j]] = [selected[j], selected[i]];
}
selected.forEach((row, i) => {
  row.id = `occ-${String(i + 1).padStart(3, "0")}`;
});

fs.mkdirSync(outDir, { recursive: true });
const occPath = path.join(outDir, "occurrences.jsonl");
const body = selected.map((r) => JSON.stringify(r)).join("\n") + "\n";
fs.writeFileSync(occPath, body, "utf8");

const manifest = {
  generatedAt: new Date().toISOString(),
  seed: SEED,
  chapters: CHAPTERS,
  chapterSha256: fileHashes,
  groups: GROUPS.map((g) => ({ id: g.id, surfaces: g.surfaces, quota: g.quota })),
  selection,
  total: selected.length,
  occurrencesSha256: sha256(Buffer.from(body, "utf8")),
  occurrencesFile: "occurrences.jsonl",
  notes: "Prose lines only (excludes headings, source lines, hexagram diagrams). Longest-match tokenization. Stratified equal-spaced selection, then seeded shuffle.",
};
fs.writeFileSync(path.join(outDir, "sample-manifest.json"), JSON.stringify(manifest, null, 2) + "\n", "utf8");

console.log(JSON.stringify({ outDir, total: selected.length, selection, occurrencesSha256: manifest.occurrencesSha256 }, null, 2));
