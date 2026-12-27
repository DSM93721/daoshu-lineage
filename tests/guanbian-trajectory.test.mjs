import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const validator = path.join(root, "tools/guanbian/scripts/validate-trajectory.mjs");
const modelPath = path.join(root, "research/change-field/smoke-v0b/arm-v1.json");
const base = JSON.parse(fs.readFileSync(modelPath, "utf8"));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "guanbian-trajectory-"));
const clone = () => JSON.parse(JSON.stringify(base));
const run = (doc, name) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, JSON.stringify(doc), "utf8");
  return spawnSync(process.execPath, [validator, p], { cwd: root, encoding: "utf8" });
};

test("trajectory: valid v0b v1 smoke output passes", () => {
  const r = run(base, "valid.json");
  assert.equal(r.status, 0, r.stderr);
  const out = JSON.parse(r.stdout);
  assert.equal(out.ok, true);
  assert.equal(out.nodes, 4);
});

test("trajectory: rejects fewer than two time nodes or a single repeated time", () => {
  const one = clone();
  one.trajectory = [one.trajectory[0]];
  let r = run(one, "one-node.json");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /at least 2 nodes/);

  const same = clone();
  same.trajectory.forEach((n) => { n.t = "t0"; });
  r = run(same, "same-time.json");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /at least two distinct time points/);
});

test("trajectory: rejects second_order copied from first_order", () => {
  const copied = clone();
  copied.trajectory[0].second_order = copied.trajectory[0].first_order;
  let r = run(copied, "copied.json");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /identical to first_order/);

  const contains = clone();
  contains.trajectory[0].second_order = contains.trajectory[0].first_order + "，随后如故";
  r = run(contains, "contains.json");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /merely contains first_order/);
});

test("trajectory: rejects empty evidence or evidence without a line number", () => {
  const empty = clone();
  empty.trajectory[0].evidence = [];
  let r = run(empty, "empty-evidence.json");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /evidence/);

  const noLine = clone();
  noLine.trajectory[0].evidence = ["原文如此"];
  r = run(noLine, "no-line.json");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /line reference/);
});

test("trajectory: rejects missing counterfactuals/alternatives/falsifiers", () => {
  for (const key of ["counterfactuals", "alternatives", "falsifiers"]) {
    const m = clone();
    m[key] = [];
    const r = run(m, `empty-${key}.json`);
    assert.equal(r.status, 1, key);
    assert.match(r.stderr, new RegExp(`${key}.*needs at least 1`));
  }
});
