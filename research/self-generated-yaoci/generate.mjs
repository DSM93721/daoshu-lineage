// Deterministic three-coin six-line generator. No network calls.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const seeds = ['self-goal-yaoci-gen-2026-12-28-v1', 'self-goal-yaoci-gen-2026-12-28-v2'];
const label = (value, position) => {
  const n = ['初', '二', '三', '四', '五', '上'][position - 1];
  return value === 7 || value === 9 ? (position === 1 ? '初九' : position === 6 ? '上九' : `九${n}`) : (position === 1 ? '初六' : position === 6 ? '上六' : `六${n}`);
};
const type = (v) => v === 6 ? '老阴' : v === 7 ? '少阳' : v === 8 ? '少阴' : '老阳';
const cases = seeds.map((seed, index) => {
  const hash = createHash('sha256').update(seed).digest('hex');
  const bits = [...Buffer.from(hash, 'hex')].slice(0, 18).map((b) => b & 1);
  const lines = [];
  for (let i = 0; i < 6; i++) {
    const coinBits = bits.slice(i * 3, i * 3 + 3);
    const coins = coinBits.map((b) => b ? 3 : 2);
    const value = coins.reduce((s, x) => s + x, 0);
    lines.push({ position: i + 1, coinBits, coins, value, type: type(value), yinYang: value === 6 || value === 8 ? '阴' : '阳', changing: value === 6 || value === 9, label: label(value, i + 1) });
  }
  const before = lines.map((l) => l.yinYang);
  const after = lines.map((l) => l.changing ? (l.value === 9 ? '阴' : '阳') : l.yinYang);
  return { id: index === 0 ? 'v1' : 'v2', seed, sha256: hash, bits: bits.join(''), lines, before, after, changedCount: lines.filter((l) => l.changing).length, changedLabels: lines.filter((l) => l.changing).map((l) => l.label) };
});
const out = { schema: 'daoshu.self-generated-yaoci/v1', generatedAt: new Date().toISOString(), algorithm: 'SHA-256 first 18 bytes, LSB; per line 3 coin bits; coin 2/3; 6/7/8/9 line values', controlNote: 'v2 is a control seed only', cases };
fs.mkdirSync(path.join(here, 'evidence'), { recursive: true });
fs.writeFileSync(path.join(here, 'evidence', 'generation-trace.json'), JSON.stringify(out, null, 2) + '\n');
for (const c of cases) console.log(`${c.id} ${c.bits} values=${c.lines.map((l) => l.value).join(',')} labels=${c.lines.map((l) => l.label).join(',')} changed=${c.changedLabels.join(',') || 'none'}`);
