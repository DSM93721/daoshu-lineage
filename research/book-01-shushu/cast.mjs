// Cast the three preregistered BOOK-01 cases from fixed seeds. No network calls.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const casesSpec = JSON.parse(fs.readFileSync(path.join(here, 'cases.json'), 'utf8'));
const posToken = ['初', '二', '三', '四', '五', '上'];
const labelOf = (value, position) => {
  const isYang = value === 7 || value === 9;
  if (position === 1) return isYang ? '初九' : '初六';
  if (position === 6) return isYang ? '上九' : '上六';
  return `${isYang ? '九' : '六'}${posToken[position - 1]}`;
};
const typeOf = (value) => value === 6 ? '老阴' : value === 7 ? '少阳' : value === 8 ? '少阴' : '老阳';

const casts = [];
for (const spec of casesSpec.cases) {
  const sha256 = createHash('sha256').update(spec.seed).digest('hex');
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
  const count = (arr, symbol) => arr.filter((x) => x === symbol).length;
  casts.push({
    id: spec.id,
    title: spec.title,
    question: spec.question,
    seed: spec.seed,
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
    changingCount: lines.filter((l) => l.changing).length,
    counts: {
      beforeYang: count(lines.map((l) => l.yinYang), '阳'),
      beforeYin: count(lines.map((l) => l.yinYang), '阴'),
      afterYang: count(lines.map((l) => l.changedYinYang), '阳'),
      afterYin: count(lines.map((l) => l.changedYinYang), '阴'),
    },
    lines,
  });
}
const out = {
  schema: 'daoshu.book-01-shushu-casts/v1',
  generatedAt: new Date().toISOString(),
  book: casesSpec.book,
  volume: casesSpec.volume,
  casting: casesSpec.casting,
  cases: casts,
};
fs.mkdirSync(path.join(here, 'evidence'), { recursive: true });
fs.writeFileSync(path.join(here, 'evidence', 'casts.json'), JSON.stringify(out, null, 2) + '\n');
for (const c of casts) {
  console.log(`${c.id} ${c.title}`);
  console.log(`  sha=${c.sha256}`);
  console.log(`  bits=${c.bits} values=${c.values.join(',')}`);
  console.log(`  labels=${c.labels.join(',')} changing=${c.changing.join(',') || 'none'}`);
  console.log(`  before=${c.before.join('')} after=${c.after.join('')} afterLabels=${c.afterLabels.join(',')}`);
}
