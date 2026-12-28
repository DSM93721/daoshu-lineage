// Deterministic checks for the self-goal line-text practice. The checks only
// establish what the quoted text contains/orders; they do not establish history,
// prediction validity, or the truth of H-CF.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const readLines = (name) => fs.readFileSync(path.join(here, 'sources', name), 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean);
const t = readLines('tuibeitu-60.txt');
const c = readLines('cui-hexagram.txt');
const w = readLines('zhouyi-weiji.txt');
const variants = JSON.parse(fs.readFileSync(path.join(here, 'sources', 'variants.json'), 'utf8'));
const cuiLines = c.filter((line) => /^(初六|六二|六三|九四|九五|上六)：/.test(line));
const disturbance = cuiLines.filter((line) => /(亂|嗟|涕洟)/.test(line));
const variantTexts = (variants.variants || []).map((v) => v.text);
const checks = {
  A1: {
    verdict: ['無始無終', '終者自終', '始者自始'].every((s) => t.slice(3, 5).join('').includes(s)) ? 'SUPPORTED' : 'FALSIFIED',
    detail: 'tuibeitu 第4-5行同时含 無始無終、終者自終、始者自始。',
  },
  A2: {
    verdict: cuiLines.length === 6 && cuiLines.every((line) => line.includes('无咎')) && disturbance.length === 3 ? 'SUPPORTED' : 'FALSIFIED',
    detail: `萃卦爻辞=${cuiLines.length}；含无咎=${cuiLines.filter((line) => line.includes('无咎')).length}；含亂/嗟/涕洟=${disturbance.length}。`,
  },
  A3: {
    verdict: /涕洟/.test(cuiLines.at(-1) || '') && /无咎/.test(cuiLines.at(-1) || '') && !/(大吉|悔亡)/.test(cuiLines.at(-1) || '') ? 'SUPPORTED' : 'FALSIFIED',
    detail: '上六=' + (cuiLines.at(-1) || ''),
  },
  A4: {
    verdict: /未濟/.test(t[1] || '') ? 'SUPPORTED' : 'FALSIFIED',
    detail: '第60象第2行=' + (t[1] || '') + '；文本实际标为萃，不是未济。',
  },
  A5: {
    verdict: /萃/.test(t[1] || '') && !/未濟/.test(t[1] || '') && /未濟/.test(w[0] || '') ? 'SUPPORTED' : 'FALSIFIED',
    detail: '第60象标为萃；周易末卦文本首行=' + (w[0] || ''),
  },
  A6: {
    verdict: ['无咎', '濡其首', '有孚失是'].every((s) => (w.at(-1) || '').includes(s)) ? 'SUPPORTED' : 'FALSIFIED',
    detail: '未济上九=' + (w.at(-1) || ''),
  },
  A7: {
    verdict: variantTexts.length >= 3 && new Set(variantTexts).size >= 3 && variantTexts.every((s) => s.includes('不自由')) ? 'SUPPORTED' : 'FALSIFIED',
    detail: `版本数=${variantTexts.length}；不同文本=${new Set(variantTexts).size}；均含不自由=${variantTexts.every((s) => s.includes('不自由'))}。`,
  },
  A8: {
    verdict: 'UNFALSIFIABLE_AS_POSED',
    detail: '「说不尽」是语言/解释范围的主张；本轮没有给出「所有可说事件」的全集与映射。',
  },
};
const rows = fs.readFileSync(path.join(here, 'assertions.jsonl'), 'utf8').trim().split(/\r?\n/).map((line) => JSON.parse(line));
const results = rows.map((a) => ({ ...a, ...(checks[a.id] || { verdict: 'NOT_RUN', detail: '' }) }));
const testable = results.filter((r) => r.verdict !== 'UNFALSIFIABLE_AS_POSED' && r.verdict !== 'NOT_RUN');
const out = {
  schema: 'daoshu.yaoci-check/v1',
  generatedAt: new Date().toISOString(),
  sourceFiles: ['sources/tuibeitu-60.txt', 'sources/cui-hexagram.txt', 'sources/zhouyi-weiji.txt', 'sources/variants.json'],
  testable: testable.length,
  supported: results.filter((r) => r.verdict === 'SUPPORTED').length,
  falsified: results.filter((r) => r.verdict === 'FALSIFIED').length,
  unfalsifiableAsPosed: results.filter((r) => r.verdict === 'UNFALSIFIABLE_AS_POSED').length,
  results,
  boundary: '文本结构核对；不是历史应验、不是预测、不是 H-CF 证据。',
};
if (!process.argv.includes('--no-write')) fs.writeFileSync(path.join(here, 'evidence', 'check-result.json'), JSON.stringify(out, null, 2) + '\n');
for (const r of results) console.log(`${r.id} ${r.verdict} ${r.detail}`);
console.log(JSON.stringify({ testable: out.testable, supported: out.supported, falsified: out.falsified, unfalsifiableAsPosed: out.unfalsifiableAsPosed, output: 'evidence/check-result.json' }, null, 2));
process.exit(out.falsified <= 1 && out.supported >= 6 ? 0 : 1);
