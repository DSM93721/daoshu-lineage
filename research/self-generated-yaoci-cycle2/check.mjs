// Cycle-02 checks: second self-generated case, diversity, and blind readback.
// Pass/fail is mechanical; it does not validate prediction or Zhouyi meaning.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(here, rel), 'utf8'));
const v1 = readJson('../self-generated-yaoci/hexagram.json');
const v2 = readJson('hexagram-v2.json');
const trace = readJson('../self-generated-yaoci/evidence/generation-trace.json');
const blind = readJson('evidence/blind-test-result.json');
const key = readJson('BLIND-KEY.json');
const promptHashes = readJson('evidence/blind-prompt-hashes.json');
const interp = fs.readFileSync(path.join(here, 'INTERPRETATION-v2.md'), 'utf8');
const rows = fs.readFileSync(path.join(here, 'assertions.jsonl'), 'utf8').trim().split(/\r?\n/).map((line) => JSON.parse(line));
const seed = 'self-goal-yaoci-gen-2026-12-28-v2';
const sha = createHash('sha256').update(seed).digest('hex');
const bits = [...Buffer.from(sha, 'hex')].slice(0, 18).map((b) => b & 1);
const values = [];
for (let i = 0; i < 6; i++) values.push(bits.slice(i * 3, i * 3 + 3).reduce((s, b) => s + (b ? 3 : 2), 0));
const t2 = trace.cases.find((c) => c.id === 'v2');
const actionWords = ['作', '持', '守', '舍', '从', '受', '退', '复', '取', '定', '归'];
const constraintWords = ['名', '序', '界', '分', '位', '中', '节', '盈', '始'];
const actionOk = v2.lines.map((l) => actionWords.some((w) => l.text.includes(w)));
const constraintOk = v2.lines.map((l) => constraintWords.some((w) => l.text.includes(w)));
const allTexts = [...v1.lines.map((l) => l.text), ...v2.lines.map((l) => l.text)];
const score = (id) => {
  const answers = blind.raw_answer?.[id] || {};
  const labels = key[id].labels;
  const correct = Object.keys(labels).filter((letter) => answers[letter] === labels[letter]).length;
  const actual = new Set(answers.changing || []);
  const expected = new Set(key[id].changing);
  const changingExact = actual.size === expected.size && [...expected].every((x) => actual.has(x));
  return { correct, total: 6, changingExact, changing: [...actual], expected: [...expected] };
};
const s1 = score('v1');
const s2 = score('v2');
const hashFile = (f) => createHash('sha256').update(fs.readFileSync(path.join(here, f))).digest('hex');
const checks = {
  C1: { verdict: bits.join('') === '100110100010000111' && values.join(',') === '7,8,7,7,6,9' && t2 && t2.bits === bits.join('') && t2.lines.map((l) => l.value).join(',') === values.join(',') ? 'SUPPORTED' : 'FALSIFIED', detail: `bits=${bits.join('')}; values=${values.join(',')}` },
  C2: { verdict: JSON.stringify(v2.values) === JSON.stringify(values) && v2.lines.map((l) => l.label).join(',') === '初九,六二,九三,九四,六五,上九' && v2.before.join('') === '阳阴阳阳阴阳' && v2.after.join('') === '阳阴阳阳阳阴' && v2.changing.join(',') === '六五,上九' && v2.changedLines.length === 2 ? 'SUPPORTED' : 'FALSIFIED', detail: `labels=${v2.lines.map((l) => l.label).join(',')}; changing=${v2.changing.join(',')}` },
  C3: { verdict: v2.lines.every((l) => l.label && l.text.trim()) && actionOk.every(Boolean) && constraintOk.every(Boolean) && v2.changedLines.length === 2 && v2.changedLines.every((l) => l.text.trim()) ? 'SUPPORTED' : 'FALSIFIED', detail: `action=${actionOk.filter(Boolean).length}/6; constraint=${constraintOk.filter(Boolean).length}/6; changedLines=${v2.changedLines.length}` },
  C4: { verdict: JSON.stringify(v1.values) !== JSON.stringify(v2.values) && new Set(allTexts).size === allTexts.length ? 'SUPPORTED' : 'FALSIFIED', detail: `v1=${v1.values.join(',')}; v2=${v2.values.join(',')}; unique=${new Set(allTexts).size}/12` },
  C5: { verdict: s1.correct >= 5 && s1.changingExact ? 'SUPPORTED' : 'FALSIFIED', detail: `labels=${s1.correct}/6; changing=${s1.changing.join(',')} expected=${s1.expected.join(',')}` },
  C6: { verdict: s2.correct >= 5 && s2.changingExact ? 'SUPPORTED' : 'FALSIFIED', detail: `labels=${s2.correct}/6; changing=${s2.changing.join(',')} expected=${s2.expected.join(',')}` },
  C7: { verdict: ['初九', '六二', '九三', '九四', '六五', '上九', '四阳二阴', '五阳一阴', '变', '自解释', '不是《周易》原义'].every((s) => interp.includes(s)) ? 'SUPPORTED' : 'FALSIFIED', detail: 'INTERPRETATION-v2.md 覆盖六爻与结构/边界标记。' },
  C8: { verdict: promptHashes['blind-v1.md'] === hashFile('blind-v1.md') && promptHashes['blind-v2.md'] === hashFile('blind-v2.md') ? 'SUPPORTED' : 'FALSIFIED', detail: '盲读输入哈希与 pre-read 记录一致。' },
};
const results = rows.map((a) => ({ ...a, ...(checks[a.id] || { verdict: 'NOT_RUN', detail: '' }) }));
const out = {
  schema: 'daoshu.self-generated-yaoci-cycle2-check/v1',
  generatedAt: new Date().toISOString(),
  assertions: rows.length,
  supported: results.filter((r) => r.verdict === 'SUPPORTED').length,
  falsified: results.filter((r) => r.verdict === 'FALSIFIED').length,
  results,
  blind_score: { v1: s1, v2: s2 },
  boundary: '程序/文本合约与盲读编码测试；不是预测、历史应验或《周易》原义。',
};
if (!process.argv.includes('--no-write')) fs.writeFileSync(path.join(here, 'evidence', 'check-result.json'), JSON.stringify(out, null, 2) + '\n');
for (const r of results) console.log(`${r.id} ${r.verdict} ${r.detail}`);
console.log(JSON.stringify({ assertions: out.assertions, supported: out.supported, falsified: out.falsified, output: 'evidence/check-result.json' }, null, 2));
process.exit(out.falsified === 0 ? 0 : 2);
