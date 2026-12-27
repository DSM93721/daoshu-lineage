#!/usr/bin/env node
// One-shot held-out evaluation for the Chinese T2Retrieval pilot.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { prepareQuestion, bm25Scores, rm3, ranking, metrics, aggregate, minmax } from "../src/cn_retrieval.mjs";
import { buildGraphContext, pprFromContext, questionTrigrams } from "../src/cn_graph.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "results");
const all = fs.readFileSync(path.join(OUT, "chinese-candidates.jsonl"), "utf8").trim().split(/\r?\n/).map((l) => JSON.parse(l));
const rows = all.filter((r) => r.split === "test");
const frozen = JSON.parse(fs.readFileSync(path.join(OUT, "chinese-frozen-config.json"), "utf8"));
console.log(`test rows=${rows.length}`);
const B1 = frozen.selected.B1;
const arms = ["B1", "B2", "B3", "B4", "B5"];
const per = Object.fromEntries(arms.map((a) => [a, []]));
let poolRecallSum = 0;
for (const row of rows) {
  poolRecallSum += row.pool_recall20;
  const p = prepareQuestion(row, B1);
  const base = bm25Scores(p, B1);
  const rm = rm3(p, frozen.selected.B2, B1);
  const ctx = buildGraphContext(row, p, questionTrigrams(row.question));
  const addGraph = (scores, layered) => {
    const g = pprFromContext(ctx, p, row.question, layered, base);
    const gn = minmax(g.vec);
    return scores.map((s, i) => s + layered.lambda * gn[i]);
  };
  const scoresByArm = {
    B1: base,
    B2: rm,
    B3: addGraph(base, frozen.selected.B3.layered),
    B4: addGraph(base, frozen.selected.B4.layered),
    B5: addGraph(rm, frozen.selected.B5.layered),
  };
  for (const arm of arms) per[arm].push({ id: row.id, ...metrics(ranking(scoresByArm[arm]), p) });
}
const summary = Object.fromEntries(arms.map((arm) => [arm, aggregate(per[arm])]));
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function bootstrapDelta(metricName, seed = 20261227, B = 10000) {
  const diffs = rows.map((_, i) => per.B5[i][metricName] - per.B2[i][metricName]);
  const n = diffs.length;
  const mean = diffs.reduce((s, x) => s + x, 0) / n;
  const rand = mulberry32(seed);
  const means = new Float64Array(B);
  for (let b = 0; b < B; b++) {
    let sum = 0;
    for (let i = 0; i < n; i++) sum += diffs[Math.floor(rand() * n)];
    means[b] = sum / n;
  }
  means.sort();
  return { mean_delta: mean, ci95: [means[Math.floor(0.025 * B)], means[Math.floor(0.975 * B)]] };
}
const primary = bootstrapDelta("support_recall@5");
const ndcg = bootstrapDelta("ndcg@10");
const secondaryB4B3 = (() => {
  const diffs = rows.map((_, i) => per.B4[i]["support_recall@5"] - per.B3[i]["support_recall@5"]);
  const mean = diffs.reduce((s, x) => s + x, 0) / diffs.length;
  const vals = [];
  const rand = mulberry32(20261227);
  for (let b = 0; b < 10000; b++) {
    let sum = 0;
    for (let i = 0; i < diffs.length; i++) sum += diffs[Math.floor(rand() * diffs.length)];
    vals.push(sum / diffs.length);
  }
  vals.sort((a, b) => a - b);
  return { mean_delta: mean, ci95: [vals[250], vals[9750]] };
})();
const wins = rows.reduce((acc, _, i) => {
  const d = per.B5[i]["support_recall@5"] - per.B2[i]["support_recall@5"];
  acc[d > 1e-12 ? "win" : d < -1e-12 ? "loss" : "tie"]++;
  return acc;
}, { win: 0, loss: 0, tie: 0 });
const passed = primary.mean_delta >= 0.02 && primary.ci95[0] > 0 && ndcg.mean_delta >= -0.01;
const result = {
  evaluated_at: new Date().toISOString(),
  n_test: rows.length,
  pool_recall20_mean: poolRecallSum / rows.length,
  summary,
  comparison_B5_minus_B2: {
    "support_recall@5": primary,
    "ndcg@10": ndcg,
    paired_wins_ties_losses: wins,
    bootstrap: { B: 10000, seed: 20261227, resampling: "paired query-level bootstrap" },
  },
  secondary_B4_minus_B3: { "support_recall@5": secondaryB4B3 },
  criterion: { min_recall_gain: 0.02, ci95_lower_gt_zero: true, max_ndcg10_drop: -0.01, passed },
  caveat: "Chinese web passage retrieval, within top-20 candidate pool only, binary qrels; not multi-hop or ancient-text retrieval.",
};
fs.writeFileSync(path.join(OUT, "chinese-evaluation.json"), JSON.stringify(result, null, 2) + "\n");
fs.writeFileSync(path.join(OUT, "chinese-per-question.json"), JSON.stringify(per) + "\n");
console.log(JSON.stringify({
  n_test: rows.length,
  pool_recall20_mean: result.pool_recall20_mean,
  summary: Object.fromEntries(arms.map((a) => [a, {
    "support_recall@5": summary[a]["support_recall@5"],
    "support_recall@10": summary[a]["support_recall@10"],
    "ndcg@10": summary[a]["ndcg@10"],
    "relative_recall@5": summary[a]["relative_recall@5"],
  }])),
  comparison: result.comparison_B5_minus_B2,
  secondary: result.secondary_B4_minus_B3,
  criterion: result.criterion,
}, null, 2));
