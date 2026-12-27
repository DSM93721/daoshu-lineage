import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const script = path.join(root, "tools/guanbian/scripts/agreement.mjs");
const dir = path.join(root, "research/change-field/annotation/round1");
const files = [path.join(dir, "occurrences.jsonl"), path.join(dir, "annotator-A.jsonl"), path.join(dir, "annotator-B.jsonl")];

test("agreement: round1 gate passes and zero-positive secondary roles are null, not kappa=1", () => {
  const out = execFileSync(process.execPath, [script, ...files], { cwd: root, encoding: "utf8" });
  const a = JSON.parse(out);
  assert.equal(a.n, 60);
  assert.equal(a.gate.passed, true);
  assert.equal(a.primary_role.kappa, 1);
  assert.equal(a.primary_role.p_o, 1);
  assert.equal(a.condition_linked.kappa, 0.914894);
  assert.equal(a.secondary_roles.exact_set_agreement, 0.9);
  assert.equal(a.secondary_roles.per_role.field.kappa, 0.745763);
  assert.equal(a.secondary_roles.per_role.field.A_positive, 14);
  assert.equal(a.secondary_roles.per_role.field.B_positive, 18);
  for (const role of ["focal", "relation", "operator", "trigger", "time", "state", "outcome", "candidate", "unobserved"]) {
    assert.equal(a.secondary_roles.per_role[role].kappa, null, `${role} kappa should be null`);
    assert.equal(a.secondary_roles.per_role[role].p_o, null, `${role} p_o should be null`);
  }
});
