#!/usr/bin/env python
"""Resume candidate-pool generation after an interrupted prepare.py run.

The FTS index is already built; this script validates it, drops only a partial
trailing JSON line (if any), and appends the remaining sampled queries.
"""
import sys, os, json, re, sqlite3, hashlib, unicodedata, time
from collections import defaultdict
import pyarrow.parquet as pq  # pip install pyarrow
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
DATA = os.path.join(ROOT, 'data'); OUT = os.path.join(ROOT, 'results')
STOP = json.load(open(os.path.join(ROOT, 'src', 'stopwords.json'), encoding='utf-8'))
STOP_CHARS = set(STOP['stop_chars']); STOP_BIGRAMS = set(STOP['stop_bigrams']); STOP_ASCII = set(STOP['stop_ascii'])
TOKEN_RE = re.compile(r'[\u3400-\u9fff]+|[a-z0-9]+'); HTML_RE = re.compile(r'<[^>]*>')
def norm(s): return unicodedata.normalize('NFKC', HTML_RE.sub(' ', s or '')).lower()
def tokens(s):
    out = []
    for m in TOKEN_RE.finditer(norm(s)):
        x = m.group(0)
        if x[0].isascii():
            if x not in STOP_ASCII: out.append(x)
        elif len(x) == 1:
            if x not in STOP_CHARS: out.append(x)
        else:
            for i in range(len(x) - 1):
                b = x[i:i+2]
                if b in STOP_BIGRAMS or (b[0] in STOP_CHARS and b[1] in STOP_CHARS): continue
                out.append(b)
    return out
def split_of(qid):
    h = hashlib.sha256(('split:' + str(qid)).encode()).hexdigest()[:8]
    return 'calibration' if int(h, 16) % 5 == 0 else 'test'
def qhash(qid): return int(hashlib.sha256(qid.encode()).hexdigest()[:8], 16)
def load(p): return pq.read_table(p).to_pylist()
corpus = load(os.path.join(DATA, 't2-corpus.parquet')); queries = load(os.path.join(DATA, 't2-queries.parquet')); qrels = load(os.path.join(DATA, 't2-qrels.parquet'))
corpus_ids = {str(x['_id']) for x in corpus}; qrel_map = defaultdict(list)
for x in qrels:
    pid = str(x['corpus-id'])
    if pid in corpus_ids and int(x['score']) > 0: qrel_map[str(x['query-id'])].append(pid)
valid = [(str(q['_id']), (q.get('text') or '').strip()) for q in queries if (q.get('text') or '').strip() and qrel_map.get(str(q['_id'])) and tokens((q.get('text') or '').strip())]
valid.sort(key=lambda x: (qhash(x[0]), x[0])); sample = valid[:3000]
db = sqlite3.connect(os.path.join(DATA, 't2.sqlite'))
n = db.execute('SELECT count(*) FROM docs').fetchone()[0]
print('db docs', n, 'sample', len(sample), flush=True)
if n != len(corpus):
    raise SystemExit('incomplete FTS index; rerun prepare.py')
out_path = os.path.join(OUT, 'chinese-candidates.jsonl')
existing = []; kept_lines = []
if os.path.exists(out_path):
    with open(out_path, encoding='utf-8') as f:
        for line in f:
            if not line.strip(): continue
            try:
                rec = json.loads(line); existing.append(rec); kept_lines.append(line)
            except Exception:
                print('dropping partial trailing line', flush=True)
with open(out_path, 'w', encoding='utf-8') as f:
    f.writelines(kept_lines)
done = {r['id'] for r in existing}
print('existing complete', len(existing), flush=True)
t0 = time.time(); qn = 0
with open(out_path, 'a', encoding='utf-8') as f:
    for qid, qt in sample:
        if qid in done: continue
        toks = []; seen = set()
        for t in tokens(qt):
            if t not in seen: seen.add(t); toks.append(t)
        match = ' OR '.join('"' + t.replace('"', '') + '"' for t in toks)
        rows = db.execute("SELECT id,title,text,bm25(docs, 0.0,0.0,0.0,2.0,1.0) AS s FROM docs WHERE docs MATCH ? ORDER BY s LIMIT 20", (match,)).fetchall()
        gold = sorted(set(qrel_map[qid])); pool_ids = {str(r[0]) for r in rows}; hit = len(set(gold) & pool_ids)
        rec = {'id': qid, 'question': qt, 'split': split_of(qid), 'qrels': gold, 'pool_recall20': hit / len(gold) if gold else 0.0, 'pool': [{'id': str(r[0]), 'title': r[1] or '', 'text': r[2] or ''} for r in rows]}
        f.write(json.dumps(rec, ensure_ascii=False) + '\n'); qn += 1
        if qn % 100 == 0: print('appended', qn, 'elapsed', round(time.time()-t0,1), flush=True)
allrecs = []
with open(out_path, encoding='utf-8') as f:
    for line in f:
        if line.strip(): allrecs.append(json.loads(line))
summary = {'corpus_rows': len(corpus), 'query_rows': len(queries), 'qrel_rows': len(qrels), 'valid_queries': len(valid), 'sample_n': len(allrecs), 'calibration_n': sum(r['split']=='calibration' for r in allrecs), 'test_n': sum(r['split']=='test' for r in allrecs), 'pool_top_k': 20, 'pool_recall20_micro': sum(r['pool_recall20'] * len(r['qrels']) for r in allrecs) / sum(len(r['qrels']) for r in allrecs), 'pool_recall20_macro': sum(r['pool_recall20'] for r in allrecs)/len(allrecs), 'note': 'Candidate pool generated only by full-corpus FTS5 bigram BM25; qrels never used in ranking.'}
json.dump(summary, open(os.path.join(OUT, 'chinese-prepare-summary.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print(json.dumps(summary), flush=True)
