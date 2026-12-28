import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const folder = path.join(root, 'research/book-01-shushu');
const read = (rel) => fs.readFileSync(path.join(folder, rel), 'utf8');
const readJson = (rel) => JSON.parse(read(rel));

test('BOOK-01 fixed seeds cast the preregistered structures', () => {
  const casts = readJson('evidence/casts.json');
  const got = casts.cases.map((c) => ({ id: c.id, values: c.values, changing: c.changing, afterLabels: c.afterLabels }));
  assert.deepEqual(got, [
    { id: 'B01-01', values: [7, 8, 7, 9, 8, 7], changing: ['九四'], afterLabels: ['初九', '六二', '九三', '六四', '六五', '上九'] },
    { id: 'B01-02', values: [6, 9, 7, 8, 7, 6], changing: ['初六', '九二', '上六'], afterLabels: ['初九', '六二', '九三', '六四', '九五', '上九'] },
    { id: 'B01-03', values: [6, 9, 8, 8, 7, 8], changing: ['初六', '九二'], afterLabels: ['初九', '六二', '六三', '六四', '九五', '上六'] },
  ]);
});

test('BOOK-01 final cases cover every line and changed line', () => {
  const book = readJson('book.json');
  const casts = readJson('evidence/casts.json');
  assert.equal(book.cases.length, 3);
  for (let i = 0; i < 3; i++) {
    const c = book.cases[i], cast = casts.cases[i];
    assert.equal(c.lines.length, 6);
    assert.deepEqual(c.lines.map((l) => l.label), cast.labels);
    assert.deepEqual(c.changedLines.map((x) => x.position).sort((a, b) => a - b), cast.lines.filter((l) => l.changing).map((l) => l.position));
    assert.ok(c.hexagramText.startsWith(`${c.name}：`));
    assert.ok(c.changedHexagramText.startsWith(`${c.changedName}：`));
  }
  assert.equal(book.cases.reduce((n, c) => n + c.lines.length, 0), 18);
  assert.equal(book.cases.reduce((n, c) => n + c.changedLines.length, 0), 6);
});

test('BOOK-01 discussion has 18 panels: 3 cases x 3 roles x 2 rounds', () => {
  const panels = fs.readdirSync(path.join(folder, 'panels')).filter((x) => x.endsWith('.md'));
  assert.equal(panels.length, 18);
  for (const id of ['B01-01', 'B01-02', 'B01-03']) {
    for (const round of [1, 2]) for (const role of ['xiang', 'xingduan', 'fandu']) {
      const rel = `panels/${id}-round${round}-${role}.md`;
      assert.ok(panels.includes(`${id}-round${round}-${role}.md`), rel);
      assert.ok(Array.from(read(rel).trim()).length >= 200, rel);
    }
  }
});

test('BOOK-01 verdicts are decisive and keep dissent', () => {
  const book = readJson('book.json');
  for (const c of book.cases) {
    assert.ok(c.verdict.main.startsWith('本门断：'));
    assert.ok(!c.verdict.main.includes('可能'));
    assert.ok(c.verdict.actions.length >= 2 && c.verdict.actions.length <= 4 && c.verdict.actions.every((x) => x.trim()));
    assert.ok(c.verdict.limits.length >= 2 && c.verdict.limits.length <= 4 && c.verdict.limits.every((x) => x.trim()));
    assert.ok(c.verdict.change.length >= 1 && c.verdict.change.every((x) => x.trim()));
    assert.ok(c.verdict.dissent.includes('反读'));
  }
  const bookMd = read('BOOK.md');
  const conclusion = readJson('book.json').conclusion;
  assert.equal(conclusion.principles.length, 3);
  for (const p of conclusion.principles) assert.ok(bookMd.includes(p.title) && bookMd.includes(p.text));
  assert.ok(read('README.md').includes('不是《周易》原义'));
  assert.ok(read('README.md').includes('不是预测'));
});

test('BOOK-01 mechanical check is 8/8', () => {
  const r = spawnSync(process.execPath, [path.join(folder, 'check.mjs'), '--no-write'], { cwd: root, encoding: 'utf8' });
  assert.equal(r.status, 0);
  assert.match(r.stdout, /D8 SUPPORTED/);
  const result = readJson('evidence/check-result.json');
  assert.equal(result.assertions, 8);
  assert.equal(result.supported, 8);
  assert.equal(result.falsified, 0);
  assert.equal(result.cases, 3);
  assert.equal(result.panel_files, 18);
});
