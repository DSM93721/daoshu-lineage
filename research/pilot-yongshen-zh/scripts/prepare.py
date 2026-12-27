#!/usr/bin/env python
"""Build a frozen Chinese retrieval candidate pool for the T2Retrieval pilot.

Input (not committed): t2-corpus.parquet, t2-queries.parquet, t2-qrels.parquet.
The SQLite FTS5 index uses overlapping CJK character bigrams, a deterministic
tokenisation that works without a Chinese NER/segmentation package. It is used
only to produce the top-20 candidate pool; all rerankers operate on that pool.
"""
import sys, os, json, re, sqlite3, hashlib, unicodedata, time
from collections import defaultdict
import pyarrow.parquet as pq  # pip install pyarrow

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
DATA = os.path.join(ROOT, 'data')
OUT = os.path.join(ROOT, 'results')
os.makedirs(DATA, exist_ok=True)
os.makedirs(OUT, exist_ok=True)
STOP = json.load(open(os.path.join(ROOT, 'src', 'stopwords.json'), encoding='utf-8'))
STOP_CHARS = set(STOP['stop_chars'])
STOP_BIGRAMS = set(STOP['stop_bigrams'])
STOP_ASCII = set(STOP['stop_ascii'])
TOKEN_RE = re.compile(r'[\u3400-\u9fff]+|[a-z0-9]+')
HTML_RE = re.compile(r'<[^>]*>')

def norm(s):
    return unicodedata.normalize('NFKC', HTML_RE.sub(' ', s or '')).lower()

def tokens(s):
    out = []
    for m in TOKEN_RE.finditer(norm(s)):
        x = m.group(0)
        if x[0].isascii():
            if x not in STOP_ASCII:
                out.append(x)
        elif len(x) == 1:
            if x not in STOP_CHARS:
                out.append(x)
        else:
            for i in range(len(x) - 1):
                b = x[i:i+2]
                if b in STOP_BIGRAMS or (b[0] in STOP_CHARS and b[1] in STOP_CHARS):
                    continue
                out.append(b)
    return out

def tok_string(s):
    return ' '.join(tokens(s))

def split_of(qid):
    h = hashlib.sha256(('split:' + str(qid)).encode()).hexdigest()[:8]
    return 'calibration' if int(h, 16) % 5 == 0 else 'test'

def load(path):
    return pq.read_table(path).to_pylist()

corpus_path = os.path.join(DATA, 't2-corpus.parquet')
queries_path = os.path.join(DATA, 't2-queries.parquet')
qrels_path = os.path.join(DATA, 't2-qrels.parquet')
for p in (corpus_path, queries_path, qrels_path):
    if not os.path.exists(p):
        raise SystemExit(f'missing {p}; see README for download URLs')

print('loading parquet...', flush=True)
corpus = load(corpus_path)
queries = load(queries_path)
qrels = load(qrels_path)
corpus_ids = {str(x['_id']) for x in corpus}
qrel_map = defaultdict(list)
for x in qrels:
    pid = str(x['corpus-id'])
    if pid in corpus_ids and int(x['score']) > 0:
        qrel_map[str(x['query-id'])].append(pid)
valid = []
for q in queries:
    qid = str(q['_id'])
    qt = (q.get('text') or '').strip()
    if qt and qrel_map.get(qid) and tokens(qt):
        valid.append((qid, qt))
print('valid queries', len(valid), 'corpus', len(corpus), flush=True)

def qhash(qid):
    return int(hashlib.sha256(qid.encode()).hexdigest()[:8], 16)
valid.sort(key=lambda x: (qhash(x[0]), x[0]))
SAMPLE = 3000
sample = valid[:SAMPLE]
print('sample', len(sample), 'calibration', sum(split_of(q) == 'calibration' for q, _ in sample), flush=True)

db_path = os.path.join(DATA, 't2.sqlite')
if os.path.exists(db_path):
    os.remove(db_path)
db = sqlite3.connect(db_path)
# The index is a disposable, hash-pinned build artifact; disabling crash safety
# cuts build time substantially without affecting ranking output.
db.execute('PRAGMA journal_mode=OFF')
db.execute('PRAGMA synchronous=OFF')
db.execute('PRAGMA temp_store=MEMORY')
db.execute('PRAGMA cache_size=-200000')
db.execute("CREATE VIRTUAL TABLE docs USING fts5(id UNINDEXED, title UNINDEXED, text UNINDEXED, title_tok, text_tok, tokenize='unicode61')")
t0 = time.time()
batch = []
for k, row in enumerate(corpus, 1):
    batch.append((str(row['_id']), row.get('title') or '', row.get('text') or '', tok_string(row.get('title') or ''), tok_string(row.get('text') or '')))
    if len(batch) >= 2000:
        db.executemany('INSERT INTO docs(id,title,text,title_tok,text_tok) VALUES (?,?,?,?,?)', batch)
        batch.clear()
    if k % 20000 == 0:
        print('indexed', k, 'elapsed', round(time.time() - t0, 1), flush=True)
if batch:
    db.executemany('INSERT INTO docs(id,title,text,title_tok,text_tok) VALUES (?,?,?,?,?)', batch)
db.commit()
print('index built', round(time.time() - t0, 1), flush=True)

out_path = os.path.join(OUT, 'chinese-candidates.jsonl')
pool_hits = 0
pool_total = 0
zero_pool = 0
with open(out_path, 'w', encoding='utf-8') as f:
    for n, (qid, qt) in enumerate(sample, 1):
        toks = []
        seen = set()
        for t in tokens(qt):
            if t not in seen:
                seen.add(t)
                toks.append(t)
        match = ' OR '.join('"' + t.replace('"', '') + '"' for t in toks)
        rows = db.execute(
            "SELECT id,title,text,bm25(docs, 0.0,0.0,0.0,2.0,1.0) AS s FROM docs WHERE docs MATCH ? ORDER BY s LIMIT 20",
            (match,),
        ).fetchall()
        if not rows:
            zero_pool += 1
        pool_ids = {str(r[0]) for r in rows}
        gold = sorted(set(qrel_map[qid]))
        hit = len(set(gold) & pool_ids)
        pool_hits += hit
        pool_total += len(gold)
        rec = {
            'id': qid,
            'question': qt,
            'split': split_of(qid),
            'qrels': gold,
            'pool_recall20': hit / len(gold) if gold else 0.0,
            'pool': [{'id': str(r[0]), 'title': r[1] or '', 'text': r[2] or ''} for r in rows],
        }
        f.write(json.dumps(rec, ensure_ascii=False) + '\n')
        if n % 500 == 0:
            print('pools', n, 'elapsed', round(time.time() - t0, 1), flush=True)
summary = {
    'corpus_rows': len(corpus), 'query_rows': len(queries), 'qrel_rows': len(qrels),
    'valid_queries': len(valid), 'sample_n': len(sample),
    'calibration_n': sum(split_of(q) == 'calibration' for q, _ in sample),
    'test_n': sum(split_of(q) == 'test' for q, _ in sample),
    'pool_top_k': 20, 'zero_pool_queries': zero_pool,
    'pool_recall20_micro': pool_hits / pool_total if pool_total else 0.0,
    'note': 'Candidate pool generated only by full-corpus FTS5 bigram BM25; qrels never used in ranking.',
}
json.dump(summary, open(os.path.join(OUT, 'chinese-prepare-summary.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print(json.dumps(summary), flush=True)
db.close()
