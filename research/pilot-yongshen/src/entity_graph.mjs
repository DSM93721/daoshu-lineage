// Query-target anchor selection and entity-graph propagation.
import { extractEntities, normalizeEntity, tokens } from "./text.mjs";

const STOP_TITLE_TOKENS = new Set(`
the a an and or of in on at to for from with by is are was were film album song novel play book series
list party county city river lake university school hospital company
`.trim().split(/\s+/));

function titleCore(title) {
  return String(title).replace(/\s*\([^)]*\)\s*$/, "").trim();
}

export function docEntitySets(row, docIndices, questionEntities = new Set()) {
  const n = docIndices.length;
  const perDoc = docIndices.map((idx) => {
    const p = row.paragraphs[idx];
    const set = new Set();
    // Whole title (with and without a disambiguating parenthetical) as an entity.
    const full = normalizeEntity(p.title);
    if (full) set.add(full);
    const core = normalizeEntity(titleCore(p.title));
    if (core) set.add(core);
    for (const e of extractEntities(p.title)) set.add(e);
    for (const e of extractEntities(p.paragraph_text)) set.add(e);
    for (const t of tokens(p.title)) {
      if (t.length >= 3 && !STOP_TITLE_TOKENS.has(t)) set.add("tok:" + t);
    }
    return set;
  });
  const df = new Map();
  for (const set of perDoc) for (const e of set) df.set(e, (df.get(e) || 0) + 1);
  const nDocs = n;
  // Entities are allowed in an edge only if they are not supplied by the question,
  // recur in at least two candidate documents, and are not near-ubiquitous in this candidate set.
  const usable = new Set();
  for (const [e, count] of df) {
    if (e.startsWith("tok:")) continue;
    if (questionEntities.has(e)) continue;
    // n=20 in the pilot makes this threshold 12; the floor of 3 only affects tiny unit-test candidate sets.
    if (count < 2 || count > Math.max(3, Math.floor(0.6 * nDocs))) continue;
    usable.add(e);
  }
  const sets = perDoc.map((set) => new Set([...set].filter((e) => usable.has(e))));
  return { sets, df, usable };
}

function titleCoverage(title, questionNorm, questionTokens, questionEntities) {
  const raw = titleCore(title);
  const norm = normalizeEntity(raw);
  let score = 0;
  if (norm && questionNorm.includes(" " + norm + " ")) score = 3.0;
  for (const ent of extractEntities(raw)) {
    if (ent.length >= 2 && questionEntities.has(ent)) score = Math.max(score, 2.5);
  }
  const tt = tokens(raw).filter((t) => !STOP_TITLE_TOKENS.has(t));
  if (tt.length) {
    const qs = new Set(questionTokens);
    const hit = tt.filter((t) => qs.has(t)).length;
    score = Math.max(score, hit / tt.length);
  }
  return score;
}

export function selectAnchors(row, prepared, questionText, questionEntities, anchorTop, baseScores = null) {
  const questionNorm = " " + normalizeEntity(questionText) + " ";
  let bnorm = null;
  if (baseScores && baseScores.length) {
    const lo = Math.min(...baseScores), hi = Math.max(...baseScores);
    bnorm = baseScores.map((x) => (hi - lo > 1e-12 ? (x - lo) / (hi - lo) : 0));
  }
  const scored = prepared.docs.map((d, i) => ({
    i,
    cover: titleCoverage(d.title, questionNorm, prepared.queryTokens, questionEntities),
    bm25: bnorm ? bnorm[i] : 0,
  })).filter((x) => x.cover >= 0.5)
    .map((x) => ({ ...x, score: x.cover + 0.25 * x.bm25 }));
  // 用神多现：same-titled candidates are disambiguated by contextual (BM25) support,
  // never by a gold support label.
  scored.sort((a, b) => b.score - a.score || b.cover - a.cover || a.i - b.i);
  let picked = scored.slice(0, anchorTop);
  if (!picked.length) return [];
  // Coverage score as restart mass; ties resolved deterministically.
  const total = picked.reduce((s, x) => s + x.score, 0);
  return picked.map((x) => ({ i: x.i, weight: x.score / total }));
}

export function buildPpr(row, prepared, questionText, questionEntities, params, baseScores = null) {
  const docIndices = prepared.docs.map((d) => d.idx);
  const { sets } = docEntitySets(row, docIndices, questionEntities);
  const n = docIndices.length;
  const idf = new Map();
  const df = new Map();
  for (const set of sets) for (const e of set) df.set(e, (df.get(e) || 0) + 1);
  for (const [e, d] of df) idf.set(e, Math.log(1 + n / d));
  const weightVec = sets.map((set) => new Map([...set].map((e) => [e, idf.get(e) || 0])));
  const norms = weightVec.map((vec) => Math.sqrt([...vec.values()].reduce((s, x) => s + x * x, 0)) || 1);
  const P = Array.from({ length: n }, () => new Float64Array(n));
  for (let i = 0; i < n; i++) {
    const vi = weightVec[i];
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      const vj = weightVec[j];
      let dot = 0;
      for (const [e, w] of vi) if (vj.has(e)) dot += w * vj.get(e);
      if (dot > 0) P[i][j] = dot / (norms[i] * norms[j]);
    }
    let sum = 0;
    for (let j = 0; j < n; j++) sum += P[i][j];
    if (sum > 0) for (let j = 0; j < n; j++) P[i][j] /= sum;
  }
  const anchors = selectAnchors(row, prepared, questionText, questionEntities, params.anchorTop, baseScores);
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
      for (let j = 0; j < n; j++) acc += r[j] * P[j][i];
      next[i] = (1 - params.restartAlpha) * r0[i] + params.restartAlpha * acc;
    }
    r = next;
  }
  return { vec: Array.from(r), anchors, hasEdges: P.some((row) => row.some((x) => x > 0)) };
}

export function questionEntitySet(question) {
  return extractEntities(question);
}
