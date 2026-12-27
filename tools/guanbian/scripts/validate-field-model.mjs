#!/usr/bin/env node
// Semantic validator for GuanBian time-indexed field models.
// Structural schema validation + referential integrity + source-line binding + a small set of H-CF constraints.
// Usage: node tools/guanbian/scripts/validate-field-model.mjs <field-model.json>
// Node 20+, no external deps.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../../..");
const input = process.argv[2];
if (!input) {
  console.error("usage: node tools/guanbian/scripts/validate-field-model.mjs <field-model.json>");
  process.exit(2);
}

const errors = [];
let model;
try {
  model = JSON.parse(fs.readFileSync(input, "utf8"));
} catch (e) {
  console.error("read/parse failed:", e.message);
  process.exit(1);
}

const norm = (s) => s.replace(/[\s\p{P}\p{S}]/gu, "");
const isNonEmptyString = (v) => typeof v === "string" && v.trim().length > 0;
const requireString = (obj, key, at) => {
  if (!isNonEmptyString(obj?.[key])) errors.push(`${at}: missing non-empty string "${key}"`);
};
const requireArray = (obj, key, at) => {
  if (!Array.isArray(obj?.[key])) { errors.push(`${at}: "${key}" must be an array`); return false; }
  return true;
};
const parseSource = (s) => {
  if (typeof s !== "string") return null;
  const m = /^(.+?):(\d+)(?:-(\d+))?$/.exec(s);
  if (!m) return null;
  const start = Number(m[2]);
  const end = m[3] ? Number(m[3]) : start;
  return { file: m[1], start, end };
};
const fileLines = new Map();
const readLines = (rel) => {
  if (fileLines.has(rel)) return fileLines.get(rel);
  const abs = path.resolve(repoRoot, rel);
  const relCheck = path.relative(repoRoot, abs);
  if (relCheck.startsWith("..") || path.isAbsolute(relCheck)) { fileLines.set(rel, null); return null; }
  if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) { fileLines.set(rel, null); return null; }
  const lines = fs.readFileSync(abs, "utf8").split(/\r?\n/);
  fileLines.set(rel, lines);
  return lines;
};

const TOP = ["id", "question", "time_index", "states", "fields", "transitions", "triggers", "observations", "evidence"];
for (const k of TOP) if (model[k] === undefined) errors.push(`top: missing "${k}"`);
for (const k of ["id", "question", "time_index"]) if (model[k] !== undefined && !isNonEmptyString(model[k])) errors.push(`top: "${k}" must be non-empty string`);
for (const k of ["states", "fields", "transitions", "triggers", "observations", "evidence"]) requireArray(model, k, "top");

const arr = (k) => (Array.isArray(model[k]) ? model[k] : []);
const states = arr("states"), fields = arr("fields"), transitions = arr("transitions"), triggers = arr("triggers"), observations = arr("observations"), evidence = arr("evidence");

// Minimum semantic shape: a field model must actually contain state, dynamics and an observation.
if (states.length === 0) errors.push("semantic: states must be non-empty");
if (fields.length === 0) errors.push("semantic: fields must be non-empty");
if (transitions.length + triggers.length === 0) errors.push("semantic: model needs at least one transition or trigger (a static snapshot is not a change model)");
if (observations.length === 0) errors.push("semantic: observations must be non-empty");
if (evidence.length === 0) errors.push("semantic: evidence must be non-empty");
if (!Array.isArray(model.alternatives) || model.alternatives.length === 0) errors.push("semantic: alternatives must contain at least one alternative reading");
if (!Array.isArray(model.falsifiers) || model.falsifiers.length === 0) errors.push("semantic: falsifiers must contain at least one falsifier");

// Evidence validation: file exists, line range valid, quote segments found.
const normEvidence = [];
for (const [i, e] of evidence.entries()) {
  const at = `evidence[${i}]`;
  if (!e || typeof e !== "object") { errors.push(`${at}: not an object`); continue; }
  requireString(e, "file", at);
  requireString(e, "quote", at);
  if (!Number.isInteger(e.line_start) || e.line_start < 1) { errors.push(`${at}: bad line_start`); continue; }
  const line_end = Number.isInteger(e.line_end) ? e.line_end : e.line_start;
  if (line_end < e.line_start) { errors.push(`${at}: line_end < line_start`); continue; }
  const lines = readLines(e.file);
  if (!lines) { errors.push(`${at}: file not found: ${e.file}`); continue; }
  if (line_end > lines.length) { errors.push(`${at}: line range out of bounds (${e.line_start}-${line_end}/${lines.length})`); continue; }
  const hay = norm(lines.slice(e.line_start - 1, line_end).join(""));
  let ok = true;
  for (const seg of String(e.quote ?? "").split(/……|\.\.\.|…/).map((x) => norm(x.trim())).filter(Boolean)) {
    if (!hay.includes(seg)) { errors.push(`${at}: quote segment not found in source lines: ${seg.slice(0, 50)}`); ok = false; break; }
  }
  if (ok) normEvidence.push({ file: e.file, start: e.line_start, end: line_end });
}

const covered = (src) =>
  normEvidence.some((e) => e.file === src.file && e.start <= src.start && src.end <= e.end);

const nodeSources = [];
const checkSourceField = (obj, at) => {
  const src = parseSource(obj.source);
  if (!src) { errors.push(`${at}: source must look like "file:line" or "file:line-end"`); return; }
  const lines = readLines(src.file);
  if (!lines) { errors.push(`${at}: source file not found: ${src.file}`); return; }
  if (src.start < 1 || src.end > lines.length || src.end < src.start) { errors.push(`${at}: source line range out of bounds (${src.file}:${src.start}-${src.end})`); return; }
  if (!covered(src)) { errors.push(`${at}: source ${obj.source} is not covered by any evidence quote`); return; }
  nodeSources.push(src);
};

