#!/usr/bin/env node
// M3 Xunkong: suspended versions on StaleBench/TempLAMA year-scoped queries.
// usage: node run.mjs <statements_test.jsonl> <key_test.jsonl>
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const statementsPath = process.argv[2];
const keyPath = process.argv[3];
if (!statementsPath || !keyPath) throw new Error("usage: run.mjs <statements.jsonl> <key.jsonl>");
const K = 2;
const TTL = 5;
const sBytes = fs.readFileSync(statementsPath);
const kBytes = fs.readFileSync(keyPath);
const sha256 = (b) => crypto.createHash("sha256").update(b).digest("hex");
const statements = sBytes.toString("utf8").trim().split(/\r?\n/).map((x) => JSON.parse(x));
const keys = kBytes.toString("utf8").trim().split(/\r?\n/).map((x) => JSON.parse(x));
const byId = new Map(statements.map((s) => [s.id, s]));

const facts = keys.map((key) => {
  const versions = key.fact_ids
    .map((id) => byId.get(id))
    .filter(Boolean)
    .sort((a, b) => a.year - b.year || a.t - b.t);
  if (!versions.length) throw new Error("no versions for " + key.fact_key);
  for (let i = 1; i < versions.length; i++) {
    if (versions[i].year <= versions[i - 1].year) throw new Error("non-increasing version year " + key.fact_key);
  }
  if (versions.at(-1).year > key.final_year) throw new Error("version after final_year " + key.fact_key);
  return { key, versions };
});

function goldIndex(fact, y) {
  let ix = -1;
  for (let i = 0; i < fact.versions.length; i++) {
    if (fact.versions[i].year <= y) ix = i;
    else break;
  }
  return ix;
}
function covers(fact, i, y) {
  const start = fact.versions[i].year;
  const end = i + 1 < fact.versions.length ? fact.versions[i + 1].year - 1 : fact.key.final_year;
  return y >= start && y <= end;
}
function hitIndex(retainedIdx, fact, y) {
  for (const i of retainedIdx) if (covers(fact, i, y)) return i;
  return -1;
}

