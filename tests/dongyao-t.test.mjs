import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), "utf8"));
const ev = read("research/pilot-dongyao-t/results/evaluation.json");
const dec = read("research/pilot-dongyao-t/results/decision.json");
const fb = read("research/pilot-dongyao-t/results/final-baselines.json");

test("H8 MQuAKE-T selective propagation is supported", () => {
  assert.equal(dec.q1_correctness, true);
  assert.equal(dec.q2_cost, true);
  assert.equal(dec.q3_baselines_need_update, true);
  assert.equal(dec.h8_supported, true);
  assert.equal(ev.primary.selective.mismatch_vs_global_total, 0);
  assert.ok(ev.primary.selective.recomputes <= 0.05 * ev.primary.global.recomputes);
  assert.ok(ev.primary.selective.lookups <= 0.05 * ev.primary.global.lookups);
});

test("H8 MQuAKE-T exclusions and workload counts are fixed", () => {
  assert.deepEqual(ev.dataset.excluded_cases, [424]);
  assert.equal(ev.dataset.cases, 1867);
  assert.equal(ev.dataset.initial_facts, 1917);
  assert.equal(ev.primary.n_queries, 3160);
  assert.equal(ev.primary.n_batches, 1867);
  assert.equal(ev.primary.selective.recomputes, 5916);
  assert.equal(ev.primary.global.recomputes, 5899720);
  assert.ok(fb.stale_final_errors > 0);
  assert.ok(fb.local_only_final_errors > 0);
});
