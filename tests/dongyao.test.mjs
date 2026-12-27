import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), "utf8"));
const ev = read("research/pilot-dongyao/results/evaluation.json");
const fb = read("research/pilot-dongyao/results/final-baselines.json");
const dec = read("research/pilot-dongyao/results/decision.json");

test("M4 preregistered Q1/Q2/Q3 decision is supported", () => {
  assert.equal(dec.q1_correctness, true);
  assert.equal(dec.q2_cost, true);
  assert.equal(dec.q3_baselines_need_update, true);
  assert.equal(dec.h4_supported, true);
  assert.equal(ev.primary.selective.mismatch_vs_global_total, 0);
  assert.ok(ev.primary.selective.recomputes <= 0.05 * ev.primary.global.recomputes);
  assert.ok(ev.primary.selective.lookups <= 0.05 * ev.primary.global.lookups);
});

test("M4 negative-dependency diagnostic is nontrivial", () => {
  assert.ok(ev.primary.diagnostics.no_negative_dependency_mismatch_total > 0);
  assert.ok(fb.stale_final_errors > 0);
  assert.ok(fb.local_only_final_errors > 0);
});

test("M4 dataset hash matches the preregistration contract", () => {
  assert.equal(
    ev.dataset.sha256,
    "f82091cbb668cef8f2537f79f1768af1840184450b347ff8c344336090ddc71e"
  );
  assert.equal(ev.primary.n_queries, 21649);
  assert.equal(ev.primary.n_batches, 3000);
});
