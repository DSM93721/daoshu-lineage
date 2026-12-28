// Cycle-03 deterministic checks: seed reproduction, structure, writing
// contract, novelty disclosure, single blind readback, docs and scoring gates.
// This does not test prediction, Zhouyi original meaning, interpretation
// consensus, or H-CF.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { here, readJson, computeNovelty } from './novelty-lib.mjs';
import { scoreBlind, LETTERS } from './blind-score.mjs';

const sha256 = (data) => createHash('sha256').update(data).digest('hex');
const seed = 'self-goal-yaoci-gen-2026-12-28-v3';
const actionWords = ['起', '守', '进', '退', '择', '承', '行', '止', '持', '舍', '观', '定', '归', '收'];
const constraintWords = ['界', '序', '时', '中', '节', '度', '分', '名', '限'];
const prefixRe = /^(初位|二位|三位|四位|五位|上位)之(阳爻|阴爻)：/;
const posToken = ['初', '二', '三', '四', '五', '上'];
const posPrefix = ['初位', '二位', '三位', '四位', '五位', '上位'];
const yinYangOf = (v) => (v === 6 || v === 8 ? '阴' : '阳');
const typeOf = (v) => (v === 6 ? '老阴' : v === 7 ? '少阳' : v === 8 ? '少阴' : '老阳');
const isChanging = (v) => v === 6 || v === 9;

function labelOfValue(v, pos) {
  const y = v === 7 || v === 9;
  const ordinal = posToken[pos - 1];
  if (pos === 1) return y ? '初九' : '初六';
  if (pos === 6) return y ? '上九' : '上六';
  return `${y ? '九' : '六'}${ordinal}`;
}

const trace = readJson('evidence/generation-trace.json');
const hex = readJson('hexagram-v3.json');
const v1 = readJson('../self-generated-yaoci/hexagram.json');
const v2 = readJson('../self-generated-yaoci-cycle2/hexagram-v2.json');
const key = readJson('BLIND-KEY.json');
const hashes = readJson('evidence/blind-prompt-hashes.json');
const raw = readJson('BLIND-RAW-ANSWER.json');
const noveltyReport = readJson('evidence/novelty-report.json');
const interp = fs.readFileSync(path.join(here, 'INTERPRETATION-v3.md'), 'utf8');
const readme = fs.readFileSync(path.join(here, 'README.md'), 'utf8');
const blindInput = fs.readFileSync(path.join(here, 'BLIND-INPUT.md'), 'utf8');
const rows = fs.readFileSync(path.join(here, 'assertions.jsonl'), 'utf8').trim().split(/\r?\n/).map((line) => JSON.parse(line));

// C1 / C2: recompute generation.
const sha = createHash('sha256').update(seed).digest('hex');
const bytes = [...Buffer.from(sha, 'hex')].slice(0, 18);
const bits = bytes.map((b) => b & 1);
const lines = [];
for (let i = 0; i < 6; i++) {
  const coinBits = bits.slice(i * 3, i * 3 + 3);
  const coins = coinBits.map((b) => (b ? 3 : 2));
  const value = coins.reduce((s, x) => s + x, 0);
  const yinYang = yinYangOf(value);
  const changedYinYang = isChanging(value) ? (yinYang === '阴' ? '阳' : '阴') : yinYang;
  lines.push({
    position: i + 1,
    coinBits,
    coins,
    value,
    type: typeOf(value),
    yinYang,
    changing: isChanging(value),
    label: labelOfValue(value, i + 1),
    changedYinYang,
    afterLabel: labelOfValue(value === 6 ? 7 : value === 9 ? 8 : value, i + 1),
    changeDirection: value === 6 ? '由阴变阳' : value === 9 ? '由阳变阴' : null,
  });
}
const values = lines.map((l) => l.value);
const c1 = {
  verdict: sha === trace.sha256 && bits.join('') === trace.bits && JSON.stringify(values) === JSON.stringify(trace.values) && JSON.stringify(lines.map((l) => l.label)) === JSON.stringify(trace.labels) &&
    JSON.stringify(trace.bytes) === JSON.stringify(bytes) && JSON.stringify(trace.lines) === JSON.stringify(lines) &&
    JSON.stringify(trace.before) === JSON.stringify(lines.map((l) => l.yinYang)) && JSON.stringify(trace.after) === JSON.stringify(lines.map((l) => l.changedYinYang)) &&
    JSON.stringify(trace.afterLabels) === JSON.stringify(lines.map((l) => l.afterLabel)) && JSON.stringify(trace.changingAfterLabels) === JSON.stringify(lines.filter((l) => l.changing).map((l) => l.afterLabel)) &&
    JSON.stringify(hex.values) === JSON.stringify(values) && hex.lines.every((l, i) => l.value === values[i] && l.label === lines[i].label && l.type === lines[i].type) ? 'SUPPORTED' : 'FALSIFIED',
  detail: `sha=${sha}; bits=${bits.join('')}; values=${values.join(',')}; labels=${lines.map((l) => l.label).join(',')}`,
};

