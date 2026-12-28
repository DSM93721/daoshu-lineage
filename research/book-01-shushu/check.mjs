// BOOK-01 deterministic checks: fixed casts, eight-line coverage, writing
// contract, 18 frozen panel files, book assembly, boundaries and governance.
// It does not test predictive validity or external truth.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (rel) => fs.readFileSync(path.join(here, rel), 'utf8');
const readJson = (rel) => JSON.parse(read(rel));
const sha256 = (data) => createHash('sha256').update(data).digest('hex');
const spec = readJson('cases.json');
const casts = readJson('evidence/casts.json');
const book = readJson('book.json');
const bookMd = read('BOOK.md');
const conclusionMd = read('CONCLUSION.md');
const prereg = read('PREREGISTRATION.md');
const fa = read('FA.md');
const readme = read('README.md');
const rows = read('assertions.jsonl').trim().split(/\r?\n/).map((x) => JSON.parse(x));
const panelHashes = readJson('evidence/panel-hashes.json');
const roles = ['xiang', 'xingduan', 'fandu'];
const posName = ['初', '二', '三', '四', '五', '上'];

const typeOf = (v) => v === 6 ? '老阴' : v === 7 ? '少阳' : v === 8 ? '少阴' : '老阳';
const labelOf = (v, pos) => {
  const isYang = v === 7 || v === 9;
  if (pos === 1) return isYang ? '初九' : '初六';
  if (pos === 6) return isYang ? '上九' : '上六';
  return `${isYang ? '九' : '六'}${posName[pos - 1]}`;
};
function recompute(seed) {
  const s = createHash('sha256').update(seed).digest('hex');
  const bytes = [...Buffer.from(s, 'hex')].slice(0, 18);
  const bits = bytes.map((b) => b & 1);
  const lines = [];
  for (let i = 0; i < 6; i++) {
    const coinBits = bits.slice(i * 3, i * 3 + 3);
    const coins = coinBits.map((b) => b ? 3 : 2);
    const value = coins.reduce((a, b) => a + b, 0);
    const yinYang = value === 6 || value === 8 ? '阴' : '阳';
    const changing = value === 6 || value === 9;
    const changedYinYang = changing ? (yinYang === '阴' ? '阳' : '阴') : yinYang;
    const changedValue = value === 6 ? 7 : value === 9 ? 8 : value;
    lines.push({
      position: i + 1,
      coinBits,
      coins,
      value,
      type: typeOf(value),
      yinYang,
      changing,
      label: labelOf(value, i + 1),
      changedYinYang,
      afterLabel: labelOf(changedValue, i + 1),
      changeDirection: value === 6 ? '由阴变阳' : value === 9 ? '由阳变阴' : null,
    });
  }
  const count = (sym) => lines.filter((l) => l.yinYang === sym).length;
  const countAfter = (sym) => lines.filter((l) => l.changedYinYang === sym).length;
  return {
    sha256: s, bytes, bits: bits.join(''),
    values: lines.map((l) => l.value), labels: lines.map((l) => l.label),
    before: lines.map((l) => l.yinYang), after: lines.map((l) => l.changedYinYang),
    afterLabels: lines.map((l) => l.afterLabel),
    changing: lines.filter((l) => l.changing).map((l) => l.label),
    changingAfterLabels: lines.filter((l) => l.changing).map((l) => l.afterLabel),
    changingCount: lines.filter((l) => l.changing).length,
    counts: { beforeYang: count('阳'), beforeYin: count('阴'), afterYang: countAfter('阳'), afterYin: countAfter('阴') },
    lines,
  };
}

