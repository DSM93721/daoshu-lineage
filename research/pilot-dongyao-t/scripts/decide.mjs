#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const ev = JSON.parse(fs.readFileSync(path.join(here, "../results/evaluation.json"), "utf8"));
const fb = JSON.parse(fs.readFileSync(path.join(here, "../results/final-baselines.json"), "utf8"));
const p = ev.primary;
const q1 = p.selective.mismatch_vs_global_total === 0;
const q2 =
  p.selective.recomputes <= 0.05 * p.global.recomputes &&
  p.selective.lookups <= 0.05 * p.global.lookups;
const q3 = fb.stale_final_errors > 0 && fb.local_only_final_errors > 0;
const q4 = p.diagnostics.no_negative_dependency_mismatch_total > 0;
const decision = {
  q1_correctness: q1,
  q2_cost: q2,
  q3_baselines_need_update: q3,
  q4_negative_dependency_diagnostic: q4,
  h8_supported: q1 && q2 && q3,
  thresholds: { recompute_ratio_max: 0.05, lookup_ratio_max: 0.05 },
  observed: {
    mismatch_total: p.selective.mismatch_vs_global_total,
    recompute_ratio: p.ratios.recomputes,
    lookup_ratio: p.ratios.lookups,
    stale_final_error_rate: fb.stale_final_error_rate,
    local_only_final_error_rate: fb.local_only_final_error_rate,
    no_negative_dependency_mismatch_total: p.diagnostics.no_negative_dependency_mismatch_total,
  },
};
fs.writeFileSync(path.join(here, "../results/decision.json"), JSON.stringify(decision, null, 2) + "\n");
console.log(JSON.stringify(decision, null, 2));
