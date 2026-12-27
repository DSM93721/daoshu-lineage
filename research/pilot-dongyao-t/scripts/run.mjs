#!/usr/bin/env node
// Selective propagation (M4) on the public MQuAKE-CF-3k-v2 knowledge graph.
// Reads the dataset from argv[2]; never reads answer/new_answer to drive the policy.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const datasetPath = process.argv[2] || path.join(here, "../data/MQuAKE-CF-3k-v2.json");
const bytes = fs.readFileSync(datasetPath);
const datasetSha = crypto.createHash("sha256").update(bytes).digest("hex");
const cases = JSON.parse(bytes.toString("utf8"))
  .filter((x) => x.case_id !== 424) // one new_triples conflict: Q65|P6 has two targets
  .sort((a, b) => a.case_id - b.case_id);

const G0 = new Map();
for (const x of cases) for (const [s, r, o] of x.orig.triples) G0.set(`${s}|${r}`, o);

// Every batch is one benchmark case's post-edit graph delta.
const batches = cases.map((x) => ({
  case_id: x.case_id,
  facts: x.orig.new_triples.map(([s, r, o]) => [`${s}|${r}`, o]),
}));

// Confirmatory workload: all resolvable directed paths of length 2-4 in G0.
function buildPathWorkload(graph) {
  const out = new Map();
  for (const key of graph.keys()) {
    const cut = key.indexOf("|");
    const s = key.slice(0, cut), r = key.slice(cut + 1);
    if (!out.has(s)) out.set(s, []);
    out.get(s).push(r);
  }
  const qs = [];
  const push = (start, rs) => {
    qs.push({ id: `p:${start}|${rs.join(",")}`, start, rs, len: rs.length });
  };
  for (const [s, r1s] of out) {
    for (const r1 of r1s) {
      const o1 = graph.get(`${s}|${r1}`);
      for (const r2 of out.get(o1) || []) {
        const o2 = graph.get(`${o1}|${r2}`);
        push(s, [r1, r2]);
        for (const r3 of out.get(o2) || []) {
          const o3 = graph.get(`${o2}|${r3}`);
          push(s, [r1, r2, r3]);
          for (const r4 of out.get(o3) || []) {
            push(s, [r1, r2, r3, r4]);
          }
        }
      }
    }
  }
  return qs;
}

// Development/secondary workload: the benchmark's own multi-hop question paths.
function buildMquakeWorkload() {
  return cases.map((x) => {
    const ts = x.orig.triples;
    return { id: `mq:${x.case_id}`, start: ts[0][0], rs: ts.map((t) => t[1]), len: ts.length };
  });
}

function followOnly(graph, start, rs) {
  let cur = start;
  let lookups = 0;
  for (let j = 0; j < rs.length; j++) {
    const v = graph.get(`${cur}|${rs[j]}`);
    lookups++;
    if (v === undefined) return { ans: undefined, lookups };
    cur = v;
  }
  return { ans: cur, lookups };
}

function followWithKeys(graph, start, rs, trackMissing) {
  let cur = start;
  const keys = [];
  let lookups = 0;
  for (let j = 0; j < rs.length; j++) {
    const k = `${cur}|${rs[j]}`;
    const v = graph.get(k);
    lookups++;
    if (v === undefined) {
      if (trackMissing) keys.push(k);
      return { ans: undefined, keys, lookups };
    }
    keys.push(k);
    cur = v;
  }
  return { ans: cur, keys, lookups };
}

