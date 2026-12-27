// Chinese BM25, RM3-style feedback, and IR metrics for the T2Retrieval pilot.
import { tokenizeCn } from "./cn_text.mjs";

export function prepareQuestion(row, params) {
  const docs = row.pool.map((p, i) => {
    const title = p.title || "";
    const text = p.text || "";
    const titleTokens = tokenizeCn(title);
    const bodyTokens = tokenizeCn(text);
    const docTokens = [];
    for (let r = 0; r < params.titleWeight; r++) docTokens.push(...titleTokens);
    docTokens.push(...bodyTokens);
    const tf = new Map();
    for (const t of docTokens) tf.set(t, (tf.get(t) || 0) + 1);
    return { localIndex: i, id: p.id, title, text, titleTokens, bodyTokens, docTokens, tf, len: docTokens.length, support: row.qrels.includes(String(p.id)) };
  });
  return { row, docs, queryTokens: tokenizeCn(row.question), qrels: new Set(row.qrels.map(String)) };
}

export function bm25Scores(prepared, params, queryWeights) {
  const docs = prepared.docs, n = docs.length;
  const avgdl = docs.reduce((s, d) => s + d.len, 0) / n || 1;
  const qw = queryWeights || (() => {
    const m = new Map();
    for (const t of prepared.queryTokens) m.set(t, (m.get(t) || 0) + 1);
    return m;
  })();
  const df = new Map();
  for (const d of docs) for (const t of d.tf.keys()) df.set(t, (df.get(t) || 0) + 1);
  return docs.map((doc) => {
    let score = 0;
    for (const [term, qweight] of qw) {
      const f = doc.tf.get(term) || 0;
      if (!f) continue;
      const idf = Math.log(1 + (n - (df.get(term) || 0) + 0.5) / ((df.get(term) || 0) + 0.5));
      const norm = f * (params.k1 + 1) / (f + params.k1 * (1 - params.b + params.b * doc.len / avgdl));
      score += qweight * idf * norm;
    }
    return score;
  });
}

export function ranking(scores) {
  return scores.map((s, i) => ({ s, i })).sort((a, b) => b.s - a.s || a.i - b.i).map((x) => x.i);
}

export function rm3(prepared, params, bm25Params) {
  const base = bm25Scores(prepared, bm25Params);
  const order = ranking(base);
  const top = order.slice(0, params.feedbackDocs);
  const weights = new Map();
  const denom = top.reduce((s, _, r) => s + (top.length - r), 0) || 1;
  for (let r = 0; r < top.length; r++) {
    const doc = prepared.docs[top[r]];
    const p = (top.length - r) / denom;
    for (const [term, count] of doc.tf) weights.set(term, (weights.get(term) || 0) + params.alpha * p * count / (doc.len || 1));
  }
  const qlen = prepared.queryTokens.length || 1;
  for (const t of prepared.queryTokens) weights.set(t, (weights.get(t) || 0) + (1 - params.alpha) / qlen);
  return bm25Scores(prepared, bm25Params, weights);
}

export function minmax(xs) {
  const lo = Math.min(...xs), hi = Math.max(...xs), span = hi - lo;
  return xs.map((x) => (span > 1e-12 ? (x - lo) / span : 0));
}

export function metrics(order, prepared, kList = [5, 10]) {
  const qrels = prepared.qrels;
  const out = {};
  for (const k of kList) {
    const top = order.slice(0, k);
    const hit = top.reduce((s, i) => s + (qrels.has(prepared.docs[i].id) ? 1 : 0), 0);
    out[`support_recall@${k}`] = qrels.size ? hit / qrels.size : 0;
    let dcg = 0;
    for (let r = 0; r < top.length; r++) if (qrels.has(prepared.docs[top[r]].id)) dcg += 1 / Math.log2(r + 2);
    const ideal = Math.min(k, qrels.size);
    let idcg = 0;
    for (let r = 0; r < ideal; r++) idcg += 1 / Math.log2(r + 2);
    out[`ndcg@${k}`] = idcg ? dcg / idcg : 0;
  }
  out["relative_recall@5"] = prepared.row.pool_recall20 > 0 ? out["support_recall@5"] / prepared.row.pool_recall20 : 0;
  return out;
}

export function aggregate(rows) {
  if (!rows.length) return {};
  const out = { n: rows.length };
  for (const k of Object.keys(rows[0])) out[k] = rows.reduce((s, r) => s + r[k], 0) / rows.length;
  return out;
}
