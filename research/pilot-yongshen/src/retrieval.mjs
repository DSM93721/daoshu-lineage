// BM25, RM3-style pseudo-relevance feedback, and evaluation for the YAR pilot.
import { tokens } from "./text.mjs";

export function prepareQuestion(row, params) {
  const docs = row.paragraphs.map((p) => {
    const titleTokens = tokens(p.title);
    const bodyTokens = tokens(p.paragraph_text);
    const docTokens = [];
    for (let i = 0; i < params.titleWeight; i++) docTokens.push(...titleTokens);
    docTokens.push(...bodyTokens);
    const tf = new Map();
    for (const t of docTokens) tf.set(t, (tf.get(t) || 0) + 1);
    return {
      idx: p.idx,
      title: p.title,
      titleTokens,
      bodyTokens,
      docTokens,
      tf,
      len: docTokens.length,
      support: Boolean(p.is_supporting),
    };
  });
  const queryTokens = tokens(row.question);
  return { row, docs, queryTokens };
}

export function bm25Scores(prepared, params, queryWeights) {
  const { docs } = prepared;
  const n = docs.length;
  const avgdl = docs.reduce((s, d) => s + d.len, 0) / n || 1;
  const qw = queryWeights || (() => {
    const m = new Map();
    for (const t of prepared.queryTokens) m.set(t, (m.get(t) || 0) + 1);
    return m;
  })();
  const scores = docs.map((doc) => {
    let score = 0;
    for (const [term, qweight] of qw) {
      const f = doc.tf.get(term) || 0;
      if (!f) continue;
      const df = docs.reduce((c, d) => c + (d.tf.has(term) ? 1 : 0), 0);
      const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5));
      const norm = f * (params.k1 + 1) / (f + params.k1 * (1 - params.b + params.b * doc.len / avgdl));
      score += qweight * idf * norm;
    }
    return score;
  });
  return scores;
}

export function ranking(scores) {
  return scores.map((s, i) => ({ s, i })).sort((a, b) => b.s - a.s || a.i - b.i).map((x) => x.i);
}

export function rm3(prepared, params, bm25Params) {
  const base = bm25Scores(prepared, bm25Params);
  const order = ranking(base);
  const n = prepared.docs.length;
  const top = order.slice(0, params.feedbackDocs);
  const weights = new Map();
  const denom = top.reduce((s, _, r) => s + (top.length - r), 0);
  for (let r = 0; r < top.length; r++) {
    const doc = prepared.docs[top[r]];
    const p = (top.length - r) / denom;
    for (const [term, count] of doc.tf) weights.set(term, (weights.get(term) || 0) + params.alpha * p * count / (doc.len || 1));
  }
  const qlen = prepared.queryTokens.length || 1;
  for (const t of prepared.queryTokens) weights.set(t, (weights.get(t) || 0) + (1 - params.alpha) / qlen);
  return bm25Scores(prepared, bm25Params, weights);
}

export function finalRanking(scores, n = 20) {
  return ranking(scores);
}

export function minmax(xs) {
  const lo = Math.min(...xs), hi = Math.max(...xs);
  const span = hi - lo;
  return xs.map((x) => (span > 1e-12 ? (x - lo) / span : 0));
}

export function metrics(order, prepared, kList = [5, 10]) {
  const supports = prepared.docs.filter((d) => d.support);
  const out = {};
  for (const k of kList) {
    const top = order.slice(0, k);
    const topSet = new Set(top);
    const hit = supports.filter((d) => topSet.has(d.idx)).length;
    out[`support_recall@${k}`] = supports.length ? hit / supports.length : 0;
    out[`all_support@${k}`] = supports.length > 0 && hit === supports.length ? 1 : 0;
  }
  let rr = 0;
  for (const d of supports) {
    const pos = order.indexOf(d.idx);
    if (pos >= 0) rr += 1 / (pos + 1);
  }
  out.support_mrr = supports.length ? rr / supports.length : 0;
  return out;
}

export function aggregate(rows) {
  if (!rows.length) return {};
  const keys = Object.keys(rows[0]);
  const out = { n: rows.length };
  for (const k of keys) out[k] = rows.reduce((s, r) => s + r[k], 0) / rows.length;
  return out;
}