const c2Problems = [];
if (hex.lines.length !== 6) c2Problems.push('hex.lines.length != 6');
if (hex.before.join(',') !== lines.map((l) => l.yinYang).join(',')) c2Problems.push('before mismatch');
if (hex.after.join(',') !== lines.map((l) => l.changedYinYang).join(',')) c2Problems.push('after mismatch');
if (hex.changing.join(',') !== lines.filter((l) => l.changing).map((l) => l.label).join(',')) c2Problems.push('changing mismatch');
for (const l of lines) {
  const h = hex.lines[l.position - 1];
  if (!h || h.position !== l.position || h.label !== l.label || h.value !== l.value || h.type !== l.type || h.changing !== l.changing) c2Problems.push(`line ${l.position} mismatch`);
}
const changingLines = lines.filter((l) => l.changing);
if (hex.changedLines.length !== changingLines.length) c2Problems.push('changedLines count mismatch');
const changedPositions = hex.changedLines.map((c) => c.position);
const expectedChangedPositions = changingLines.map((l) => l.position);
if (new Set(changedPositions).size !== changedPositions.length) c2Problems.push('changedLines positions not unique');
if (JSON.stringify([...changedPositions].sort((a, b) => a - b)) !== JSON.stringify(expectedChangedPositions)) c2Problems.push('changedLines positions do not cover exact changing set');
for (const c of hex.changedLines) {
  const l = lines[c.position - 1];
  if (!l || !l.changing) c2Problems.push(`changed line ${c.position} source not changing`);
  else if (c.sourceLabel !== l.label || c.label !== l.afterLabel || c.direction !== l.changeDirection) c2Problems.push(`changed line ${c.position} mismatch`);
}
const c2 = {
  verdict: c2Problems.length === 0 ? 'SUPPORTED' : 'FALSIFIED',
  detail: c2Problems.length ? c2Problems.join('; ') : `labels=${hex.lines.map((l) => l.label).join(',')}; changing=${hex.changing.join(',')}; after=${lines.map((l) => l.afterLabel).join(',')}`,
};

// C3: writing contract.
const c3Problems = [];
for (const l of hex.lines) {
  const t = l.text || '';
  const m = t.match(prefixRe);
  if (!m) c3Problems.push(`line ${l.position} prefix`);
  else if (m[1] !== posPrefix[l.position - 1] || m[2] !== `${yinYangOf(l.value)}爻`) c3Problems.push(`line ${l.position} prefix value`);
  if (!actionWords.some((w) => t.includes(w))) c3Problems.push(`line ${l.position} action`);
  if (!constraintWords.some((w) => t.includes(w))) c3Problems.push(`line ${l.position} constraint`);
  if (l.changing) {
    if (!t.includes('将变')) c3Problems.push(`line ${l.position} lacks 将变`);
    if (t.includes('不变')) c3Problems.push(`line ${l.position} has 不变`);
  } else {
    if (!t.includes('不变')) c3Problems.push(`line ${l.position} lacks 不变`);
    if (t.includes('将变')) c3Problems.push(`line ${l.position} has 将变`);
  }
}
for (const c of hex.changedLines) {
  const l = lines[c.position - 1];
  const direction = l.changeDirection;
  if (!c.text || !c.text.includes(direction)) c3Problems.push(`changed line ${c.position} lacks direction`);
  if (!c.text.includes(c.label) || !c.text.includes(l.afterLabel)) c3Problems.push(`changed line ${c.position} lacks label`);
}
if (!hex.hexagramText?.trim() || !hex.changedHexagramText?.trim()) c3Problems.push('missing hexagram text');
const c3 = {
  verdict: c3Problems.length === 0 ? 'SUPPORTED' : 'FALSIFIED',
  detail: c3Problems.length ? c3Problems.join('; ') : `6 prefixes/action/constraint/change markers; ${hex.changedLines.length} changed-line directions and labels present`,
};

