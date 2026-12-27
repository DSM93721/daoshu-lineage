#!/usr/bin/env node
// One-shot held-out evaluation using the frozen configuration.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { prepareQuestion, bm25Scores, rm3, ranking, metrics, aggregate, minmax } from "../src/retrieval.mjs";
import { buildPpr, questionEntitySet } from "../src/entity_graph.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = process.argv[2] || path.join(ROOT, "data", "musique_ans_v1.0_dev.jsonl");
const OUT = path.join(ROOT, "results");
const frozen = JSON.parse(fs.readFileSync(path.join(OUT, "frozen-config.json"), "utf8"));
function splitOf(id) {
  const h = createHash("sha256").update(id).digest("hex").slice(0, 8);
  return parseInt(h, 16) % 8 === 0 ? "calibration" : "test";
}
const allRows = fs.readFileSync(DATA, "utf8").trim().split(/\r?\n/).map((l) => JSON.parse(l));
const rows = allRows.filter((r) => splitOf(r.id) === "test");
console.log(`test rows=${rows.length}`);

function scoreAll(row, arm) {
  const B = frozen.selected.B1;
  const prepared = prepareQuestion(row, B);
  const base = bm25Scores(prepared, B);
  if (arm === "B1") return { prepared, scores: base };
  if (arm === "B2") return { prepared, scores: rm3(prepared, frozen.selected.B2, B) };
  const graph = frozen.selected[arm];
  const ppr = buildPpr(row, prepared, row.question, questionEntitySet(row.question), graph, base);
  const gnorm = minmax(ppr.vec);
  return { prepared, scores: base.map((s, i) => s + graph.lambda * gnorm[i]), anchors: ppr.anchors.length };
}

const arms = ["B1", "B2", "B3", "B4"];
const perQuestion = Object.fromEntries(arms.map((arm) => [arm, []]));
const byHop = Object.fromEntries(arms.map((arm) => [arm, {}]));
for (const row of rows) {
  for (const arm of arms) {
    const { prepared, scores } = scoreAll(row, arm);
    const m = metrics(ranking(scores), prepared);
    perQuestion[arm].push({ id: row.id, hop: Number(row.id.match(/^(\d)hop/)?.[1] || 0), ...m });
    const hop = String(Number(row.id.match(/^(\d)hop/)?.[1] || 0));
    (byHop[arm][hop] ||= []).push(m);
  }
}
const summary = {};
for (const arm of arms) {
  summary[arm] = aggregate(perQuestion[arm]);
  summary[arm].by_hop = Object.fromEntries(Object.entries(byHop[arm]).sort().map(([hop, arr]) => [hop, aggregate(arr)]));
  summary[arm].hop_n = Object.fromEntries(Object.entries(byHop[arm]).sort().map(([hop, arr]) => [hop, arr.length]));
}
const baseline = frozen.calibration_best_baseline;
const treatment = "B4";
const delta = (get) => rows.map((_, i) => get(treatment, i) - get(baseline, i));
function bootstrapDelta(get, seed = 20261227, B = 10000) {
  const diffs = delta(get);
  const n = diffs.length;
  const mean = diffs.reduce((s, x) => s + x, 0) / n;
  // Mulberry32: the earlier LCG gave a visibly non-centred interval on a
  // secondary Chinese contrast; no point estimates or configs were changed.
  let state = seed >>> 0;
  const rand = () => {
    state = (state + 0x6D2B79F5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const means = new Float64Array(B);
  for (let b = 0; b < B; b++) {
    let sum = 0;
    for (let i = 0; i < n; i++) sum += diffs[Math.floor(rand() * n)];
    means[b] = sum / n;
  }
  means.sort();
  return { mean_delta: mean, ci95: [means[Math.floor(0.025 * B)], means[Math.floor(0.975 * B)]] };
}
const primary = bootstrapDelta((arm, i) => perQuestion[arm][i]["support_recall@5"]);
const all5 = bootstrapDelta((arm, i) => perQuestion[arm][i]["all_support@5"]);
const wins = rows.reduce((acc, _, i) => {
  const d = perQuestion[treatment][i]["support_recall@5"] - perQuestion[baseline][i]["support_recall@5"];
  acc[d > 1e-12 ? "win" : d < -1e-12 ? "loss" : "tie"]++;
  return acc;
}, { win: 0, loss: 0, tie: 0 });
const pass = primary.mean_delta >= 0.02 && primary.ci95[0] > 0 && all5.mean_delta >= -0.01;
const result = {
  evaluated_at: new Date().toISOString(),
  data: { file: path.basename(DATA), sha256: createHash("sha256").update(fs.readFileSync(DATA)).digest("hex"), n_test: rows.length },
  baseline_name: baseline,
  summary,
  comparison_B4_minus_baseline: {
    baseline,
    "support_recall@5": primary,
    "all_support@5": all5,
    paired_wins_ties_losses: wins,
    bootstrap: { B: 10000, seed: 20261227, resampling: "paired question-level bootstrap" },
  },
  criterion: { min_recall_gain: 0.02, require_ci95_lower_gt_zero: true, max_all_support_drop: -0.01, passed: pass },
  caveat: "Within-question reranking over 20 provided paragraphs only; no reader or end-to-end QA result.",
};
fs.writeFileSync(path.join(OUT, "evaluation.json"), JSON.stringify(result, null, 2) + "\n");
fs.writeFileSync(path.join(OUT, "per-question.json"), JSON.stringify(perQuestion) + "\n");
console.log(JSON.stringify({
  baseline,
  summary: Object.fromEntries(arms.map((a) => [a, {
    "support_recall@5": summary[a]["support_recall@5"],
    "all_support@5": summary[a]["all_support@5"],
    "support_recall@10": summary[a]["support_recall@10"],
    support_mrr: summary[a].support_mrr,
  }])),
  comparison: result.comparison_B4_minus_baseline,
  criterion: result.criterion,
}, null, 2));