const n = Math.min(spec.cases.length, casts.cases.length, book.cases.length);
const d1Problems = [];
if (spec.cases.length !== 3 || casts.cases.length !== 3 || book.cases.length !== 3) d1Problems.push('each of cases.json, casts.json and book.json must contain exactly three cases');
const rowIds = rows.map((r) => r.id).sort().join(',');
if (rows.length !== 8 || rowIds !== 'D1,D2,D3,D4,D5,D6,D7,D8') d1Problems.push(`assertions must be exactly D1-D8 (got ${rowIds || 'none'})`);
for (let i = 0; i < n; i++) {
  const s = spec.cases[i], c = casts.cases[i], b = book.cases[i];
  const rec = recompute(s.seed);
  if (s.id !== c.id || s.id !== b.id) d1Problems.push(`${s.id} case order/id mismatch`);
  if (s.title !== c.title || s.title !== b.title) d1Problems.push(`${s.id} title mismatch`);
  if (s.question !== c.question || s.question !== b.question) d1Problems.push(`${s.id} question mismatch`);
  if (s.seed !== c.seed || s.seed !== b.seed) d1Problems.push(`${s.id} seed mismatch`);
  if (!prereg.includes(s.seed)) d1Problems.push(`${s.id} seed not in PREREGISTRATION`);
  if (!prereg.includes(s.question)) d1Problems.push(`${s.id} question not in PREREGISTRATION`);
  for (const key of ['sha256', 'bits', 'values', 'labels', 'before', 'after', 'afterLabels', 'changing', 'changingAfterLabels', 'changingCount', 'counts', 'bytes', 'lines']) {
    if (JSON.stringify(c[key]) !== JSON.stringify(rec[key])) d1Problems.push(`${s.id} ${key} mismatch`);
  }
}
const d1 = { verdict: d1Problems.length === 0 ? 'SUPPORTED' : 'FALSIFIED', detail: d1Problems.length ? d1Problems.join('; ') : 'three fixed seeds recomputed; SHA/bits/values/labels/changing/counts/lines match cases.json, casts.json, book.json and PREREGISTRATION.md' };

const d2Problems = [];
for (let i = 0; i < n; i++) {
  const c = casts.cases[i], b = book.cases[i];
  if (!b.name?.trim() || !b.changedName?.trim()) d2Problems.push(`${b.id} missing name`);
  if (b.lines.length !== 6) d2Problems.push(`${b.id} lines != 6`);
  b.lines.forEach((l, j) => {
    const cl = c.lines[j];
    if (!cl || l.position !== cl.position || l.label !== cl.label || l.value !== cl.value || l.type !== cl.type || l.changing !== cl.changing) d2Problems.push(`${b.id} line ${j + 1} mismatch`);
  });
  const expectedPositions = c.lines.filter((l) => l.changing).map((l) => l.position);
  const actualPositions = b.changedLines.map((x) => x.position);
  if (new Set(actualPositions).size !== actualPositions.length) d2Problems.push(`${b.id} changed positions not unique`);
  if (JSON.stringify([...actualPositions].sort((a, b) => a - b)) !== JSON.stringify(expectedPositions)) d2Problems.push(`${b.id} changed positions not exact coverage`);
  for (const x of b.changedLines) {
    const src = c.lines[x.position - 1];
    if (!src || !src.changing || x.sourceLabel !== src.label || x.label !== src.afterLabel || x.direction !== src.changeDirection) d2Problems.push(`${b.id} changed line ${x.position} mismatch`);
  }
}
const d2 = { verdict: d2Problems.length === 0 ? 'SUPPORTED' : 'FALSIFIED', detail: d2Problems.length ? d2Problems.join('; ') : 'all 18 original lines and all 6 changed lines match casts; exact changed-position coverage' };

const d3Problems = [];
for (const b of book.cases) {
  if (!b.hexagramText?.startsWith(`${b.name}：`)) d3Problems.push(`${b.id} hexagramText name prefix`);
  if (!b.changedHexagramText?.startsWith(`${b.changedName}：`)) d3Problems.push(`${b.id} changedHexagramText name prefix`);
  if ([...b.hexagramText].length < 20 || [...b.changedHexagramText].length < 20) d3Problems.push(`${b.id} hexagram text too short`);
  if (new Set(b.lines.map((l) => l.text)).size !== 6) d3Problems.push(`${b.id} original line texts not unique`);
  for (const l of b.lines) {
    if (!l.text?.startsWith(`${l.label}：`)) d3Problems.push(`${b.id} ${l.label} lacks label prefix`);
    if ([...l.text].length < 12) d3Problems.push(`${b.id} ${l.label} too short`);
  }
  for (const x of b.changedLines) {
    const header = `${x.label}（变后；${x.sourceLabel}${x.direction}）：`;
    if (!x.text?.startsWith(header)) d3Problems.push(`${b.id} changed ${x.label} lacks header ${header}`);
    if ([...x.text].length < 20) d3Problems.push(`${b.id} changed ${x.label} too short`);
  }
}
const d3 = { verdict: d3Problems.length === 0 ? 'SUPPORTED' : 'FALSIFIED', detail: d3Problems.length ? d3Problems.join('; ') : 'three cases: both hexagram texts, 18 unique labelled line texts, 6 changed-line texts with post label + direction' };

