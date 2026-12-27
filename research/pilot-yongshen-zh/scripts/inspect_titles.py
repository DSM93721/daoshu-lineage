#!/usr/bin/env python
"""Record the title-field audit that invalidated the preregistered anchor gate."""
import sys, os, json
import pyarrow.parquet as pq  # pip install pyarrow
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
rows = pq.read_table(os.path.join(ROOT, 'data', 't2-corpus.parquet')).to_pylist()
nonempty = sum(bool((r.get('title') or '').strip()) for r in rows)
out = {
    'corpus_rows': len(rows),
    'nonempty_title_rows': nonempty,
    'empty_title_rows': len(rows) - nonempty,
    'interpretation': 'The MTEB T2Retrieval corpus has no non-empty title fields. The preregistered title-substring/title-coverage anchor selector therefore cannot fire; anchored arms degenerate to their base arms.',
}
os.makedirs(os.path.join(ROOT, 'results'), exist_ok=True)
json.dump(out, open(os.path.join(ROOT, 'results', 'chinese-title-audit.json'), 'w'), indent=2)
print(json.dumps(out))
