import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const folder = path.join(root, 'research/self-generated-yaoci-cycle3');
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(folder, rel), 'utf8'));

test('cycle-03 seeded structure and changed lines', () => {
  const hex = readJson('hexagram-v3.json');
  assert.deepEqual(hex.values, [8, 8, 9, 6, 7, 6]);
  assert.deepEqual(hex.lines.map((l) => l.label), ['初六', '六二', '九三', '六四', '九五', '上六']);
  assert.deepEqual(hex.before, ['阴', '阴', '阳', '阴', '阳', '阴']);
  assert.deepEqual(hex.after, ['阴', '阴', '阴', '阳', '阳', '阳']);
  assert.deepEqual(hex.changing, ['九三', '六四', '上六']);
  assert.deepEqual(hex.changedLines.map((l) => [l.sourceLabel, l.label, l.direction]), [
    ['九三', '六三', '由阳变阴'],
    ['六四', '九四', '由阴变阳'],
    ['上六', '上九', '由阴变阳'],
  ]);
});

test('cycle-03 check is 8/8 and blind raw answer matches key', () => {
  const r = spawnSync(process.execPath, [path.join(folder, 'check.mjs'), '--no-write'], { cwd: root, encoding: 'utf8' });
  assert.equal(r.status, 0);
  assert.match(r.stdout, /C5 SUPPORTED/);
  assert.match(r.stdout, /C8 SUPPORTED/);
  const result = readJson('evidence/check-result.json');
  assert.equal(result.assertions, 8);
  assert.equal(result.supported, 8);
  assert.equal(result.falsified, 0);
  assert.equal(result.blind_score.labelCorrect, 6);
  assert.equal(result.blind_score.changingExact, true);
  const blind = readJson('evidence/blind-test-result.json');
  assert.equal(blind.verdict, 'PASS');
  assert.deepEqual(blind.raw_answer.changing_letters, ['C', 'D', 'F']);
  assert.equal(blind.raw_answer.A.position, '五');
  assert.equal(blind.raw_answer.F.changing, '是');
});

test('blind input has no canonical labels, seed or key fields', () => {
  const input = fs.readFileSync(path.join(folder, 'BLIND-INPUT.md'), 'utf8');
  const hashes = readJson('evidence/blind-prompt-hashes.json');
  assert.doesNotMatch(input, /(初九|初六|九二|六二|九三|六三|九四|六四|九五|六五|上九|上六)/);
  assert.equal(input.includes('self-goal-yaoci-gen-2026-12-28-v3'), false);
  assert.equal(/BLIND-KEY|expectedChangingLetters/.test(input), false);
  assert.match(hashes['BLIND-INPUT.md'], /^[a-f0-9]{64}$/);
});

test('scoring boundaries: changing-line error fatal, 4/6 fatal, exactly 5/6 passes', async () => {
  const { scoreBlind, LETTERS } = await import('../research/self-generated-yaoci-cycle3/blind-score.mjs');
  const key = readJson('BLIND-KEY.json');
  const correct = {};
  for (const letter of LETTERS) {
    const a = key.letters[letter];
    correct[letter] = { position: a.positionToken, yinYang: a.yinYang, changing: a.changing ? '是' : '否' };
  }
  correct.changing_letters = [...key.expectedChangingLetters];
  assert.equal(scoreBlind(correct, key).verdict, 'PASS');

  const wrongChanging = JSON.parse(JSON.stringify(correct));
  wrongChanging.changing_letters = wrongChanging.changing_letters.filter((x, i) => i !== 0);
  const wc = scoreBlind(wrongChanging, key);
  assert.equal(wc.labelCorrect, 6);
  assert.equal(wc.changingExact, false);
  assert.equal(wc.verdict, 'FAIL');

  const invalidToken = JSON.parse(JSON.stringify(correct));
  invalidToken.changing_letters = [...invalidToken.changing_letters, 'G'];
  const it = scoreBlind(invalidToken, key);
  assert.deepEqual(it.invalidChangingTokens, ['G']);
  assert.equal(it.changingExact, false);
  assert.equal(it.verdict, 'FAIL');

  const four = JSON.parse(JSON.stringify(correct));
  for (const letter of ['A', 'B']) four[letter].position = four[letter].position === '初' ? '二' : '初';
  const s4 = scoreBlind(four, key);
  assert.equal(s4.labelCorrect, 4);
  assert.equal(s4.changingExact, true);
  assert.equal(s4.verdict, 'FAIL');

  const five = JSON.parse(JSON.stringify(four));
  five.A.position = key.letters.A.positionToken;
  const s5 = scoreBlind(five, key);
  assert.equal(s5.labelCorrect, 5);
  assert.equal(s5.changingExact, true);
  assert.equal(s5.verdict, 'PASS');

  const normalized = JSON.parse(JSON.stringify(correct));
  normalized.A.position = '五位';
  normalized.A.yinYang = '阳爻';
  assert.equal(scoreBlind(normalized, key).verdict, 'PASS');
});

test('novelty report discloses all-text overlap and keeps gate <= 6 chars', () => {
  const report = readJson('evidence/novelty-report.json');
  assert.equal(report.gate, true);
  assert.equal(report.maxLcs, 4);
  assert.equal(report.exactMatches.length, 0);
  assert.ok(report.perItem.some((x) => x.sharedSubstringsGe4.includes('乃得其序')));
  assert.equal(report.perItem.length, 11);
  assert.equal(report.prevItemCount, 19);
  assert.ok(report.maxLcs <= 6);
});
