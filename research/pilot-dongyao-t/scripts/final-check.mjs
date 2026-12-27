#!/usr/bin/env node
// Final-state Q3/Q4 diagnostics for the preregistered selective-propagation pilot.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const datasetPath = process.argv[2] || path.join(here, "../data/MQuAKE-CF-3k-v2.json");
const cases = JSON.parse(fs.readFileSync(datasetPath, "utf8"))
  .filter((x) => x.case_id !== 424)
  .sort((a, b) => a.case_id - b.case_id);
const G0 = new Map();
for (const x of cases) for (const [s, r, o] of x.orig.triples) G0.set(`${s}|${r}`, o);
const batches = cases.map((x) => x.orig.new_triples.map(([s, r, o]) => [`${s}|${r}`, o]));
function buildPathWorkload(graph) {
  const out = new Map();
  for (const key of graph.keys()) {
    const cut = key.indexOf("|"), s = key.slice(0, cut), r = key.slice(cut + 1);
    if (!out.has(s)) out.set(s, []);
    out.get(s).push(r);
  }
  const qs = [];
  for (const [s, r1s] of out) for (const r1 of r1s) {
    const o1 = graph.get(`${s}|${r1}`);
    for (const r2 of out.get(o1) || []) {
      const o2 = graph.get(`${o1}|${r2}`);
      qs.push({ start: s, rs: [r1, r2] });
      for (const r3 of out.get(o2) || []) {
        const o3 = graph.get(`${o2}|${r3}`);
        qs.push({ start: s, rs: [r1, r2, r3] });
        for (const r4 of out.get(o3) || []) qs.push({ start: s, rs: [r1, r2, r3, r4] });
      }
    }
  }
  return qs;
}
function follow(G, start, rs) {
  let cur = start;
  for (const r of rs) {
    const v = G.get(`${cur}|${r}`);
    if (v === undefined) return undefined;
    cur = v;
  }
  return cur;
}
const qs = buildPathWorkload(G0);
const G = new Map(G0);
const initial = qs.map((q) => follow(G, q.start, q.rs));
const local = [...initial];
const first = new Map();
qs.forEach((q, i) => {
  const k = `${q.start}|${q.rs[0]}`;
  if (!first.has(k)) first.set(k, new Set());
  first.get(k).add(i);
});
for (const batch of batches) {
  const changed = [];
  for (const [k, v] of batch) if (G.get(k) !== v) { G.set(k, v); changed.push(k); }
  const aff = new Set();
  for (const k of changed) for (const i of first.get(k) || []) aff.add(i);
  for (const i of aff) local[i] = follow(G, qs[i].start, qs[i].rs);
}
const global = qs.map((q) => follow(G, q.start, q.rs));
let staleErr = 0, localErr = 0, globalEmpty = 0, staleErrDefined = 0, localErrDefined = 0;
for (let i = 0; i < qs.length; i++) {
  if (initial[i] !== global[i]) staleErr++;
  if (local[i] !== global[i]) localErr++;
  if (global[i] === undefined) globalEmpty++;
  else {
    if (initial[i] !== global[i]) staleErrDefined++;
    if (local[i] !== global[i]) localErrDefined++;
  }
}
const out = {
  n_queries: qs.length,
  final_global_empty: globalEmpty,
  final_global_nonempty: qs.length - globalEmpty,
  stale_final_errors: staleErr,
  local_only_final_errors: localErr,
  stale_final_error_rate: staleErr / qs.length,
  local_only_final_error_rate: localErr / qs.length,
  stale_final_errors_on_defined: staleErrDefined,
  local_only_final_errors_on_defined: localErrDefined,
  stale_final_error_rate_on_defined: staleErrDefined / (qs.length - globalEmpty),
  local_only_final_error_rate_on_defined: localErrDefined / (qs.length - globalEmpty),
};
console.log(JSON.stringify(out, null, 2));
fs.writeFileSync(path.join(here, "../results/final-baselines.json"), JSON.stringify(out, null, 2) + "\n");
