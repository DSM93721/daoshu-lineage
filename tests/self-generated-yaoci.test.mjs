import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const folder = path.join(root, "research/self-generated-yaoci");

test("self-generated six-line trace and authored texts are present", () => {
  const trace = JSON.parse(fs.readFileSync(path.join(folder, "evidence/generation-trace.json"), "utf8"));
  const hex = JSON.parse(fs.readFileSync(path.join(folder, "hexagram.json"), "utf8"));
  assert.equal(trace.schema, "daoshu.self-generated-yaoci/v1");
  assert.equal(trace.cases.length, 2);
  assert.deepEqual(trace.cases[0].lines.map((l) => l.value), [7, 7, 8, 8, 8, 9]);
  assert.deepEqual(trace.cases[0].lines.map((l) => l.label), ["初九", "九二", "六三", "六四", "六五", "上九"]);
  assert.equal(trace.cases[0].changedCount, 1);
  assert.notDeepEqual(trace.cases[0].lines.map((l) => l.value), trace.cases[1].lines.map((l) => l.value));
  assert.deepEqual(hex.lines.map((l) => l.value), [7, 7, 8, 8, 8, 9]);
  assert.equal(hex.lines.length, 6);
  assert.ok(hex.lines.every((l) => l.text.length > 0));
  assert.equal(hex.changedLine.label, "上六");
});

test("self-generated assertions pass deterministic checks", () => {
  const out = execFileSync(process.execPath, [path.join(folder, "check.mjs"), "--no-write"], { cwd: root, encoding: "utf8" });
  for (const id of ["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8"]) assert.match(out, new RegExp(`${id} SUPPORTED`));
  const res = JSON.parse(fs.readFileSync(path.join(folder, "evidence/check-result.json"), "utf8"));
  assert.equal(res.assertions, 8);
  assert.equal(res.supported, 8);
  assert.equal(res.falsified, 0);
});
