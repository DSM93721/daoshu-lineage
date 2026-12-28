import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const folder = path.join(root, "research/self-generated-yaoci-cycle2");

test("cycle-02 second generated case and blind test are present", () => {
  const hex = JSON.parse(fs.readFileSync(path.join(folder, "hexagram-v2.json"), "utf8"));
  assert.deepEqual(hex.values, [7, 8, 7, 7, 6, 9]);
  assert.deepEqual(hex.lines.map((l) => l.label), ["初九", "六二", "九三", "九四", "六五", "上九"]);
  assert.deepEqual(hex.changing, ["六五", "上九"]);
  assert.equal(hex.lines.length, 6);
  assert.equal(hex.changedLines.length, 2);
  const blind = JSON.parse(fs.readFileSync(path.join(folder, "evidence/blind-test-result.json"), "utf8"));
  assert.equal(blind.verdict, "FAIL");
  assert.equal(blind.scored.v1.labels_correct, 6);
  assert.equal(blind.scored.v2.labels_correct, 6);
  assert.equal(blind.scored.v1.changing_exact, false);
  assert.equal(blind.scored.v2.changing_exact, false);
});

test("cycle-02 checks: six supported, two blind-readback falsified", () => {
  const r = spawnSync(process.execPath, [path.join(folder, "check.mjs"), "--no-write"], { cwd: root, encoding: "utf8" });
  assert.equal(r.status, 2);
  assert.match(r.stdout, /C5 FALSIFIED/);
  assert.match(r.stdout, /C6 FALSIFIED/);
  const res = JSON.parse(fs.readFileSync(path.join(folder, "evidence/check-result.json"), "utf8"));
  assert.equal(res.assertions, 8);
  assert.equal(res.supported, 6);
  assert.equal(res.falsified, 2);
});
