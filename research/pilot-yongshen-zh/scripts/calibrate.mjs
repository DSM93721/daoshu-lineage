#!/usr/bin/env node
// Calibration only for the Chinese T2Retrieval reranking pilot.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { prepareQuestion, bm25Scores, rm3, ranking, metrics, aggregate, minmax } from "../src/cn_retrieval.mjs";
import { buildGraphContext, pprFromContext, questionTrigrams } from "../src/cn_graph.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = path.join(ROOT, "results", "chinese-candidates.jsonl");
const OUT = path.join(ROOT, "results");
const all = fs.readFileSync(DATA, "utf8").trim().split(/\r?\n/).map((l) => JSON.parse(l));
const rows = all.filter((r) => r.split === "calibration");
console.log(`rows=${all.length} calibration=${rows.length} pool_recall20=${aggregate(rows.map((r) => ({ r: r.pool_recall20 }))).r.toFixed(4)}`);
const B0 = { titleWeight: 2, k1: 1.2, b: 0.75 };

function evaluateB1(params) {
  const per = rows.map((row) => {
    const p = prepareQuestion(row, params);
    return metrics(ranking(bm25Scores(p, params)), p);
  });
  return aggregate(per);
}
let bestB1 = null, bestB1R = -1;
for (const titleWeight of [2, 1, 3]) for (const k1 of [1.2, 0.9, 1.5]) for (const b of [0.75, 0.5]) {
  const params = { titleWeight, k1, b };
  const agg = evaluateB1(params);
  console.log(`B1 ${JSON.stringify(params)} recall@5=${(agg["support_recall@5"] * 100).toFixed(3)} ndcg@10=${(agg["ndcg@10"] * 100).toFixed(3)}`);
  if (agg["support_recall@5"] > bestB1R + 1e-12) { bestB1R = agg["support_recall@5"]; bestB1 = { params, agg }; }
}
console.log("selected B1", JSON.stringify(bestB1));

// Freeze B1-prepared data for the remaining arms.
const preparedRows = rows.map((row) => prepareQuestion(row, bestB1.params));

function evaluateB2(params) {
  const per = preparedRows.map((p, i) => metrics(ranking(rm3(p, params, bestB1.params)), p));
  return aggregate(per);
}
let bestB2 = null, bestB2R = -1;
for (const alpha of [0.35, 0.2, 0.5, 0.65]) for (const feedbackDocs of [5, 3, 8]) {
  const params = { alpha, feedbackDocs };
  const agg = evaluateB2(params);
  console.log(`B2 ${JSON.stringify(params)} recall@5=${(agg["support_recall@5"] * 100).toFixed(3)} ndcg@10=${(agg["ndcg@10"] * 100).toFixed(3)}`);
  if (agg["support_recall@5"] > bestB2R + 1e-12) { bestB2R = agg["support_recall@5"]; bestB2 = { params, agg }; }
}
console.log("selected B2", JSON.stringify(bestB2));

const contexts = rows.map((row, i) => buildGraphContext(row, preparedRows[i], questionTrigrams(row.question)));
const baseScores = preparedRows.map((p) => bm25Scores(p, bestB1.params));
const rm3Scores = preparedRows.map((p) => rm3(p, bestB2.params, bestB1.params));

function evalGraph({ useRm3, anchored, lambda, restartAlpha, anchorTop }) {
  const per = preparedRows.map((p, i) => {
    const params = { anchored, lambda, restartAlpha, anchorTop };
    const ctx = contexts[i];
    const graph = pprFromContext(ctx, p, rows[i].question, params, baseScores[i]);
    const gn = minmax(graph.vec);
    const base = useRm3 ? rm3Scores[i] : baseScores[i];
    const scores = base.map((s, j) => s + lambda * gn[j]);
    return metrics(ranking(scores), p);
  });
  return aggregate(per);
}

let bestB3 = null, bestB3R = -1;
for (const lambda of [0.1, 0.05, 0.2, 0.35]) for (const restartAlpha of [0.7, 0.5, 0.85]) {
  const params = { useRm3: false, anchored: false, lambda, restartAlpha, anchorTop: 1 };
  const agg = evalGraph(params);
  console.log(`B3 ${JSON.stringify(params)} recall@5=${(agg["support_recall@5"] * 100).toFixed(3)} ndcg@10=${(agg["ndcg@10"] * 100).toFixed(3)}`);
  if (agg["support_recall@5"] > bestB3R + 1e-12) { bestB3R = agg["support_recall@5"]; bestB3 = { params, agg }; }
}
console.log("selected B3", JSON.stringify(bestB3));

let bestB4 = null, bestB4R = -1;
for (const lambda of [0.1, 0.05, 0.2, 0.35]) for (const restartAlpha of [0.7, 0.5, 0.85]) for (const anchorTop of [2, 1, 3]) {
  const params = { useRm3: false, anchored: true, lambda, restartAlpha, anchorTop };
  const agg = evalGraph(params);
  console.log(`B4 ${JSON.stringify(params)} recall@5=${(agg["support_recall@5"] * 100).toFixed(3)} ndcg@10=${(agg["ndcg@10"] * 100).toFixed(3)}`);
  if (agg["support_recall@5"] > bestB4R + 1e-12) { bestB4R = agg["support_recall@5"]; bestB4 = { params, agg }; }
}
console.log("selected B4", JSON.stringify(bestB4));

const b5params = { ...bestB4.params, useRm3: true };
const b5agg = evalGraph(b5params);
console.log(`B5 ${JSON.stringify(b5params)} recall@5=${(b5agg["support_recall@5"] * 100).toFixed(3)} ndcg@10=${(b5agg["ndcg@10"] * 100).toFixed(3)}`);

const frozen = {
  frozen_at: new Date().toISOString(),
  protocol: "T2Retrieval Chinese within-top-20 reranking; calibration split selected by split field in chinese-candidates.jsonl",
  selected: {
    B1: bestB1.params,
    B2: bestB2.params,
    B3: { layered: bestB3.params },
    B4: { layered: bestB4.params },
    B5: { layered: b5params, rm3: bestB2.params },
  },
  calibration_scores: { B1: bestB1.agg, B2: bestB2.agg, B3: bestB3.agg, B4: bestB4.agg, B5: b5agg },
  note: "Test split not evaluated when this file is written. B5 reuses B2 RM3 and B4 graph parameters, as preregistered.",
};
fs.writeFileSync(path.join(OUT, "chinese-frozen-config.json"), JSON.stringify(frozen, null, 2) + "\n");
console.log("FROZEN", JSON.stringify(frozen.selected));
