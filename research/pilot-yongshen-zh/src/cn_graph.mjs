// Target-anchored character-trigram graph for Chinese candidate passages.
import { tokenizeCn, norm, normMatch, titleCore, trigrams, questionTrigrams } from "./cn_text.mjs";

function titleCoverage(title, questionNorm, questionTokenSet, questionTriSet) {
  const core = titleCore(title);
  const n = normMatch(core);
  let score = 0;
  if (n.length >= 2 && questionNorm.includes(n)) score = 3.0;
  // Whole-title characters as a fallback bridge entity are handled in the graph; here only anchor match.
  const tt = tokenizeCn(core);
  if (tt.length) {
    const hit = tt.filter((t) => questionTokenSet.has(t)).length;
    score = Math.max(score, hit / tt.length);
  }
  return score;
}

export function selectAnchors(prepared, questionText, params, baseScores) {
  const questionNorm = normMatch(questionText);
  const qTokens = new Set(prepared.queryTokens);
  let bnorm = baseScores;
  if (baseScores && baseScores.length) {
    const lo = Math.min(...baseScores), hi = Math.max(...baseScores);
    bnorm = baseScores.map((x) => (hi - lo > 1e-12 ? (x - lo) / (hi - lo) : 0));
  } else bnorm = prepared.docs.map(() => 0);
  const scored = prepared.docs.map((d, i) => ({ i, cover: titleCoverage(d.title, questionNorm, qTokens) }))
    .filter((x) => x.cover >= 0.5)
    .map((x) => ({ ...x, bm25: bnorm[x.i], score: x.cover + 0.25 * bnorm[x.i] }));
  scored.sort((a, b) => b.score - a.score || b.cover - a.cover || a.i - b.i);
  const picked = scored.slice(0, params.anchorTop);
  if (!picked.length) return [];
  const total = picked.reduce((s, x) => s + x.score, 0) || 1;
  return picked.map((x) => ({ i: x.i, weight: x.score / total }));
}

export function buildGraphContext(row, prepared, questionEntities) {
  const n = prepared.docs.length;
  const sets = prepared.docs.map((d) => {
    const set = new Set();
    for (const e of trigrams((d.title || "") + " " + (d.text || ""))) set.add(e);
    const core = normMatch(titleCore(d.title || ""));
    if (core.length >= 2) set.add("title:" + core);
    return new Set([...set].filter((e) => !questionEntities.has(e)));
  });
  const df = new Map();
  for (const set of sets) for (const e of set) df.set(e, (df.get(e) || 0) + 1);
  const usable = new Set();
  for (const [e, c] of df) {
    // n=20 in the pilot makes this threshold 12; the floor of 3 only affects tiny unit-test candidate sets.
    if (c >= 2 && c <= Math.max(3, Math.floor(0.6 * n))) usable.add(e);
  }
  const kept = sets.map((set) => new Set([...set].filter((e) => usable.has(e))));
  const idf = new Map([...usable].map((e) => [e, Math.log(1 + n / df.get(e))]));
  const vecs = kept.map((set) => new Map([...set].map((e) => [e, idf.get(e)])));
  const norms = vecs.map((v) => Math.sqrt([...v.values()].reduce((s, x) => s + x * x, 0)) || 1);
  const P = Array.from({ length: n }, () => new Float64Array(n));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      const a = vecs[i], b = vecs[j];
      let dot = 0;
      for (const [e, w] of a) if (b.has(e)) dot += w * b.get(e);
      if (dot > 0) P[i][j] = dot / (norms[i] * norms[j]);
    }
    let sum = 0;
    for (let j = 0; j < n; j++) sum += P[i][j];
    if (sum > 0) for (let j = 0; j < n; j++) P[i][j] /= sum;
  }
  return { n, P };
}

export function pprFromContext(ctx, prepared, questionText, params, baseScores) {
  const n = ctx.n;
  const anchors = params.anchored ? selectAnchors(prepared, questionText, params, baseScores) : [];
  const r0 = new Float64Array(n);
  if (params.anchored) {
    for (const a of anchors) r0[a.i] = a.weight;
  } else {
    for (let i = 0; i < n; i++) r0[i] = 1 / n;
  }
  let r = Float64Array.from(r0);
  for (let it = 0; it < 30; it++) {
    const next = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      let acc = 0;
      for (let j = 0; j < n; j++) acc += r[j] * ctx.P[j][i];
      next[i] = (1 - params.restartAlpha) * r0[i] + params.restartAlpha * acc;
    }
    r = next;
  }
  return { vec: Array.from(r), anchors };
}

export { questionTrigrams };
