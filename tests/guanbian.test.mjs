import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const lexicon = path.join(root, "research/change-field/lexicon-v0.jsonl");
const validator = path.join(root, "tools/guanbian/scripts/validate.mjs");

test("GuanBian v0 lexicon passes the annotation validator", () => {
  const out = execFileSync(process.execPath, [validator, lexicon], { cwd: root, encoding: "utf8" });
  assert.match(out, /"errors": 0/);
});

test("GuanBian v0 lexicon contains the change-field role vocabulary", () => {
  const rows = fs.readFileSync(lexicon, "utf8").trim().split(/\r?\n/).map((l) => JSON.parse(l));
  assert.equal(rows.length, 13);
  const roles = new Set(rows.flatMap((r) => r.roles));
  for (const r of ["focal", "field", "operator", "trigger", "time", "outcome"]) {
    assert.ok(roles.has(r), `missing role ${r}`);
  }
  assert.ok(rows.some((r) => r.term === "旬空"));
  assert.ok(rows.some((r) => r.term === "应期"));
});