// C4: novelity across all generated items and report consistency.
const novelty = computeNovelty(hex, v1, v2);
const noveltyNoTs = { ...novelty };
delete noveltyNoTs.generatedAt;
const reportNoTs = { ...noveltyReport };
delete reportNoTs.generatedAt;
const reportMatches = JSON.stringify(noveltyNoTs) === JSON.stringify(reportNoTs);
const c4 = {
  verdict: novelty.gate && reportMatches ? 'SUPPORTED' : 'FALSIFIED',
  detail: `v3=${values.join(',')}; prev v1/v2; prevItems=${novelty.prevItemCount}; v3Items=${novelty.v3ItemCount}; exact=${novelty.exactMatches.length}; maxLcs=${novelty.maxLcs}; sharedGe4=${novelty.perItem.flatMap((x) => x.sharedSubstringsGe4).filter((v, i, a) => a.indexOf(v) === i).join(',') || 'none'}; reportMatches=${reportMatches}`,
};

// C5: single fresh blind-reader score.
const score = scoreBlind(raw, key);
const c5 = {
  verdict: score.verdict === 'PASS' ? 'SUPPORTED' : 'FALSIFIED',
  detail: `position=${score.positionCorrect}/6; yinYang=${score.yinYangCorrect}/6; labels=${score.labelCorrect}/6; changing=${score.predictedChangingLetters.join(',')||'none'} expected=${score.expectedChangingLetters.join(',')||'none'}; changingExact=${score.changingExact}`,
};

// C6: interpretation + README boundary.
const requiredInInterp = [...lines.map((l) => l.label), ...lines.map((l) => l.afterLabel), '两阳四阴', '三阴三阳', '由阳变阴', '由阴变阳', '不是《周易》原义', '不是预测'];
const missingInterp = requiredInInterp.filter((x) => !interp.includes(x));
const readmeBoundary = readme.includes('不是预测') && readme.includes('不是《周易》原义');
const c6 = {
  verdict: missingInterp.length === 0 && readmeBoundary ? 'SUPPORTED' : 'FALSIFIED',
  detail: missingInterp.length ? `INTERPRETATION missing: ${missingInterp.join(',')}` : `INTERPRETATION markers ${requiredInInterp.length}/${requiredInInterp.length}; README boundary=${readmeBoundary}`,
};

// C7: blind input integrity and no label/seed leak.
const currentInputHash = sha256(Buffer.from(blindInput));
const canonicalRe = /(初九|初六|九二|六二|九三|六三|九四|六四|九五|六五|上九|上六)/;
const rawLetters = LETTERS.every((letter) => raw[letter] && typeof raw[letter] === 'object');
const rawFieldsComplete = LETTERS.every((letter) => raw[letter] && typeof raw[letter] === 'object' &&
  ['position', 'yinYang', 'changing'].every((field) => Object.prototype.hasOwnProperty.call(raw[letter], field)));
const c7Problems = [];
if (currentInputHash !== hashes['BLIND-INPUT.md']) c7Problems.push('blind input hash changed');
if (canonicalRe.test(blindInput)) c7Problems.push('canonical label leaked in blind input');
if (blindInput.includes(seed)) c7Problems.push('seed leaked in blind input');
if (/BLIND-KEY|expectedChangingLetters|changing_letters_expected/.test(blindInput)) c7Problems.push('key field leaked');
if (!rawLetters || !Array.isArray(raw.changing_letters)) c7Problems.push('raw answer incomplete');
if (!rawFieldsComplete) c7Problems.push('raw answer lacks per-letter field');
const c7 = {
  verdict: c7Problems.length === 0 ? 'SUPPORTED' : 'FALSIFIED',
  detail: c7Problems.length ? c7Problems.join('; ') : `hash=${currentInputHash}; no canonical labels/seed/key fields; raw answer letters complete`,
};

// C8: scoring boundary selftests.
const correct = {};
for (const letter of LETTERS) {
  const a = key.letters[letter];
  correct[letter] = { position: a.positionToken, yinYang: a.yinYang, changing: a.changing ? '是' : '否' };
}
correct.changing_letters = [...key.expectedChangingLetters];

const wrongChanging = JSON.parse(JSON.stringify(correct));
wrongChanging.changing_letters = wrongChanging.changing_letters.filter((x, i) => i !== 0);
if (wrongChanging.changing_letters.length === 0) wrongChanging.changing_letters = ['A'];