function runWorkload(name, queries) {
  const Q = queries.length;
  const G = new Map(G0);
  const initialAns = queries.map((q) => followOnly(G, q.start, q.rs).ans);

  function makeState(trackMissing) {
    const ans = new Array(Q);
    const deps = new Array(Q);
    const rev = new Map();
    let lookups = 0;
    let recomputes = 0;
    function recompute(i) {
      if (deps[i]) {
        for (const k of deps[i]) {
          const set = rev.get(k);
          if (set) set.delete(i);
        }
      }
      const p = followWithKeys(G, queries[i].start, queries[i].rs, trackMissing);
      ans[i] = p.ans;
      const ds = new Set(p.keys);
      deps[i] = ds;
      for (const k of ds) {
        if (!rev.has(k)) rev.set(k, new Set());
        rev.get(k).add(i);
      }
      lookups += p.lookups;
      recomputes++;
      return p.lookups;
    }
    for (let i = 0; i < Q; i++) recompute(i);
    return { ans, deps, rev, recompute, get lookups() { return lookups; }, get recomputes() { return recomputes; } };
  }

  const S = makeState(true);
  const B4 = makeState(false);
  const stale = [...initialAns];
  const local = [...initialAns];
  const firstIdx = new Map();
  for (let i = 0; i < Q; i++) {
    const k = `${queries[i].start}|${queries[i].rs[0]}`;
    if (!firstIdx.has(k)) firstIdx.set(k, new Set());
    firstIdx.get(k).add(i);
  }

  let globalRecomputes = 0;
  let globalLookups = 0;
  let selMismatch = 0, b4Mismatch = 0, localMismatch = 0, staleMismatch = 0;
  let selMismatchCheckpoints = 0, b4MismatchCheckpoints = 0;
  let revVisits = 0, depRemovals = 0, depAdditions = 0;
  const affectedCounts = [];
  const t0 = performance.now();

  for (const batch of batches) {
    const changed = [];
    for (const [k, v] of batch.facts) {
      if (G.get(k) !== v) {
        G.set(k, v);
        changed.push(k);
      }
    }

    // S: full dependency closure, including missing-key (negative) dependencies.
    const affected = new Set();
    for (const k of changed) {
      const set = S.rev.get(k);
      if (!set) continue;
      revVisits += set.size;
      for (const i of set) affected.add(i);
    }
    affectedCounts.push(affected.size);
    for (const i of affected) {
      const old = S.deps[i] ? S.deps[i].size : 0;
      depRemovals += old;
      S.recompute(i);
      depAdditions += S.deps[i].size;
    }

    // B4: same closure but no missing-key dependencies (diagnostic).
    const affected4 = new Set();
    for (const k of changed) {
      const set = B4.rev.get(k);
      if (!set) continue;
      for (const i of set) affected4.add(i);
    }
    for (const i of affected4) B4.recompute(i);

    // B3: local-only, first-hop dependents only.
    const affectedLocal = new Set();
    for (const k of changed) {
      const set = firstIdx.get(k);
      if (!set) continue;
      for (const i of set) affectedLocal.add(i);
    }
    for (const i of affectedLocal) {
      const p = followOnly(G, queries[i].start, queries[i].rs);
      local[i] = p.ans;
    }

    // B1: full rebuild of every query from the current graph.
    let batchSelMismatch = 0;
    let batchB4Mismatch = 0;
    for (let i = 0; i < Q; i++) {
      const p = followOnly(G, queries[i].start, queries[i].rs);
      globalRecomputes++;
      globalLookups += p.lookups;
      if (S.ans[i] !== p.ans) { selMismatch++; batchSelMismatch++; }
      if (B4.ans[i] !== p.ans) { b4Mismatch++; batchB4Mismatch++; }
      if (local[i] !== p.ans) localMismatch++;
      if (stale[i] !== p.ans) staleMismatch++;
    }
    if (batchSelMismatch) selMismatchCheckpoints++;
    if (batchB4Mismatch) b4MismatchCheckpoints++;
  }

  const elapsedMs = performance.now() - t0;
  const sorted = [...affectedCounts].sort((a, b) => a - b);
  const q = (p) => sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];
  return {
    name,
    n_queries: Q,
    n_batches: batches.length,
    initial_nonempty_answers: initialAns.filter((x) => x !== undefined).length,
    selective: {
      recomputes: S.recomputes,
      lookups: S.lookups,
      rev_visits: revVisits,
      dep_removals: depRemovals,
      dep_additions: depAdditions,
      mismatch_vs_global_total: selMismatch,
      mismatch_checkpoints: selMismatchCheckpoints,
    },
    global: { recomputes: globalRecomputes, lookups: globalLookups },
    ratios: {
      recomputes: S.recomputes / globalRecomputes,
      lookups: S.lookups / globalLookups,
    },
    affected_per_batch: { min: q(0), median: q(0.5), p95: q(0.95), max: q(1) },
    baselines: {
      stale_mismatch_total: staleMismatch,
      local_only_mismatch_total: localMismatch,
    },
    diagnostics: {
      no_negative_dependency_mismatch_total: b4Mismatch,
      no_negative_dependency_mismatch_checkpoints: b4MismatchCheckpoints,
    },
    elapsed_ms: elapsedMs,
    final_answers: S.ans,
  };
}

const primaryQueries = buildPathWorkload(G0);
const secondaryQueries = buildMquakeWorkload();
const primary = runWorkload("primary_paths_len2-4", primaryQueries);
const secondary = runWorkload("secondary_mquake_question_paths", secondaryQueries);

const outDir = path.join(here, "../results");
fs.mkdirSync(outDir, { recursive: true });
const strip = (r) => {
  const { final_answers, ...rest } = r;
  return rest;
};
const evaluation = {
  generated_at: new Date().toISOString(),
  node: process.version,
  dataset: {
    path_basename: path.basename(datasetPath),
    sha256: datasetSha,
    bytes: bytes.length,
    cases: cases.length,
    initial_facts: G0.size,
    excluded_cases: [424],
  },
  preregistration: "research/pilot-dongyao-t/PREREGISTRATION.md",
  primary: strip(primary),
  secondary: strip(secondary),
  primary_final_answers_sha256: crypto
    .createHash("sha256")
    .update(JSON.stringify(primary.final_answers))
    .digest("hex"),
  q1_pass: primary.selective.mismatch_vs_global_total === 0,
  q2_pass:
    primary.selective.recomputes <= 0.05 * primary.global.recomputes &&
    primary.selective.lookups <= 0.05 * primary.global.lookups,
};
fs.writeFileSync(path.join(outDir, "evaluation.json"), JSON.stringify(evaluation, null, 2) + "\n");

const lines = primaryQueries.map((q, i) =>
  JSON.stringify({ id: q.id, start: q.start, relations: q.rs, final_answer: primary.final_answers[i] })
);
fs.writeFileSync(path.join(outDir, "primary-final-answers.jsonl"), lines.join("\n") + "\n");

console.log(JSON.stringify(evaluation, null, 2));