// Required keys + source binding per node type.
for (const [i, s] of states.entries()) {
  const at = `states[${i}]`; if (!s || typeof s !== "object") { errors.push(`${at}: not an object`); continue; }
  for (const k of ["id", "label", "source"]) requireString(s, k, at);
  checkSourceField(s, at);
}
for (const [i, f] of fields.entries()) {
  const at = `fields[${i}]`; if (!f || typeof f !== "object") { errors.push(`${at}: not an object`); continue; }
  for (const k of ["id", "scope", "condition", "source"]) requireString(f, k, at);
  checkSourceField(f, at);
}
for (const [i, t] of transitions.entries()) {
  const at = `transitions[${i}]`; if (!t || typeof t !== "object") { errors.push(`${at}: not an object`); continue; }
  for (const k of ["id", "from", "to", "operator", "source"]) requireString(t, k, at);
  checkSourceField(t, at);
}
for (const [i, t] of triggers.entries()) {
  const at = `triggers[${i}]`; if (!t || typeof t !== "object") { errors.push(`${at}: not an object`); continue; }
  for (const k of ["id", "state", "condition", "source"]) requireString(t, k, at);
  checkSourceField(t, at);
}
for (const [i, o] of observations.entries()) {
  const at = `observations[${i}]`; if (!o || typeof o !== "object") { errors.push(`${at}: not an object`); continue; }
  for (const k of ["id", "label", "time", "source"]) requireString(o, k, at);
  checkSourceField(o, at);
}

// Global id uniqueness (refs must be unambiguous).
const ids = new Map();
for (const [kind, rows] of [["state", states], ["field", fields], ["transition", transitions], ["trigger", triggers], ["observation", observations]]) {
  for (const r of rows) {
    if (!isNonEmptyString(r?.id)) continue;
    if (ids.has(r.id)) errors.push(`id: duplicate id "${r.id}" (${ids.get(r.id)} and ${kind})`);
    else ids.set(r.id, kind);
  }
}

// Referential integrity.
const stateIds = new Set(states.map((s) => s?.id).filter(isNonEmptyString));
const fieldIds = new Set(fields.map((f) => f?.id).filter(isNonEmptyString));
const targetIds = new Set([...stateIds, ...fieldIds]);
for (const [i, t] of transitions.entries()) {
  if (!stateIds.has(t.from)) errors.push(`transitions[${i}]: unknown from state "${t.from}"`);
  if (!stateIds.has(t.to)) errors.push(`transitions[${i}]: unknown to state "${t.to}"`);
}
for (const [i, t] of triggers.entries()) {
  if (!targetIds.has(t.state)) errors.push(`triggers[${i}]: unknown state/field "${t.state}"`);
}

// H-CF constraint from zengshan-07-dongbian.md:33: changed-line six-relative labels stay per the original hexagram.
// Flag affirmative "six-relative recomputation from the changed hexagram" statements; allow explicit negations.
const NEG = /(不|非|未|勿|毋|莫|无|無)/;
const FORBIDDEN = [
  /(?:六亲|六親)[^。；]{0,14}(?:重算|重排|重推|重新計算|重新计算)/g,
  /(?:重算|重排|重推)[^。；]{0,14}(?:六亲|六親)/g,
  /(?:随|隨|按|依)[^。；]{0,8}(?:新卦|之卦)[^。；]{0,10}(?:六亲|六親)/g,
  /(?:六亲|六親)[^。；]{0,14}(?:随|隨|按|依)[^。；]{0,8}(?:新卦|之卦)/g,
];
const textNodes = [
  ...states.map((s, i) => [`states[${i}]`, `${s?.label ?? ""} ${s?.description ?? ""}`]),
  ...fields.map((f, i) => [`fields[${i}]`, `${f?.scope ?? ""} ${f?.condition ?? ""}`]),
  ...transitions.map((t, i) => [`transitions[${i}]`, t?.operator ?? ""]),
  ...triggers.map((t, i) => [`triggers[${i}]`, t?.condition ?? ""]),
  ...observations.map((o, i) => [`observations[${i}]`, o?.label ?? ""]),
];
for (const [at, text] of textNodes) {
  for (const re of FORBIDDEN) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(text))) {
      // Negation must be inside the matched phrase or in the same clause immediately before it.
      // A negation in a previous clause ("世爻不用，六亲重算") must not excuse an affirmative claim.
      const prefixWindow = text.slice(Math.max(0, m.index - 14), m.index);
      const clausePrefix = prefixWindow.split(/[，。；、！？：,.;:!?]/).pop().trim();
      if (!NEG.test(m[0]) && !NEG.test(clausePrefix)) errors.push(`${at}: forbidden claim of six-relative recomputation (violates zengshan-07:33): "${m[0]}"`);
    }
  }
}

const result = {
  model: input,
  ok: errors.length === 0,
  errors,
  stats: {
    states: states.length,
    fields: fields.length,
    transitions: transitions.length,
    triggers: triggers.length,
    observations: observations.length,
    evidence: evidence.length,
    sourceBindings: nodeSources.length,
  },
};
console.log(JSON.stringify(result, null, 2));
if (errors.length) {
  for (const e of errors.slice(0, 30)) console.error("ERROR", e);
  process.exit(1);
}