const d4Problems = [];
let panelCount = 0;
for (const c of spec.cases) {
  for (const round of [1, 2]) {
    for (const role of roles) {
      const rel = `panels/${c.id}-round${round}-${role}.md`;
      const abs = path.join(here, rel);
      if (!fs.existsSync(abs)) { d4Problems.push(`${rel} missing`); continue; }
      const text = read(rel).trim();
      panelCount++;
      if ([...text].length < 200) d4Problems.push(`${rel} too short (${[...text].length})`);
    }
  }
}
const d4 = { verdict: d4Problems.length === 0 && panelCount === 18 ? 'SUPPORTED' : 'FALSIFIED', detail: d4Problems.length ? d4Problems.join('; ') : `18/18 panel files exist; all nonempty and >=200 chars (3 cases x 3 roles x 2 rounds)` };

const d5Problems = [];
for (const b of book.cases) {
  const v = b.verdict;
  if (!v?.main?.startsWith('本门断：')) d5Problems.push(`${b.id} main lacks 本门断 prefix`);
  if ([...v.main].length < 20) d5Problems.push(`${b.id} main too short`);
  if (v.main.includes('可能') || v.main.includes('或许')) d5Problems.push(`${b.id} main not decisive enough`);
  for (const key of ['actions', 'limits']) {
    if (!Array.isArray(v[key]) || v[key].length < 2 || v[key].length > 4) d5Problems.push(`${b.id} ${key} must have 2-4 items`);
    else if (v[key].some((s) => !String(s).trim())) d5Problems.push(`${b.id} ${key} has empty item`);
  }
  if (!Array.isArray(v.change) || v.change.length < 1) d5Problems.push(`${b.id} change must have at least one item`);
  else if (v.change.some((s) => !String(s).trim())) d5Problems.push(`${b.id} change has empty item`);
  if (!v.dissent || [...v.dissent].length < 20 || !v.dissent.includes('反读')) d5Problems.push(`${b.id} missing dissent/反读`);
  if (!b.adopted || [...b.adopted].length < 20) d5Problems.push(`${b.id} missing adopted record`);
  if (!b.preserved || [...b.preserved].length < 10) d5Problems.push(`${b.id} missing preserved record`);
}
const d5 = { verdict: d5Problems.length === 0 ? 'SUPPORTED' : 'FALSIFIED', detail: d5Problems.length ? d5Problems.join('; ') : 'three cases: affirmative main + 2-4 actions/limits + >=1 nonempty change items + dissent + adopted/preserved' };

const d6Problems = [];
if (!['法卷提要', '读序', '断格', '六位'].every((x) => bookMd.includes(x))) d6Problems.push('BOOK.md missing method summary markers');
for (const b of book.cases) {
  const allPieces = [b.id, b.title, b.name, b.changedName, ...b.lines.map((l) => l.text), ...b.changedLines.map((x) => x.text), b.verdict.main,
    ...b.verdict.actions, ...b.verdict.limits, ...b.verdict.change, b.verdict.dissent, b.adopted, b.preserved];
  for (const piece of allPieces) {
    if (!bookMd.includes(piece)) d6Problems.push(`BOOK.md missing ${b.id} item: ${piece.slice(0, 16)}`);
  }
  const caseMd = read(`cases/${b.id}.md`);
  for (const piece of allPieces) if (!caseMd.includes(piece)) d6Problems.push(`cases/${b.id}.md missing item: ${piece.slice(0, 16)}`);
  for (const round of [1, 2]) for (const role of roles) {
    const link = `../panels/${b.id}-round${round}-${role}.md`;
    if (!caseMd.includes(link)) d6Problems.push(`cases/${b.id}.md missing link ${link}`);
  }
}
for (const p of book.conclusion.principles) {
  if (!conclusionMd.includes(p.title) || !conclusionMd.includes(p.text)) d6Problems.push(`CONCLUSION missing ${p.title}`);
}
if (!conclusionMd.includes(book.conclusion.summary)) d6Problems.push('CONCLUSION missing summary');
const d6 = { verdict: d6Problems.length === 0 ? 'SUPPORTED' : 'FALSIFIED', detail: d6Problems.length ? d6Problems.join('; ') : 'BOOK/case files cover full texts, all verdict fields, adopted/preserved, 6 panel links + method summary; CONCLUSION has 3 principles + summary' };

