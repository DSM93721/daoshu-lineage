#!/usr/bin/env node
// Inter-annotator agreement for H-CF keyword-usage annotations.
// Usage: node tools/guanbian/scripts/agreement.mjs <occurrences.jsonl> <annotator-A.jsonl> <annotator-B.jsonl> [out.json]
// Node 20+, no external deps.
import fs from "node:fs";
import path from "node:path";

const [occPath, aPath, bPath, outPath] = process.argv.slice(2);
if (!occPath || !aPath || !bPath) {
  console.error("usage: node agreement.mjs <occurrences.jsonl> <annotator-A.jsonl> <annotator-B.jsonl> [out.json]");
  process.exit(2);
}

const PRIMARY_ROLES = ["focal", "relation", "operator", "trigger", "time", "state", "outcome", "candidate", "unobserved"];
const ALL_ROLES = [...PRIMARY_ROLES, "field"];

const readJsonl = (p) => fs.readFileSync(p, "utf8").split(/\r?\n/).filter((l) => l.trim()).map((l, i) => {
  try { return JSON.parse(l); } catch (e) { throw new Error(`${p}:${i + 1} JSON parse failed: ${e.message}`); }
});

const occ = readJsonl(occPath);
const A = readJsonl(aPath);
const B = readJsonl(bPath);
const errors = [];

const validate = (rows, label) => {
  const seen = new Map();
  for (const r of rows) {
    if (!r || typeof r.id !== "string") { errors.push(`${label}: row without id`); continue; }
    if (seen.has(r.id)) errors.push(`${label}: duplicate id ${r.id}`);
    seen.set(r.id, r);
    if (!PRIMARY_ROLES.includes(r.primary_role)) errors.push(`${label}: ${r.id} bad primary_role ${r.primary_role}`);
    if (!Array.isArray(r.secondary_roles)) errors.push(`${label}: ${r.id} secondary_roles not array`);
    else {
      if (r.secondary_roles.length > 2) errors.push(`${label}: ${r.id} more than 2 secondary_roles`);
      for (const s of r.secondary_roles) if (!ALL_ROLES.includes(s)) errors.push(`${label}: ${r.id} bad secondary role ${s}`);
      if (new Set(r.secondary_roles).size !== r.secondary_roles.length) errors.push(`${label}: ${r.id} duplicate secondary role`);
    }
    if (!["yes", "no"].includes(r.condition_linked)) errors.push(`${label}: ${r.id} bad condition_linked ${r.condition_linked}`);
    if (typeof r.note !== "string" || !r.note.trim()) errors.push(`${label}: ${r.id} empty note`);
    else if ([...r.note].length > 40) errors.push(`${label}: ${r.id} note longer than 40 chars`);
  }
  return seen;
};

const occIds = occ.map((o) => o.id);
const uniqueOcc = new Set(occIds);
if (uniqueOcc.size !== occIds.length) errors.push("occurrences: duplicate ids");
const Aby = validate(A, "A");
const Bby = validate(B, "B");
for (const label of ["A", "B"]) {
  const map = label === "A" ? Aby : Bby;
  if (map.size !== uniqueOcc.size) errors.push(`${label}: expected ${uniqueOcc.size} rows, got ${map.size}`);
  for (const id of uniqueOcc) if (!map.has(id)) errors.push(`${label}: missing id ${id}`);
  for (const id of map.keys()) if (!uniqueOcc.has(id)) errors.push(`${label}: unknown id ${id}`);
}

if (errors.length) {
  console.error(JSON.stringify({ errors: errors.slice(0, 40), totalErrors: errors.length }, null, 2));
  process.exit(1);
}

