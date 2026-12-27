#!/usr/bin/env node
// Recompute Chinese reported aggregates, zero-anchor audit, and the primary null comparison.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ev = JSON.parse(fs.readFileSync(path.join(ROOT, "results", "chinese-evaluation.json"), "utf8"));
const per = JSON.parse(fs.readFileSync(path.join(ROOT, "results", "chinese-per-question.json"), "utf8"));
const anchors = JSON.parse(fs.readFileSync(path.join(ROOT, "results", "chinese-anchor-audit.json"), "utf8"));
const titles = JSON.parse(fs.readFileSync(path.join(ROOT, "results", "chinese-title-audit.json"), "utf8"));
const arms = ["B1", "B2", "B3", "B4", "B5"];
const metricKeys = ["support_recall@5", "support_recall@10", "ndcg@5", "ndcg@10", "relative_recall@5"];
const checks = [];
for (const arm of arms) {
  for (const key of metricKeys) {
    const mean = per[arm].reduce((s, r) => s + r[key], 0) / per[arm].length;
    checks.push({ check: `${arm}.${key}`, expected: ev.summary[arm][key], actual: mean, ok: Math.abs(mean - ev.summary[arm][key]) < 1e-12 });
  }
}
checks.push({ check: "test n=2408", expected: 2408, actual: per.B5.length, ok: per.B5.length === 2408 });
checks.push({ check: "B5 equals B2 on every test query", expected: true, actual: per.B5.every((r, i) => Math.abs(r["support_recall@5"] - per.B2[i]["support_recall@5"]) < 1e-15), ok: per.B5.every((r, i) => Math.abs(r["support_recall@5"] - per.B2[i]["support_recall@5"]) < 1e-15) });
checks.push({ check: "primary delta is zero", expected: 0, actual: ev.comparison_B5_minus_B2["support_recall@5"].mean_delta, ok: ev.comparison_B5_minus_B2["support_recall@5"].mean_delta === 0 });
checks.push({ check: "all 2408 pairs tied", expected: 2408, actual: ev.comparison_B5_minus_B2.paired_wins_ties_losses.tie, ok: ev.comparison_B5_minus_B2.paired_wins_ties_losses.tie === 2408 });
checks.push({ check: "preregistered criterion false", expected: false, actual: ev.criterion.passed, ok: ev.criterion.passed === false });
checks.push({ check: "no anchor fired in calibration or test", expected: 0, actual: anchors.total.anchors, ok: anchors.total.anchors === 0 && anchors.total.with_anchors === 0 });
checks.push({ check: "all corpus titles empty", expected: 118605, actual: titles.empty_title_rows, ok: titles.corpus_rows === 118605 && titles.nonempty_title_rows === 0 });
const failed = checks.filter((c) => !c.ok);
for (const c of failed) console.error("FAIL", JSON.stringify(c));
console.log(JSON.stringify({ ok: failed.length === 0, checks: checks.length, failed: failed.length }));
if (failed.length) process.exit(1);
