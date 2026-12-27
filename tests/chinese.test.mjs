import test from "node:test";
import assert from "node:assert/strict";
import { tokenizeCn, titleCore, normMatch } from "../research/pilot-yongshen-zh/src/cn_text.mjs";
import { prepareQuestion, bm25Scores, ranking, metrics, minmax } from "../research/pilot-yongshen-zh/src/cn_retrieval.mjs";
import { selectAnchors, buildGraphContext, pprFromContext, questionTrigrams } from "../research/pilot-yongshen-zh/src/cn_graph.mjs";

const BM25 = { titleWeight: 2, k1: 1.2, b: 0.75 };
const row = {
  id: "demo", split: "test", question: "山东农业大学在哪里", qrels: ["a"], pool_recall20: 1,
  pool: [
    { id: "a", title: "山东农业大学", text: "山东农业大学位于山东省泰安市。" },
    { id: "b", title: "山东", text: "山东省的农业大学有山东农业大学和青岛农业大学。" },
    { id: "c", title: "", text: "无关段落，讨论农作物。" },
  ],
};

test("Chinese tokenizer uses bigrams and filters function words", () => {
  const t = tokenizeCn("山东农业大学在哪里");
  assert.ok(t.includes("山东"));
  assert.ok(t.includes("农业"));
  assert.ok(!t.includes("哪里"));
});

test("Chinese title normalisation strips a trailing parenthetical", () => {
  assert.equal(titleCore("山东农业大学（泰安）"), "山东农业大学");
  assert.equal(normMatch("A-B  C"), "abc");
});

test("Chinese BM25 ranks the title match first", () => {
  const p = prepareQuestion(row, BM25);
  assert.equal(ranking(bm25Scores(p, BM25))[0], 0);
});

test("binary-gain nDCG puts the relevant document at rank two at 1/log2(3)", () => {
  const p = prepareQuestion(row, BM25);
  const m = metrics([1, 0, 2], p);
  assert.ok(Math.abs(m["ndcg@5"] - 1 / Math.log2(3)) < 1e-12);
  assert.equal(m["support_recall@5"], 1);
});

test("constant score vectors normalise to zero", () => {
  assert.deepEqual(minmax([1, 1]), [0, 0]);
});

test("empty titles cannot select anchors; populated titles can", () => {
  const p = prepareQuestion(row, BM25);
  const base = bm25Scores(p, BM25);
  const params = { anchored: true, anchorTop: 1, restartAlpha: 0.7, lambda: 0.1 };
  const selected = selectAnchors(p, row.question, params, base);
  assert.equal(selected.length, 1);
  assert.equal(selected[0].i, 0);
  const emptyRow = { ...row, pool: row.pool.map((d) => ({ ...d, title: "" })) };
  const pe = prepareQuestion(emptyRow, BM25);
  assert.equal(selectAnchors(pe, row.question, params, bm25Scores(pe, BM25)).length, 0);
});

test("Chinese graph propagates over shared content trigrams with a title anchor", () => {
  const p = prepareQuestion(row, BM25);
  const base = bm25Scores(p, BM25);
  const ctx = buildGraphContext(row, p, questionTrigrams(row.question));
  const ppr = pprFromContext(ctx, p, row.question, { anchored: true, anchorTop: 1, restartAlpha: 0.7, lambda: 0.1 }, base);
  assert.ok(ppr.vec[1] > 0, "shared 农业/农业大学-related trigrams should connect a to b");
});
