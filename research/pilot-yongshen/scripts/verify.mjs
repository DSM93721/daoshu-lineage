#!/usr/bin/env node
// Recompute the reported English aggregate metrics and the primary comparison from per-question evidence.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ev = JSON.parse(fs.readFileSync(path.join(ROOT, "results", "evaluation.json"), "utf8"));
const per = JSON.parse(fs.readFileSync(path.join(ROOT, "results", "per-question.json"), "utf8"));
const arms = ["B1", "B2", "B3", "B4"];
const metricKeys = ["support_recall@5", "all_support@5", "support_recall@10", "all_support@10", "support_mrr"];
const checks = [];
for (const arm of arms) {
  for (const key of metricKeys) {
    const mean = per[arm].reduce((s, r) => s + r[key], 0) / per[arm].length;
    checks.push({ check: `${arm}.${key}`, expected: ev.summary[arm][key], actual: mean, ok: Math.abs(mean - ev.summary[arm][key]) < 1e-12 });
  }
}
const baseline = ev.baseline_name;
const diffs = per.B4.map((r, i) => r["support_recall@5"] - per[baseline][i]["support_recall@5"]);
const meanDelta = diffs.reduce((s, x) => s + x, 0) / diffs.length;
checks.push({ check: "primary mean delta", expected: ev.comparison_B4_minus_baseline["support_recall@5"].mean_delta, actual: meanDelta, ok: Math.abs(meanDelta - ev.comparison_B4_minus_baseline["support_recall@5"].mean_delta) < 1e-12 });
const w = diffs.filter((x) => x > 1e-12).length, l = diffs.filter((x) => x < -1e-12).length, t = diffs.filter((x) => Math.abs(x) <= 1e-12).length;
checks.push({ check: "paired wins/losses/ties", expected: ev.comparison_B4_minus_baseline.paired_wins_ties_losses, actual: { win: w, loss: l, tie: t }, ok: w === 232 && l === 305 && t === 1564 });
checks.push({ check: "preregistered criterion false", expected: false, actual: ev.criterion.passed, ok: ev.criterion.passed === false });
checks.push({ check: "test n=2101", expected: 2101, actual: per.B4.length, ok: per.B4.length === 2101 });
const failed = checks.filter((c) => !c.ok);
for (const c of failed) console.error("FAIL", JSON.stringify(c));
console.log(JSON.stringify({ ok: failed.length === 0, checks: checks.length, failed: failed.length }));
if (failed.length) process.exit(1);