const catAgreement = (key) => {
  const labels = ["focal", "relation", "operator", "trigger", "time", "state", "outcome", "candidate", "unobserved"].concat(key === "primary_role" ? [] : ["field", "yes", "no"]);
  const a = [], b = [];
  for (const id of occIds) {
    a.push(key === "condition_linked" ? Aby.get(id).condition_linked : Aby.get(id)[key]);
    if (key === "primary_role") b.push(Bby.get(id).primary_role);
    else if (key === "condition_linked") b.push(Bby.get(id).condition_linked);
  }
  const n = a.length;
  let agree = 0;
  const confusion = {};
  for (let i = 0; i < n; i++) {
    if (a[i] === b[i]) agree += 1;
    const k = `${a[i]}|||${b[i]}`;
    confusion[k] = (confusion[k] || 0) + 1;
  }
  const p_o = agree / n;
  const classes = [...new Set([...a, ...b])];
  let p_e = 0;
  const classCounts = {};
  for (const c of classes) {
    const ca = a.filter((x) => x === c).length;
    const cb = b.filter((x) => x === c).length;
    p_e += (ca / n) * (cb / n);
    classCounts[c] = { A: ca, B: cb };
  }
  // If both raters use a single constant category with the same value, kappa is 0/0: report it as not estimable, never as 1.
  const estimable = p_e < 1 - 1e-12;
  const kappa = estimable ? (p_o - p_e) / (1 - p_e) : null;
  return {
    n, agree, p_o: estimable ? +p_o.toFixed(6) : null, p_e: +p_e.toFixed(6),
    kappa: estimable ? +kappa.toFixed(6) : null,
    ...(estimable ? {} : { note: "not estimable: expected agreement is 1 (0/0)" }),
    classCounts, confusion,
  };
};

const primary = catAgreement("primary_role");
const cond = catAgreement("condition_linked");

// secondary roles: exact-set agreement and one-vs-rest kappa per role
let secExact = 0;
const secByRole = {};
for (const role of ALL_ROLES) {
  const a = [], b = [];
  for (const id of occIds) {
    const sa = new Set(Aby.get(id).secondary_roles), sb = new Set(Bby.get(id).secondary_roles);
    if (role === "focal") {
      // no exact match computed here; handled after loop
    }
    a.push(sa.has(role) ? 1 : 0); b.push(sb.has(role) ? 1 : 0);
  }
  let agree = 0, a1 = 0, b1 = 0;
  for (let i = 0; i < a.length; i++) { if (a[i] === b[i]) agree += 1; a1 += a[i]; b1 += b[i]; }
  const n = a.length;
  const p_o = agree / n;
  const p_e = (a1 / n) * (b1 / n) + ((n - a1) / n) * ((n - b1) / n);
  // One-vs-rest kappa is undefined when both raters never use the role (0 positives): report null, not 1.
  const estimable = p_e < 1 - 1e-12;
  const kappa = estimable ? (p_o - p_e) / (1 - p_e) : null;
  secByRole[role] = {
    A_positive: a1, B_positive: b1, agree,
    p_o: estimable ? +p_o.toFixed(6) : null,
    kappa: estimable ? +kappa.toFixed(6) : null,
    ...(estimable ? {} : { note: "not estimable: no positive cases (0/0)" }),
  };
}
for (const id of occIds) {
  const sa = [...new Set(Aby.get(id).secondary_roles)].sort().join(",");
  const sb = [...new Set(Bby.get(id).secondary_roles)].sort().join(",");
  if (sa === sb) secExact += 1;
}

const disagreements = [];
for (const id of occIds) {
  const a = Aby.get(id), b = Bby.get(id);
  const diff = [];
  if (a.primary_role !== b.primary_role) diff.push("primary_role");
  if (a.condition_linked !== b.condition_linked) diff.push("condition_linked");
  if ([...a.secondary_roles].sort().join(",") !== [...b.secondary_roles].sort().join(",")) diff.push("secondary_roles");
  if (diff.length) {
    const o = occ.find((x) => x.id === id);
    disagreements.push({
      id, diff, term: o.term, file: o.file, line: o.line,
      A: { primary_role: a.primary_role, secondary_roles: a.secondary_roles, condition_linked: a.condition_linked, note: a.note },
      B: { primary_role: b.primary_role, secondary_roles: b.secondary_roles, condition_linked: b.condition_linked, note: b.note },
    });
  }
}

const GATE_KAPPA = 0.80;
const GATE_PO = 0.85;
const gate = primary.kappa !== null && primary.p_o !== null && primary.kappa >= GATE_KAPPA && primary.p_o >= GATE_PO;
const result = {
  generatedAt: new Date().toISOString(),
  n: occIds.length,
  gate: { kappa_min: GATE_KAPPA, observed_agreement_min: GATE_PO, passed: gate },
  primary_role: primary,
  condition_linked: cond,
  secondary_roles: { exact_set_agreement: +(secExact / occIds.length).toFixed(6), per_role: secByRole },
  disagreements,
};
const text = JSON.stringify(result, null, 2) + "\n";
if (outPath) fs.writeFileSync(outPath, text, "utf8");
console.log(text);
