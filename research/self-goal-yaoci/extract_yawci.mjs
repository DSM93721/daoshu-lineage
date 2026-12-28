// Preserve the exact text lines used by the self-goal practice, with 1-based
// line numbers, whole-file SHA-256 and per-line SHA-256. No network calls.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const sources = ['tuibeitu-60.txt', 'cui-hexagram.txt', 'zhouyi-weiji.txt'];
const sha256 = (b) => createHash('sha256').update(b).digest('hex');
const normalize = (s) => s.replace(/\s+/g, '');
const files = [];
for (const name of sources) {
  const abs = path.join(here, 'sources', name);
  const bytes = fs.readFileSync(abs);
  const text = bytes.toString('utf8').replace(/^\uFEFF/, '');
  const lines = text.split(/\r?\n/).filter((line) => line.length > 0);
  files.push({
    path: `sources/${name}`,
    bytes: bytes.length,
    sha256: sha256(bytes),
    lineCount: lines.length,
    lines: lines.map((line, i) => ({ n: i + 1, text: line, normalized: normalize(line), sha256: sha256(Buffer.from(line, 'utf8')) })),
  });
}
const cui = files.find((f) => f.path.endsWith('cui-hexagram.txt'));
const lineStatements = cui.lines
  .filter((l) => /^(初六|六二|六三|九四|九五|上六)：/.test(l.text))
  .map((l) => ({ line: l.n, label: l.text.slice(0, 2), text: l.text, sha256: l.sha256 }));
const out = {
  schema: 'daoshu.yaoci-evidence/v1',
  generatedAt: new Date().toISOString(),
  extraction: 'raw text lines; whitespace stripped only in normalized fields',
  files,
  cuiLineStatements: lineStatements,
};
fs.mkdirSync(path.join(here, 'evidence'), { recursive: true });
if (!process.argv.includes('--no-write')) fs.writeFileSync(path.join(here, 'evidence', 'yawci.json'), JSON.stringify(out, null, 2) + '\n');
console.log(JSON.stringify({ files: files.length, lines: files.reduce((s, f) => s + f.lineCount, 0), cuiLineStatements: lineStatements.length, output: 'evidence/yawci.json', written: !process.argv.includes('--no-write') }, null, 2));
