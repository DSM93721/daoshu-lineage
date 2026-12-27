import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), "utf8"));
const ev = read("research/pilot-xunkong/results/evaluation.json");
const dec = read("research/pilot-xunkong/results/decision.json");

test("M3 preregistered H5 decision is supported", () => {
  assert.equal(dec.h5a_cost, true);
  assert.equal(dec.h5b_staleness, true);
  assert.equal(dec.h5c_accuracy, true);
  assert.equal(dec.h5_supported, true);
  assert.equal(ev.policies.b4.accuracy, 1);
  assert.equal(ev.policies.b4.stale_rate, 0);
  assert.equal(ev.policies.b1.refetch_count, 2365);
  assert.equal(ev.policies.b4.refetch_count, 178);
});

test("M3 dataset contract and per-year query set match", () => {
  assert.equal(ev.data.facts, 468);
  assert.equal(ev.data.versions, 995);
  assert.equal(ev.data.queries, 4286);
  assert.equal(ev.data.statements.sha256, "c1f1fadff6e55a512662214a8dbf5be05935294b7faf59c2e391545c4153713d");
  assert.equal(ev.data.key.sha256, "62c6d00d18dd386a40502404b3f8e58b9e326b7d932d90ce7dd5a652ea50e9ae");
});

test("M3 TTL and K boundaries remain visible", () => {
  const ttl10 = ev.secondary.ttl_grid.find((x) => x.ttl === 10);
  assert.equal(ttl10.b3.refetch_count, ev.policies.b4.refetch_count);
  const k1 = ev.secondary.k_grid.find((x) => x.k === 1);
  assert.equal(k1.b4.refetch_count, ev.policies.b1.refetch_count);
  assert.ok(ev.secondary.k_grid.find((x) => x.k === 3).b4.refetch_count < ev.policies.b4.refetch_count);
  assert.equal(ev.policies.b2_date_aware.accuracy, 1);
  assert.equal(ev.policies.b2_date_aware.refetch_count, 0);
  assert.ok(ev.policies.b2_date_aware.avg_slots_per_fact > ev.policies.b4.avg_slots_per_fact);
});
