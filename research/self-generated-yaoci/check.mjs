// Deterministic checks for the self-generated six-line text practice.
// It verifies procedure/text consistency and novelty against the earlier sample;
// it does not verify divinatory truth, history, or prediction.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(here, rel), 'utf8'));
const trace = readJson('evidence/generation-trace.json');
const hex = readJson('hexagram.json');
const rows = fs.readFileSync(path.join(here, 'assertions.jsonl'), 'utf8').trim().split(/\r?\n/).map((line) => JSON.parse(line));
const interp = fs.readFileSync(path.join(here, 'INTERPRETATION.md'), 'utf8');
const labelOf = (value, position) => {
  if (value === 7 || value === 9) return position === 1 ? '初九' : position === 6 ? '上九' : `九${['', '二', '三', '四', '五'][position - 1]}`;
  return position === 1 ? '初六' : position === 6 ? '上六' : `六${['', '二', '三', '四', '五'][position - 1]}`;
};
const typeOf = (v) => v === 6 ? '老阴' : v === 7 ? '少阳' : v === 8 ? '少阴' : '老阳';
function recompute(seed) {
  const sha256 = createHash('sha256').update(seed).digest('hex');
  const bits = [...Buffer.from(sha256, 'hex')].slice(0, 18).map((b) => b & 1);
  const lines = [];
  for (let i = 0; i < 6; i++) {
    const coinBits = bits.slice(i * 3, i * 3 + 3);
    const coins = coinBits.map((b) => b ? 3 : 2);
    const value = coins.reduce((s, x) => s + x, 0);
    lines.push({ position: i + 1, label: labelOf(value, i + 1), value, type: typeOf(value), changing: value === 6 || value === 9 });
  }
  return { sha256, bits: bits.join(''), values: lines.map((l) => l.value), labels: lines.map((l) => l.label), lines };
}
const v1 = recompute(trace.cases[0].seed);
const v2 = recompute(trace.cases[1].seed);
const t1 = trace.cases[0];
const t2 = trace.cases[1];
const norm = (s) => s.replace(/[\s，。；：、？！,.;:!?]/g, '');
const lcs = (a, b) => {
  let best = 0, row = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    const next = new Array(b.length + 1).fill(0);
    for (let j = 1; j <= b.length; j++) if (a[i - 1] === b[j - 1]) { next[j] = row[j - 1] + 1; best = Math.max(best, next[j]); }
    row = next;
  }
  return best;
};
const refFiles = ['../self-goal-yaoci/sources/cui-hexagram.txt', '../self-goal-yaoci/sources/zhouyi-weiji.txt'];
const reference = refFiles.flatMap((rel) => fs.readFileSync(path.join(here, rel), 'utf8').split(/\r?\n/).filter((l) => /^(初六|六二|六三|九四|九五|上六|九二|初九|六五|上九)：/.test(l)).map((l) => l.split('：').slice(1).join('：')));
const actionWords = ['作', '持', '守', '舍', '从', '受', '退', '复', '取', '定'];
const constraintWords = ['名', '序', '界', '分', '位', '中', '节', '盈', '始'];
const actionOk = hex.lines.map((l) => actionWords.some((w) => l.text.includes(w)));
const constraintOk = hex.lines.map((l) => constraintWords.some((w) => l.text.includes(w)));
const novelty = hex.lines.map((l) => {
  const a = norm(l.text);
  const best = Math.max(...reference.map((r) => lcs(a, norm(r))));
  return { label: l.label, exact: reference.some((r) => norm(r) === a), longestCommon: best };
});
const changed = t1.lines.filter((l) => l.changing).map((l) => l.label);
const diffPositions = t1.before.map((x, i) => x !== t1.after[i] ? i + 1 : 0).filter(Boolean);
const checks = {
  S1: { verdict: t1.bits === v1.bits && JSON.stringify(t1.lines.map((l) => l.value)) === JSON.stringify(v1.values) ? 'SUPPORTED' : 'FALSIFIED', detail: `bits=${v1.bits}; values=${v1.values.join(',')}` },
  S2: { verdict: hex.lines.every((l, i) => l.label === v1.labels[i] && l.value === v1.values[i] && l.type === v1.lines[i].type) ? 'SUPPORTED' : 'FALSIFIED', detail: v1.labels.join(',') },
  S3: { verdict: changed.length === 1 && changed[0] === '上九' && diffPositions.length === 1 && diffPositions[0] === 6 && t1.after[5] === '阴' && hex.changedLine.label === '上六' ? 'SUPPORTED' : 'FALSIFIED', detail: `changed=${changed.join(',')}; diff=${diffPositions.join(',')}; after6=${t1.after[5]}` },
  S4: { verdict: hex.lines.every((l) => l.label === labelOf(l.value, l.position) && l.text.trim().length > 0) && actionOk.every(Boolean) && constraintOk.every(Boolean) ? 'SUPPORTED' : 'FALSIFIED', detail: `action=${actionOk.filter(Boolean).length}/6; constraint=${constraintOk.filter(Boolean).length}/6` },
  S5: { verdict: (hex.lines[5].text.includes('变') || hex.lines[5].text.includes('反')) && hex.changedLine.label === '上六' && !!hex.changedLine.text.trim() ? 'SUPPORTED' : 'FALSIFIED', detail: `line6=${hex.lines[5].text}; changed=${hex.changedLine.label}` },
  S6: { verdict: novelty.every((n) => !n.exact && n.longestCommon < 10) ? 'SUPPORTED' : 'FALSIFIED', detail: JSON.stringify(novelty) },
  S7: { verdict: JSON.stringify(v1.values) !== JSON.stringify(v2.values) && JSON.stringify(t2.lines.map((l) => l.value)) === JSON.stringify(v2.values) ? 'SUPPORTED' : 'FALSIFIED', detail: `v1=${v1.values.join(',')}; v2=${v2.values.join(',')}` },
  S8: { verdict: ['初九', '九二', '六三', '六四', '六五', '上九', '两阳', '三阴', '变', '自解释', '不是《周易》原义'].every((s) => interp.includes(s)) ? 'SUPPORTED' : 'FALSIFIED', detail: 'INTERPRETATION.md 覆盖六个爻位标签与结构/边界标记。' },
};
const results = rows.map((a) => ({ ...a, ...(checks[a.id] || { verdict: 'NOT_RUN', detail: '' }) }));
const out = {
  schema: 'daoshu.self-generated-yaoci-check/v1',
  generatedAt: new Date().toISOString(),
  sourceFiles: ['evidence/generation-trace.json', 'hexagram.json', 'INTERPRETATION.md', 'assertions.jsonl'],
  assertions: rows.length,
  supported: results.filter((r) => r.verdict === 'SUPPORTED').length,
  falsified: results.filter((r) => r.verdict === 'FALSIFIED').length,
  results,
  boundary: '程序复现、标签一致、文本合约、变爻一致、自生成文本与对照组的新颖性、解释覆盖；不是预测、历史应验或《周易》原义。',
};
if (!process.argv.includes('--no-write')) fs.writeFileSync(path.join(here, 'evidence', 'check-result.json'), JSON.stringify(out, null, 2) + '\n');
for (const r of results) console.log(`${r.id} ${r.verdict} ${r.detail}`);
console.log(JSON.stringify({ assertions: out.assertions, supported: out.supported, falsified: out.falsified, output: 'evidence/check-result.json' }, null, 2));
process.exit(out.falsified === 0 ? 0 : 1);
