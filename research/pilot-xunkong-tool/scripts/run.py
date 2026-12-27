#!/usr/bin/env python3
"""M3b: suspended-entry revalidation on the public FinCacheServe companion replay.

The external repo is passed as argv[1]; its files are not vendored here.
"""
import json
import hashlib
import os
import sys


def content_only(fp: str) -> str:
    """Drop the :vN version suffix from a StaleBench-style evidence fingerprint."""
    return "|".join(part.rsplit(":v", 1)[0] for part in fp.split("|"))


def risk_fp(corpus, doc_ids) -> str:
    """Hash the risk chunk of every dependency document (current and prior quarter)."""
    parts = []
    for doc_id in sorted(doc_ids):
        chunk_id = doc_id + "#risk"
        try:
            text = corpus.chunk(chunk_id).text
        except KeyError:
            text = ""
        parts.append(chunk_id + ":" + hashlib.sha256(text.encode()).hexdigest())
    return hashlib.sha256("|".join(parts).encode()).hexdigest()


def make_policy(repo):
    sys.path.insert(0, os.path.join(repo, "src"))
    from answer_cache.normalizer import DECODING, MODEL_ID
    from answer_cache.sim import FinCacheServe, Policy, _versions_current

    class SuspendRevalidate(Policy):
        """Keep version-stale entries; reactivate them if their answer dependencies verify."""

        name = "suspend_revalidate_intent_metric"

        def __init__(self):
            super().__init__()
            self.buckets = {}
            self.revalidation_checks = 0
            self.reactivations = 0
            self.rejected_suspended = 0
            self.active_hits = 0
            self._last_corpus = None

        @staticmethod
        def _key(x):
            return x.sig_key + (x.hint,)

        def admit(self, e):
            if e.sig_key is not None:
                if e.tool_inputs is None and self._last_corpus is not None:
                    e._risk_fp = risk_fp(self._last_corpus, e.doc_versions.keys())
                self.buckets.setdefault(self._key(e), []).append(e)

        def lookup(self, ctx, corpus, index):
            self._last_corpus = corpus
            if ctx.sig_key is None:
                return None
            candidates = []
            for e in self.buckets.get(self._key(ctx), []):
                if e.model != MODEL_ID or e.decoding != DECODING:
                    continue
                version_current = _versions_current(corpus, e)
                if e.tool_fp is not None:
                    dependency_ok = e.tool_fp == ctx.tool_fp
                else:
                    dependency_ok = (
                        getattr(e, "_risk_fp", None) == risk_fp(corpus, e.doc_versions.keys())
                    )
                if not dependency_ok:
                    if not version_current:
                        self.rejected_suspended += 1
                    continue
                if not version_current:
                    self.revalidation_checks += 1
                    self.reactivations += 1
                else:
                    self.active_hits += 1
                candidates.append((index.cosine(ctx.qvec, e.qvec), e))
            return max(candidates, key=lambda x: x[0])[1] if candidates else None

    return SuspendRevalidate, FinCacheServe


def main():
    if len(sys.argv) < 2:
        raise SystemExit("usage: run.py <path-to-answer-cache-repo> [seed ...]")
    repo = sys.argv[1]
    seeds = [int(x) for x in sys.argv[2:]] or [1, 2, 3, 4]
    SuspendRevalidate, FinCacheServe = make_policy(repo)
    from answer_cache.sim import run

    rows = {"baseline": [], "suspend": []}
    for seed in seeds:
        base = FinCacheServe(label="fincacheserve_intent_metric", intent_slot=True)
        rb = run(base, seed, tool_mode="metric", n_requests=2400, update_every=20, retrieval="company")
        rows["baseline"].append(rb.__dict__ | {"seed": seed})
        policy = SuspendRevalidate()
        rs = run(policy, seed, tool_mode="metric", n_requests=2400, update_every=20, retrieval="company")
        rows["suspend"].append(
            rs.__dict__
            | {
                "seed": seed,
                "revalidation_checks": policy.revalidation_checks,
                "reactivations": policy.reactivations,
                "rejected_suspended": policy.rejected_suspended,
                "active_hits": policy.active_hits,
            }
        )
    agg = {}
    for arm, items in rows.items():
        n = sum(x["requests"] for x in items)
        skipped = sum(x["skipped"] for x in items)
        wrong = sum(x["wrong"] for x in items)
        dep_stale = sum(x["dep_stale"] for x in items)
        agg[arm] = {
            "requests": n,
            "skipped": skipped,
            "skip_rate": skipped / n,
            "wrong": wrong,
            "wrong_rate": wrong / n,
            "dep_stale": dep_stale,
            "correct_skips": skipped - wrong,
            "correct_skip_rate": (skipped - wrong) / n,
        }
    for arm in ("suspend",):
        for key in ("revalidation_checks", "reactivations", "rejected_suspended", "active_hits"):
            agg[arm][key] = sum(x[key] for x in rows[arm])
    out = {"seeds": seeds, "tool_mode": "metric", "rows": rows, "aggregate": agg}
    print(json.dumps(out, indent=2, ensure_ascii=False))
    out_name = os.environ.get("M3B_OUT", "evaluation.json")
    out_path = os.path.join(os.path.dirname(__file__), "..", "results", out_name)
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as fh:
        json.dump(out, fh, indent=2, ensure_ascii=False)
        fh.write("\n")


if __name__ == "__main__":
    main()
