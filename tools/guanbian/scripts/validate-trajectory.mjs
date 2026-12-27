#!/usr/bin/env node
// Semantic validator for GuanBian second-order trajectories (v1).
// Structural contract + anti-regression checks: at least 2 time nodes, non-empty second-order
// distinct from first-order, line-numbered evidence per node, counterfactuals/alternatives/falsifiers.
// Usage: node tools/guanbian/scripts/validate-trajectory.mjs <trajectory.json>
// Node 20+, no external deps.
import fs from "node:fs";

const input = process.argv[2];
if (!input) {
  console.error("usage: node tools/guanbian/scripts/validate-trajectory.mjs <trajectory.json>");
  process.exit(2);
}
let doc;
try {
  doc = JSON.parse(fs.readFileSync(input, "utf8"));
} catch (e) {
  console.error("read/parse failed:", e.message);
  process.exit(1);
}

const errors = [];
const warnings = [];
const isStr = (v) => typeof v === "string" && v.trim().length > 0;
const reqStr = (obj, key, at) => { if (!isStr(obj?.[key])) errors.push(`${at}: missing non-empty string "${key}"`); };
const reqArr = (obj, key, at, min = 1) => {
  if (!Array.isArray(obj?.[key])) { errors.push(`${at}: "${key}" must be an array`); return false; }
  if (obj[key].length < min) errors.push(`${at}: "${key}" needs at least ${min} item(s)`);
  if (obj[key].some((x) => !isStr(x))) errors.push(`${at}: "${key}" must contain only non-empty strings`);
  return true;
};

const TOP_KEYS = new Set(["case", "time_index", "trajectory", "counterfactuals", "alternatives", "falsifiers", "next_checks", "conditional_branches", "scope"]);
for (const k of Object.keys(doc)) if (!TOP_KEYS.has(k)) errors.push(`top: unknown key "${k}"`);
for (const k of ["case", "time_index"]) reqStr(doc, k, "top");
for (const k of ["counterfactuals", "alternatives", "falsifiers"]) reqArr(doc, k, "top", 1);
if (doc.conditional_branches !== undefined) reqArr(doc, "conditional_branches", "top", 1);
if (doc.scope !== undefined && !isStr(doc.scope)) errors.push('top: "scope" must be a non-empty string');
if (!Array.isArray(doc.trajectory)) errors.push(`top: "trajectory" must be an array`);
else if (doc.trajectory.length < 2) errors.push(`top: "trajectory" needs at least 2 nodes`);

if (Array.isArray(doc.trajectory)) {
  const lineRef = /(?:L\s*\d+|line\s*\d+|:\s*\d+)/i;
  const cues = /二阶|L2|转向|反转|翻转|失效|衰减|再激活|再观察|再观测|撤|断源|换候选|换位|归零|加速|递减|落地|变之变/;
  const tValues = new Set();
  doc.trajectory.forEach((node, i) => {
    const at = `trajectory[${i}]`;
    if (!node || typeof node !== "object") { errors.push(`${at}: not an object`); return; }
    const NODE_KEYS = new Set(["t", "state", "first_order", "second_order", "trigger", "evidence"]);
    for (const k of Object.keys(node)) if (!NODE_KEYS.has(k)) errors.push(`${at}: unknown key "${k}"`);
    for (const k of ["t", "state", "first_order", "second_order", "trigger"]) reqStr(node, k, at);
    const evOk = reqArr(node, "evidence", at, 1);
    if (evOk && !node.evidence.some((e) => lineRef.test(e))) errors.push(`${at}: evidence needs at least one line reference (e.g. L27 or :27)`);
    if (isStr(node.t)) tValues.add(node.t.trim());
    if (isStr(node.first_order) && isStr(node.second_order)) {
      const a = node.first_order.replace(/[\s\p{P}\p{S}]/gu, "");
      const b = node.second_order.replace(/[\s\p{P}\p{S}]/gu, "");
      if (a === b) errors.push(`${at}: second_order is identical to first_order (a static restatement is not a second-order change)`);
      if (a.length > 0 && b.length > 0 && b.includes(a)) errors.push(`${at}: second_order merely contains first_order; add the change-of-change / re-activation / reversal`);
      if (!cues.test(node.second_order)) warnings.push(`${at}: second_order has no second-order cue word (check manually)`);
    }
  });
  if (tValues.size < 2) errors.push("trajectory: needs at least two distinct time points");
}

if (errors.length) {
  console.log(JSON.stringify({ trajectory: input, ok: false, errors, warnings }, null, 2));
  for (const e of errors.slice(0, 30)) console.error("ERROR", e);
  process.exit(1);
}
console.log(JSON.stringify({ trajectory: input, ok: true, errors: [], warnings, nodes: doc.trajectory.length }, null, 2));
