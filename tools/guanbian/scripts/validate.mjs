#!/usr/bin/env node
// Validate GuanBian term annotations. Node 20+, no external dependencies.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../../..");
const input = process.argv[2];
if (!input) {
  console.error("usage: node tools/guanbian/scripts/validate.mjs <annotations.jsonl>");
  process.exit(2);
}
const ROLES = new Set(["focal","field","operator","trigger","outcome","state","relation","time","candidate","unobserved"]);
const CONF = new Set(["hypothesis-lens","text-supported","contested"]);
const STATUS = new Set(["proposed","under-review","retired"]);
const REQUIRED = ["id","term","source","quote","roles","static_reading","change_field_reading","confidence","status"];
const norm = (s) => s.replace(/[\s\p{P}\p{S}]/gu, "");

let rows;
try {
  rows = fs.readFileSync(input, "utf8").trim().split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l));
} catch (e) {
  console.error("read/parse failed:", e.message);
  process.exit(1);
}
const errors = [];
const seen = new Set();
for (const [i, a] of rows.entries()) {
  const at = `line ${i + 1} (${a.id ?? "no-id"})`;
  for (const k of REQUIRED) if (a[k] === undefined || a[k] === "") errors.push(`${at}: missing ${k}`);
  if (seen.has(a.id)) errors.push(`${at}: duplicate id`);
  seen.add(a.id);
  if (!Array.isArray(a.roles) || !a.roles.length) errors.push(`${at}: roles must be non-empty array`);
  else for (const r of a.roles) if (!ROLES.has(r)) errors.push(`${at}: bad role ${r}`);
  if (!CONF.has(a.confidence)) errors.push(`${at}: bad confidence ${a.confidence}`);
  if (!STATUS.has(a.status)) errors.push(`${at}: bad status ${a.status}`);
  const src = a.source;
  if (!src || typeof src !== "object" || !src.file || !Number.isInteger(src.line_start) || src.line_start < 1) {
    errors.push(`${at}: bad source`);
    continue;
  }
  const candidates = [
    path.resolve(repoRoot, src.file),
    path.resolve(path.dirname(path.resolve(input)), src.file),
  ];
  const real = candidates.find((p) => fs.existsSync(p));
  if (!real) {
    errors.push(`${at}: source file not found: ${src.file}`);
    continue;
  }
  const lines = fs.readFileSync(real, "utf8").split(/\r?\n/);
  const end = Number.isInteger(src.line_end) ? src.line_end : src.line_start;
  if (end < src.line_start || end > lines.length) {
    errors.push(`${at}: line range out of bounds (${src.line_start}-${end}/${lines.length})`);
    continue;
  }
  const hay = norm(lines.slice(src.line_start - 1, end).join(""));
  if (typeof a.quote !== "string" || !a.quote.trim()) {
    errors.push(`${at}: empty quote`);
    continue;
  }
  for (const seg of a.quote.split(/……|\.\.\.|…/).map((x) => norm(x.trim())).filter(Boolean)) {
    if (!hay.includes(seg)) {
      errors.push(`${at}: quote segment not found in source lines: ${seg.slice(0, 60)}`);
      break;
    }
  }
}
console.log(JSON.stringify({ data: input, rows: rows.length, errors: errors.length }, null, 2));
if (errors.length) {
  for (const e of errors.slice(0, 30)) console.error("ERROR", e);
  process.exit(1);
}
