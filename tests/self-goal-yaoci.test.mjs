import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const folder = path.join(root, "research/self-goal-yaoci");
const check = path.join(folder, "check-assertions.mjs");

test("self-goal yaoci evidence is present and keeps exact line hashes", () => {
  const ev = JSON.parse(fs.readFileSync(path.join(folder, "evidence/yawci.json"), "utf8"));
  assert.equal(ev.schema, "daoshu.yaoci-evidence/v1");
  assert.equal(ev.files.length, 3);
  assert.equal(ev.files.reduce((s, f) => s + f.lineCount, 0), 24);
  assert.equal(ev.cuiLineStatements.length, 6);
  assert.ok(ev.files.every((f) => /^[0-9a-f]{64}$/.test(f.sha256)));
  assert.ok(ev.cuiLineStatements.every((l) => /^[0-9a-f]{64}$/.test(l.sha256)));
});

test("self-goal yaoci assertions: one naive mapping falsified, six supported, one meta-limit", () => {
  const out = execFileSync(process.execPath, [check, "--no-write"], { cwd: root, encoding: "utf8" });
  assert.match(out, /A4 FALSIFIED/);
  const res = JSON.parse(fs.readFileSync(path.join(folder, "evidence/check-result.json"), "utf8"));
  assert.equal(res.testable, 7);
  assert.equal(res.supported, 6);
  assert.equal(res.falsified, 1);
  assert.equal(res.unfalsifiableAsPosed, 1);
  assert.equal(res.results.find((r) => r.id === "A4").verdict, "FALSIFIED");
  assert.equal(res.results.find((r) => r.id === "A8").verdict, "UNFALSIFIABLE_AS_POSED");
});
