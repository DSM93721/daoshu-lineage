import test from "node:test";
import assert from "node:assert/strict";
import { tokens, extractEntities } from "../research/pilot-yongshen/src/text.mjs";
import { prepareQuestion, bm25Scores, ranking, metrics, minmax } from "../research/pilot-yongshen/src/retrieval.mjs";
import { buildPpr, questionEntitySet } from "../research/pilot-yongshen/src/entity_graph.mjs";

const BM25 = { titleWeight: 2, k1: 1.2, b: 0.75 };
const row = {
  id: "2hop__test", question: "Who is the child of Caroline LeRoy's spouse?", answer: "Fletcher Webster",
  paragraphs: [
    { idx: 0, title: "Caroline LeRoy", paragraph_text: "Caroline LeRoy was the second wife of Daniel Webster.", is_supporting: true },
    { idx: 1, title: "Fletcher Webster", paragraph_text: "Fletcher Webster was the son of Daniel Webster.", is_supporting: true },
    { idx: 2, title: "Daniel Webster", paragraph_text: "Daniel Webster was an American statesman.", is_supporting: false },
    { idx: 3, title: "Unrelated topic", paragraph_text: "This paragraph has no useful relation.", is_supporting: false },
  ],
};

test("English tokenizer drops interrogatives and handles simple inflection", () => {
  const toks = tokens("The connected relationships are what?");
  assert.ok(toks.includes("connect"));
  assert.ok(toks.includes("relationship"));
  assert.ok(!toks.includes("what"));
});

test("entity extractor excludes leading interrogatives", () => {
  const e = extractEntities("Who is the spouse of Caroline LeRoy?");
  assert.ok(e.has("caroline leroy"));
  assert.ok(!e.has("who"));
});

test("BM25 ranks the title-matching paragraph first", () => {
  const p = prepareQuestion(row, BM25);
  const order = ranking(bm25Scores(p, BM25));
  assert.equal(order[0], 0);
});

test("support metrics count fraction in top-k and reciprocal rank", () => {
  const p = prepareQuestion(row, BM25);
  const m = metrics([0, 1, 2, 3], p);
  assert.equal(m["support_recall@5"], 1);
  assert.equal(m["all_support@5"], 1);
  assert.equal(m.support_mrr, 0.75);
});

test("minmax leaves a constant vector at zero instead of dividing by zero", () => {
  assert.deepEqual(minmax([2, 4, 6]), [0, 0.5, 1]);
  assert.deepEqual(minmax([3, 3, 3]), [0, 0, 0]);
});

test("anchor-conditioned graph reaches the bridge paragraph through a non-question entity", () => {
  const p = prepareQuestion(row, BM25);
  const base = bm25Scores(p, BM25);
  const params = { anchored: true, lambda: 0.1, restartAlpha: 0.7, anchorTop: 1 };
  const ppr = buildPpr(row, p, row.question, questionEntitySet(row.question), params, base);
  assert.equal(ppr.anchors.length, 1);
  assert.equal(ppr.anchors[0].i, 0);
  assert.ok(ppr.vec[1] > 0, "shared Daniel Webster entity should carry mass from Caroline to Fletcher");
});
