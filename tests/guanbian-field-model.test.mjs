import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const validator = path.join(root, "tools/guanbian/scripts/validate-field-model.mjs");
const modelPath = path.join(root, "research/change-field/replays/zengshan-10-14-caiqiu.field-model.json");
const base = JSON.parse(fs.readFileSync(modelPath, "utf8"));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "guanbian-field-"));

const run = (model, name) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, JSON.stringify(model), "utf8");
  return spawnSync(process.execPath, [validator, p], { cwd: root, encoding: "utf8" });
};
const clone = () => JSON.parse(JSON.stringify(base));

test("field model: valid replay passes with 19 source bindings", () => {
  const r = run(base, "valid.json");
  assert.equal(r.status, 0, r.stderr);
  const out = JSON.parse(r.stdout);
  assert.equal(out.ok, true);
  assert.equal(out.stats.states, 7);
  assert.equal(out.stats.sourceBindings, 19);
});

test("field model: rejects dangling transition reference", () => {
  const m = clone();
  m.transitions[0].from = "s_missing";
  const r = run(m, "bad-transition-ref.json");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /unknown from state "s_missing"/);
});

test("field model: rejects unknown trigger target", () => {
  const m = clone();
  m.triggers[0].state = "s_missing";
  const r = run(m, "bad-trigger-ref.json");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /unknown state\/field "s_missing"/);
});

test("field model: rejects source line out of range", () => {
  const m = clone();
  m.states[0].source = "research/sources/texts/zengshan-10-wangshuai.md:9999";
  const r = run(m, "bad-source-range.json");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /source line range out of bounds/);
});

test("field model: rejects quote not found in source lines", () => {
  const m = clone();
  m.evidence[0].quote = "這是一段原文中不存在的引文";
  const r = run(m, "bad-quote.json");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /quote segment not found/);
});

test("field model: rejects model whose node source line has no evidence coverage", () => {
  const m = clone();
  m.evidence.splice(1, 1); // drops the zengshan-10:7 quote used by state s_shi_wuwei
  const r = run(m, "uncovered-source.json");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /not covered by any evidence quote/);
});

test("field model: rejects affirmative six-relative recomputation claim", () => {
  for (const [i, phrase] of ["六亲随新卦全部重算", "世爻不用，六亲重算", "非也，六亲重算"].entries()) {
    const m = clone();
    m.transitions[0].operator = phrase;
    const r = run(m, `six-relatives-recompute-${i}.json`);
    assert.equal(r.status, 1, phrase);
    assert.match(r.stderr, /forbidden claim of six-relative recomputation/);
  }
});

test("field model: allows explicit negations of six-relative recomputation", () => {
  for (const [i, phrase] of ["不是六亲重算，六亲仍照正卦而推", "不能把六亲重算", "六亲不重算", "六亲不随新卦重算"].entries()) {
    const m = clone();
    m.transitions[0].operator = phrase;
    const r = run(m, `six-relatives-negated-${i}.json`);
    assert.equal(r.status, 0, `${phrase}: ${r.stderr}`);
  }
});

test("field model: rejects empty alternatives array", () => {
  const m = clone();
  m.alternatives = [];
  const r = run(m, "no-alternatives.json");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /alternatives must contain at least one alternative/);
});

test("field model: rejects static snapshot with no transition or trigger", () => {
  const m = clone();
  m.transitions = [];
  m.triggers = [];
  const r = run(m, "static-snapshot.json");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /at least one transition or trigger/);
});