function simulate(k, ttl) {
  const p = {
    b1: { n: 0, correct: 0, stale: 0, refetch: 0, reactivated: 0, slots: 0 },
    b2: { n: 0, correct: 0, stale: 0, refetch: 0, reactivated: 0, slots: 0 },
    b2_k: { n: 0, correct: 0, stale: 0, refetch: 0, reactivated: 0, slots: 0 },
    b2_date_aware: { n: 0, correct: 0, stale: 0, refetch: 0, reactivated: 0, slots: 0 },
    b3: { n: 0, correct: 0, stale: 0, refetch: 0, reactivated: 0, slots: 0 },
    b4: { n: 0, correct: 0, stale: 0, refetch: 0, reactivated: 0, slots: 0 },
  };
  const perQuery = [];
  for (const fact of facts) {
    const nv = fact.versions.length;
    const latest = nv - 1;
    const firstYear = fact.versions[0].year;
    const T = fact.key.final_year;
    // slots are measured per fact at the final observation time.
    p.b1.slots += 1;
    p.b2.slots += nv;
    p.b2_k.slots += Math.min(k, nv);
    p.b2_date_aware.slots += nv;
    const retained3All = fact.versions
      .map((_, i) => i)
      .filter((i) => T - fact.versions[i].year <= ttl)
      .slice(-k);
    const retained4All = fact.versions.map((_, i) => i).slice(-k);
    p.b3.slots += retained3All.length;
    p.b4.slots += retained4All.length;
    for (let y = firstYear; y <= T; y++) {
      const gi = goldIndex(fact, y);
      const row = {
        fact_key: fact.key.fact_key,
        target_year: y,
        gold_version_id: fact.versions[gi].id,
        b1_refetch: false,
        b2_stale: false,
        b3_refetch: false,
        b4_refetch: false,
        b4_reactivated: false,
      };
      // B1 immediate delete: latest only; refetch if not valid at y.
      p.b1.n++;
      if (covers(fact, latest, y)) p.b1.correct++;
      else { p.b1.refetch++; p.b1.correct++; row.b1_refetch = true; }
      // B2 permanent retain, answer latest; stale if latest does not cover y.
      p.b2.n++;
      if (covers(fact, latest, y)) p.b2.correct++;
      else { p.b2.stale++; row.b2_stale = true; }
      // B2 budget-matched: retain last k but answer latest.
      p.b2_k.n++;
      if (covers(fact, latest, y)) p.b2_k.correct++;
      else p.b2_k.stale++;
      // Post-hoc stronger baseline: retain all versions and select by target-year validity.
      p.b2_date_aware.n++;
      if (gi >= 0 && covers(fact, gi, y)) p.b2_date_aware.correct++;
      else p.b2_date_aware.refetch++;
      // B3 fixed TTL, date-aware among retained.
      p.b3.n++;
      const h3 = hitIndex(retained3All, fact, y);
      if (h3 >= 0) p.b3.correct++;
      else { p.b3.refetch++; p.b3.correct++; row.b3_refetch = true; }
      // B4 suspend with validity interval; date-aware among retained, refetch on miss.
      p.b4.n++;
      const h4 = hitIndex(retained4All, fact, y);
      if (h4 >= 0) {
        p.b4.correct++;
        if (h4 !== latest) { p.b4.reactivated++; row.b4_reactivated = true; }
      } else {
        p.b4.refetch++; p.b4.correct++; row.b4_refetch = true;
      }
      perQuery.push(row);
    }
  }
  const out = {};
  for (const [name, x] of Object.entries(p)) {
    out[name] = {
      n_queries: x.n,
      accuracy: x.correct / x.n,
      stale_rate: x.stale / x.n,
      refetch_count: x.refetch,
      refetch_rate: x.refetch / x.n,
      reactivated_count: x.reactivated,
      reactivated_rate: x.reactivated / x.n,
      avg_slots_per_fact: x.slots / facts.length,
    };
  }
  return { policies: out, perQuery };
}

const main = simulate(K, TTL);
const grids = {
  ttl_grid: [3, 5, 7, 10].map((ttl) => ({ ttl, ...simulate(K, ttl).policies })),
  k_grid: [1, 2, 3].map((k) => ({ k, ...simulate(k, TTL).policies })),
};

const p = main.policies;
const decision = {
  h5a_cost: p.b4.refetch_rate <= p.b1.refetch_rate - 0.20,
  h5b_staleness: p.b2.stale_rate >= p.b4.stale_rate + 0.20,
  h5c_accuracy: p.b4.accuracy >= p.b1.accuracy - 0.005,
  h5_supported: false,
};
decision.h5_supported = decision.h5a_cost && decision.h5b_staleness && decision.h5c_accuracy;

const evaluation = {
  generated_at: new Date().toISOString(),
  node: process.version,
  settings: { k: K, ttl: TTL },
  data: {
    statements: { basename: path.basename(statementsPath), bytes: sBytes.length, sha256: sha256(sBytes) },
    key: { basename: path.basename(keyPath), bytes: kBytes.length, sha256: sha256(kBytes) },
    facts: facts.length,
    versions: facts.reduce((a, f) => a + f.versions.length, 0),
    queries: p.b4.n_queries,
  },
  policies: p,
  secondary: grids,
  decision,
};
const outDir = path.join(here, "../results");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "evaluation.json"), JSON.stringify(evaluation, null, 2) + "\n");
fs.writeFileSync(path.join(outDir, "decision.json"), JSON.stringify(decision, null, 2) + "\n");
fs.writeFileSync(path.join(outDir, "per-query.jsonl"), main.perQuery.map((r) => JSON.stringify(r)).join("\n") + "\n");
console.log(JSON.stringify(evaluation, null, 2));
