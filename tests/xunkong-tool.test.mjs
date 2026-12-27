import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), "utf8"));
const h6 = read("research/pilot-xunkong-tool/results/h6-confirm-seeds1-4.json");
const h7 = read("research/pilot-xunkong-tool/results/h7-confirm-seeds5-8.json");
const dev = read("research/pilot-xunkong-tool/results/dev-v2-seed0.json");

test("M3b H6 negative result is preserved", () => {
  assert.equal(h6.aggregate.baseline.wrong, 0);
  assert.equal(h6.aggregate.suspend.wrong, 33);
  assert.equal(h6.aggregate.suspend.dep_stale, 4765);
});

test("M3b H7 corrected policy passes on new seeds", () => {
  assert.equal(h7.aggregate.baseline.wrong, 0);
  assert.equal(h7.aggregate.suspend.wrong, 0);
  assert.equal(h7.aggregate.suspend.skipped, 7715);
  assert.equal(h7.aggregate.baseline.skipped, 5672);
  assert.ok(h7.aggregate.suspend.skip_rate >= h7.aggregate.baseline.skip_rate + 0.10);
  assert.ok(h7.aggregate.suspend.correct_skip_rate >= h7.aggregate.baseline.correct_skip_rate + 0.10);
  assert.equal(h7.aggregate.suspend.revalidation_checks, 5700);
  assert.equal(h7.aggregate.suspend.reactivations, 5700);
});

test("M3b dev seed 0 is separate from confirmatory seeds", () => {
  assert.deepEqual(dev.seeds, [0]);
  assert.equal(dev.aggregate.suspend.wrong, 0);
  assert.equal(dev.aggregate.suspend.skipped, 1916);
});
