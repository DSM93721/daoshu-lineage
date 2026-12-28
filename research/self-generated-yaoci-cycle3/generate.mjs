// Cycle-03 deterministic three-coin six-line generator. No network calls.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const seed = 'self-goal-yaoci-gen-2026-12-28-v3';
const labelOf = (value, position) => {
  const ordinal = ['初', '二', '三', '四', '五', '上'][position - 1];
  const isYang = value === 7 || value === 9;
  if (position === 1) return isYang ? '初九' : '初六';
  if (position === 6) return isYang ? '上九' : '上六';
  return `${isYang ? '九' : '六'}${ordinal}`;
};
const typeOf = (v) => v === 6 ? '老阴' : v === 7 ? '少阳' : v === 8 ? '少阴' : '老阳';

const sha256 = createHash('sha256').update(seed).digest('hex');
const bytes = [...Buffer.from(sha256, 'hex')].slice(0, 18);
const bits = bytes.map((b) => b & 1);
const lines = [];
for (let i = 0; i < 6; i++) {
  const coinBits = bits.slice(i * 3, i * 3 + 3);
  const coins = coinBits.map((b) => b ? 3 : 2);
  const value = coins.reduce((s, x) => s + x, 0);
  const yinYang = value === 6 || value === 8 ? '阴' : '阳';
  const changing = value === 6 || value === 9;
  const changedYinYang = changing ? (yinYang === '阴' ? '阳' : '阴') : yinYang;
  const changeDirection = value === 6 ? '由阴变阳' : value === 9 ? '由阳变阴' : null;
  const afterLabel = labelOf(value === 6 ? 7 : value === 9 ? 8 : value, i + 1);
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
    afterLabel,
    changeDirection,
  });
}
const out = {
  schema: 'daoshu.self-generated-yaoci-cycle3-trace/v1',
  generatedAt: new Date().toISOString(),
  algorithm: 'SHA-256 first 18 bytes, LSB; three coin bits per line; coin 2/3; values 6/7/8/9; 6/9 change',
  seed,
  sha256,
  bits: bits.join(''),
  bytes,
  values: lines.map((l) => l.value),
  labels: lines.map((l) => l.label),
  before: lines.map((l) => l.yinYang),
  after: lines.map((l) => l.changedYinYang),
  afterLabels: lines.map((l) => l.afterLabel),
  changing: lines.filter((l) => l.changing).map((l) => l.label),
  changingAfterLabels: lines.filter((l) => l.changing).map((l) => l.afterLabel),
  lines,
};
fs.mkdirSync(path.join(here, 'evidence'), { recursive: true });
fs.writeFileSync(path.join(here, 'evidence', 'generation-trace.json'), JSON.stringify(out, null, 2) + '\n');
console.log(JSON.stringify({ sha256, bits: out.bits, values: out.values, labels: out.labels, changing: out.changing, afterLabels: out.afterLabels }, null, 2));
