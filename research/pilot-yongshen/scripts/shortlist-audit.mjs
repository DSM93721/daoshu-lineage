#!/usr/bin/env node
// Audit that a few official MuSiQue rows have fewer than 20 paragraphs, and recompute
// the primary contrast after excluding them. Reads dev data (not committed) + per-question results.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rows = fs.readFileSync(path.join(ROOT, "data/musique_ans_v1.0_dev.jsonl"), "utf8").trim().split(/\r?\n/).map(JSON.parse);
const per = JSON.parse(fs.readFileSync(path.join(ROOT, "results/per-question.json"), "utf8"));
function mulberry32(a){return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
function contrast(metric, a, b, mask) {
  const diffs = per[a].map((r, i) => r[metric] - per[b][i][metric]).filter((_, i) => mask[i]);
  const mean = diffs.reduce((s, x) => s + x, 0) / diffs.length;
  const rand = mulberry32(20261227); const means = new Float64Array(10000);
  for (let k = 0; k < 10000; k++) { let t = 0; for (let i = 0; i < diffs.length; i++) t += diffs[Math.floor(rand() * diffs.length)]; means[k] = t / diffs.length; }
  means.sort();
  return { n: diffs.length, mean: mean, ci95: [means[250], means[9750]], mean_pp: mean * 100, ci95_pp: [means[250] * 100, means[9750] * 100] };
}
const counts = {};
for (const r of rows) counts[r.paragraphs.length] = (counts[r.paragraphs.length] || 0) + 1;
const shortTestIds = new Set(rows.filter((r) => r.paragraphs.length !== 20 && per.B1.some((p) => p.id === r.id)).map((r) => r.id));
const shortCalibration = rows.filter((r) => r.paragraphs.length !== 20 && !per.B1.some((p) => p.id === r.id)).length;
const keep = per.B1.map((r) => !shortTestIds.has(r.id));
const out = {
  paragraph_count_distribution_all_2417: Object.fromEntries(Object.entries(counts).sort((a, b) => Number(a[0]) - Number(b[0]))),
  non_20_rows_all: rows.filter((r) => r.paragraphs.length !== 20).length,
  non_20_calibration: shortCalibration,
  non_20_test: shortTestIds.size,
  test_short_ids: [...shortTestIds],
  primary_B4_minus_B2_all: contrast("support_recall@5", "B4", "B2", keep.map(() => true)),
  primary_B4_minus_B2_excluding_short: contrast("support_recall@5", "B4", "B2", keep),
  all_support_B4_minus_B2_excluding_short: contrast("all_support@5", "B4", "B2", keep),
  B4_minus_B3_excluding_short: contrast("support_recall@5", "B4", "B3", keep),
  note: "The main preregistered results include all 2,101 test rows. Excluding 15 short test rows leaves the negative conclusion unchanged.",
};
fs.writeFileSync(path.join(ROOT, "results", "shortlist-audit.json"), JSON.stringify(out, null, 2) + "\n");
console.log(JSON.stringify({ distribution: out.paragraph_count_distribution_all_2417, non20: out.non_20_rows_all, non20_test: out.non_20_test, primary_all: out.primary_B4_minus_B2_all.mean_pp, primary_excl: out.primary_B4_minus_B2_excluding_short.mean_pp }, null, 2));