const d7Problems = [];
for (const [name, text] of [['BOOK.md', bookMd], ['README.md', readme]]) {
  if (!text.includes('不是《周易》原义')) d7Problems.push(`${name} missing 不是《周易》原义`);
  if (!text.includes('不是预测')) d7Problems.push(`${name} missing 不是预测`);
}
if (!fa.includes('本门') || !fa.includes('主编')) d7Problems.push('FA.md missing 本门/主编 signature boundary');
const d7 = { verdict: d7Problems.length === 0 ? 'SUPPORTED' : 'FALSIFIED', detail: d7Problems.length ? d7Problems.join('; ') : 'BOOK/README carry both boundary phrases; FA states 本门 + 主编 signature' };

const d8Problems = [];
for (const phrase of ['取象者', '行断者', '反读者', '第二轮', '不投票', '主编写定']) {
  if (!prereg.includes(phrase)) d8Problems.push(`PREREGISTRATION missing ${phrase}`);
}
if (!book.editor?.trim()) d8Problems.push('book.json editor empty');
for (const c of spec.cases) {
  const caseMd = read(`cases/${c.id}.md`);
  for (const round of [1, 2]) for (const role of roles) {
    const rel = `panels/${c.id}-round${round}-${role}.md`;
    const expected = panelHashes[rel];
    if (!expected) { d8Problems.push(`${rel} missing from panel-hashes`); continue; }
    if (sha256(fs.readFileSync(path.join(here, rel))) !== expected) d8Problems.push(`${rel} hash changed`);
    if (!caseMd.includes(`../${rel}`)) d8Problems.push(`${c.id} case does not cite ${rel}`);
  }
}
const d8 = { verdict: d8Problems.length === 0 ? 'SUPPORTED' : 'FALSIFIED', detail: d8Problems.length ? d8Problems.join('; ') : `governance markers present; editor=${book.editor}; 18/18 panel hashes unchanged and cited in case files` };

const checks = { D1: d1, D2: d2, D3: d3, D4: d4, D5: d5, D6: d6, D7: d7, D8: d8 };
const results = rows.map((a) => ({ ...a, ...(checks[a.id] || { verdict: 'NOT_RUN', detail: '' }) }));
const out = {
  schema: 'daoshu.book-01-shushu-check/v1',
  generatedAt: new Date().toISOString(),
  book: book.book,
  volume: book.volume,
  assertions: rows.length,
  supported: results.filter((r) => r.verdict === 'SUPPORTED').length,
  falsified: results.filter((r) => r.verdict === 'FALSIFIED').length,
  cases: book.cases.length,
  panel_files: panelCount,
  results,
  boundary: '本门样卷的种子/结构/文本/审议记录/汇编与边界检查；不是预测、历史应验、《周易》原义、外部真理或 H-CF 证据。',
};
if (!process.argv.includes('--no-write')) fs.writeFileSync(path.join(here, 'evidence/check-result.json'), JSON.stringify(out, null, 2) + '\n');
for (const r of results) console.log(`${r.id} ${r.verdict} ${r.detail}`);
console.log(JSON.stringify({ assertions: out.assertions, supported: out.supported, falsified: out.falsified, cases: out.cases, panel_files: out.panel_files, output: 'evidence/check-result.json' }, null, 2));
process.exit(out.falsified === 0 ? 0 : 2);