const invalidToken = JSON.parse(JSON.stringify(correct));
invalidToken.changing_letters = [...invalidToken.changing_letters, 'G'];

const fourLabels = JSON.parse(JSON.stringify(correct));
// Change two non-changing labels to wrong positions while keeping the changing set correct.
const toBreak = LETTERS.filter((x) => !key.expectedChangingLetters.includes(x)).slice(0, 2);
for (const letter of toBreak) {
  const actual = key.letters[letter];
  const other = posToken.find((p) => p !== actual.positionToken);
  fourLabels[letter].position = other;
}

const fiveLabels = JSON.parse(JSON.stringify(fourLabels));
if (toBreak.length > 0) fiveLabels[toBreak[0]].position = key.letters[toBreak[0]].positionToken;
// Ensure exactly one non-changing item remains wrong (5/6).
const selftest = {
  correct: scoreBlind(correct, key).verdict,
  wrongChanging: scoreBlind(wrongChanging, key).verdict,
  invalidToken: scoreBlind(invalidToken, key).verdict,
  fourLabels: scoreBlind(fourLabels, key).verdict,
  fiveLabels: scoreBlind(fiveLabels, key).verdict,
};
const c8 = {
  verdict: selftest.correct === 'PASS' && selftest.wrongChanging === 'FAIL' && selftest.invalidToken === 'FAIL' && selftest.fourLabels === 'FAIL' && selftest.fiveLabels === 'PASS' && scoreBlind(correct, key).changingExact ? 'SUPPORTED' : 'FALSIFIED',
  detail: JSON.stringify(selftest),
};

const checks = { C1: c1, C2: c2, C3: c3, C4: c4, C5: c5, C6: c6, C7: c7, C8: c8 };
const results = rows.map((a) => ({ ...a, ...(checks[a.id] || { verdict: 'NOT_RUN', detail: '' }) }));
const out = {
  schema: 'daoshu.self-generated-yaoci-cycle3-check/v1',
  generatedAt: new Date().toISOString(),
  assertions: rows.length,
  supported: results.filter((r) => r.verdict === 'SUPPORTED').length,
  falsified: results.filter((r) => r.verdict === 'FALSIFIED').length,
  results,
  blind_score: score,
  novelty: {
    gate: novelty.gate,
    maxLcs: novelty.maxLcs,
    classicMaxLcs: novelty.classicMaxLcs,
    exactMatches: novelty.exactMatches.length,
    sharedSubstringsGe4: [...new Set(novelty.perItem.flatMap((x) => x.sharedSubstringsGe4))],
    scope: novelty.scope,
  },
  boundary: '程序/文本合约、全量文本重复披露与单读者显式结构编码测试；不是预测、历史应验、《周易》原义、解释共识或 H-CF 证据。',
};
if (!process.argv.includes('--no-write')) {
  fs.writeFileSync(path.join(here, 'evidence', 'check-result.json'), JSON.stringify(out, null, 2) + '\n');
  const blindResult = {
    schema: 'daoshu.self-generated-yaoci-cycle3-blind-result/v1',
    generatedAt: new Date().toISOString(),
    reader: {
      id: 'blind-reader-cycle3',
      type: 'fresh subagent',
      runs: 1,
      input: 'BLIND-INPUT.md',
      input_sha256: currentInputHash,
      access_enforcement: 'prompt requested inline-only use and no tools; no hard isolation or independent access log',
    },
    preregistered_gate: 'canonical label correct >= 5/6 and changing-letter set exactly equal',
    raw_answer: raw,
    scored: score,
    verdict: score.verdict,
    note: '单读者一次运行；只测显式结构恢复，不测解释共识、预测或历史应验；未重试、未改文本。',
  };
  fs.writeFileSync(path.join(here, 'evidence', 'blind-test-result.json'), JSON.stringify(blindResult, null, 2) + '\n');
}
for (const r of results) console.log(`${r.id} ${r.verdict} ${r.detail}`);
console.log(JSON.stringify({ assertions: out.assertions, supported: out.supported, falsified: out.falsified, blind: { position: score.positionCorrect, yinYang: score.yinYangCorrect, labels: score.labelCorrect, changingExact: score.changingExact, verdict: score.verdict }, output: 'evidence/check-result.json' }, null, 2));
process.exit(out.falsified === 0 ? 0 : 2);
