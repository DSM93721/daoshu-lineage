#!/usr/bin/env node
// Audit whether the preregistered title-anchor selector fired at all.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { prepareQuestion, bm25Scores } from "../src/cn_retrieval.mjs";
import { selectAnchors } from "../src/cn_graph.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rows = fs.readFileSync(path.join(ROOT, "results", "chinese-candidates.jsonl"), "utf8").trim().split(/\r?\n/).map(JSON.parse);
const frozen = JSON.parse(fs.readFileSync(path.join(ROOT, "results", "chinese-frozen-config.json"), "utf8"));
const audit = { splits: {}, total: { n: 0, with_anchors: 0, anchors: 0, nonempty_titles_in_pool: 0 } };
for (const split of ["calibration", "test"]) {
  const s = { n: 0, with_anchors: 0, anchors: 0, nonempty_titles_in_pool: 0 };
  for (const row of rows.filter((r) => r.split === split)) {
    const p = prepareQuestion(row, frozen.selected.B1);
    const base = bm25Scores(p, frozen.selected.B1);
    const anchors = selectAnchors(p, row.question, frozen.selected.B4.layered, base);
    s.n++;
    if (anchors.length) s.with_anchors++;
    s.anchors += anchors.length;
    s.nonempty_titles_in_pool += row.pool.filter((d) => (d.title || "").trim()).length;
    audit.total.n++;
    if (anchors.length) audit.total.with_anchors++;
    audit.total.anchors += anchors.length;
    audit.total.nonempty_titles_in_pool += row.pool.filter((d) => (d.title || "").trim()).length;
  }
  audit.splits[split] = s;
}
audit.conclusion = audit.total.anchors === 0
  ? "The title-anchor gate never fired; B4 equals B1 and B5 equals B2 by construction, so the anchor hypothesis was not testable on this corpus."
  : "At least one anchor fired; inspect anchor coverage before interpreting the anchor hypothesis.";
fs.writeFileSync(path.join(ROOT, "results", "chinese-anchor-audit.json"), JSON.stringify(audit, null, 2) + "\n");
console.log(JSON.stringify(audit, null, 2));
