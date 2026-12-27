#!/usr/bin/env node
// Calibration only: selects hyperparameters on the ID-hash calibration split.
// The test split is never read by this script.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { prepareQuestion, bm25Scores, rm3, ranking, metrics, aggregate, minmax } from "../src/retrieval.mjs";
import { buildPpr, questionEntitySet } from "../src/entity_graph.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = process.argv[2] || path.join(ROOT, "data", "musique_ans_v1.0_dev.jsonl");
const OUT = path.join(ROOT, "results");
fs.mkdirSync(OUT, { recursive: true });

export function splitOf(id) {
  const h = createHash("sha256").update(id).digest("hex").slice(0, 8);
  return parseInt(h, 16) % 8 === 0 ? "calibration" : "test";
}
const rows = fs.readFileSync(DATA, "utf8").trim().split(/\r?\n/).map((l) => JSON.parse(l));
const calibration = rows.filter((r) => splitOf(r.id) === "calibration");
console.log(`rows=${rows.length} calibration=${calibration.length}`);

function aggregateConfig(config, label) {
  const per = calibration.map((row) => {
    const prepared = prepareQuestion(row, config.bm25);
    const base = bm25Scores(prepared, config.bm25);
    let scores = base;
    if (config.bm25rm3) scores = rm3(prepared, config.bm25rm3, config.bm25);
    const graph = config.graph ? buildPpr(row, prepared, row.question, questionEntitySet(row.question), config.graph, base) : null;
    if (graph) {
      const gnorm = minmax(graph.vec);
      scores = scores.map((s, i) => s + config.graph.lambda * gnorm[i]);
    }
    return metrics(ranking(scores), prepared);
  });
  const agg = aggregate(per);
  console.log(`${label} recall@5=${(agg["support_recall@5"] * 100).toFixed(3)} all@5=${(agg["all_support@5"] * 100).toFixed(3)} recall@10=${(agg["support_recall@10"] * 100).toFixed(3)}`);
  return agg;
}

let bestBm25 = null;
let bestBm25Recall = -1;
for (const titleWeight of [2, 1, 3]) for (const k1 of [1.2, 0.9, 1.5]) for (const b of [0.75, 0.5]) {
  const bm25 = { titleWeight, k1, b };
  const agg = aggregateConfig({ bm25 }, `B1 ${JSON.stringify(bm25)}`);
  if (agg["support_recall@5"] > bestBm25Recall + 1e-12) {
    bestBm25Recall = agg["support_recall@5"];
    bestBm25 = { bm25, agg };
  }
}
console.log("selected B1", JSON.stringify(bestBm25));

let bestB2 = null;
let bestB2Recall = -1;
for (const alpha of [0.35, 0.2, 0.5, 0.65]) for (const feedbackDocs of [5, 3, 8]) {
  const bm25rm3 = { alpha, feedbackDocs };
  const agg = aggregateConfig({ bm25: bestBm25.bm25, bm25rm3 }, `B2 ${JSON.stringify(bm25rm3)}`);
  if (agg["support_recall@5"] > bestB2Recall + 1e-12) {
    bestB2Recall = agg["support_recall@5"];
    bestB2 = { bm25: bestBm25.bm25, bm25rm3, agg };
  }
}
console.log("selected B2", JSON.stringify(bestB2));

let bestB3 = null;
let bestB3Recall = -1;
for (const lambda of [0.1, 0.05, 0.2, 0.35]) for (const restartAlpha of [0.7, 0.5, 0.85]) {
  const graph = { lambda, restartAlpha, anchorTop: 1, anchored: false };
  const agg = aggregateConfig({ bm25: bestBm25.bm25, graph }, `B3 ${JSON.stringify(graph)}`);
  if (agg["support_recall@5"] > bestB3Recall + 1e-12) {
    bestB3Recall = agg["support_recall@5"];
    bestB3 = { bm25: bestBm25.bm25, graph, agg };
  }
}
console.log("selected B3", JSON.stringify(bestB3));

let bestB4 = null;
let bestB4Recall = -1;
for (const lambda of [0.1, 0.05, 0.2, 0.35]) for (const restartAlpha of [0.7, 0.5, 0.85]) for (const anchorTop of [2, 1, 3]) {
  const graph = { lambda, restartAlpha, anchorTop, anchored: true };
  const agg = aggregateConfig({ bm25: bestBm25.bm25, graph }, `B4 ${JSON.stringify(graph)}`);
  if (agg["support_recall@5"] > bestB4Recall + 1e-12) {
    bestB4Recall = agg["support_recall@5"];
    bestB4 = { bm25: bestBm25.bm25, graph, agg };
  }
}
console.log("selected B4", JSON.stringify(bestB4));

const baselines = { B1: bestBm25, B2: bestB2, B3: bestB3 };
let bestBaselineName = "B1";
for (const [name, obj] of Object.entries(baselines)) {
  if (obj.agg["support_recall@5"] > baselines[bestBaselineName].agg["support_recall@5"] + 1e-12) bestBaselineName = name;
}
const frozen = {
  frozen_at: new Date().toISOString(),
  splits: { rule: "parseInt(sha256(id).slice(0,8),16) % 8 === 0 → calibration; otherwise test", calibration_n: calibration.length, test_n: rows.length - calibration.length },
  selected: { B1: bestBm25.bm25, B2: bestB2.bm25rm3, B3: bestB3.graph, B4: bestB4.graph },
  calibration_best_baseline: bestBaselineName,
  calibration_scores: {
    B1: bestBm25.agg, B2: bestB2.agg, B3: bestB3.agg, B4: bestB4.agg,
  },
  note: "Test split has not been evaluated when this file is written.",
};
fs.writeFileSync(path.join(OUT, "frozen-config.json"), JSON.stringify(frozen, null, 2) + "\n");
console.log("FROZEN", JSON.stringify(frozen.selected));
