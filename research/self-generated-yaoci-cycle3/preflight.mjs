// Pre-blind mechanical writing-contract check. Does not read or create blind data.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const hex = JSON.parse(fs.readFileSync(path.join(here, 'hexagram-v3.json'), 'utf8'));
const trace = JSON.parse(fs.readFileSync(path.join(here, 'evidence/generation-trace.json'), 'utf8'));
const actionWords = ['起', '守', '进', '退', '择', '承', '行', '止', '持', '舍', '观', '定', '归', '收'];
const constraintWords = ['界', '序', '时', '中', '节', '度', '分', '名', '限'];
const prefixRe = /^(初位|二位|三位|四位|五位|上位)之(阳爻|阴爻)：/;
const posToken = { 1: '初位', 2: '二位', 3: '三位', 4: '四位', 5: '五位', 6: '上位' };
const yinYangOf = (v) => (v === 6 || v === 8 ? '阴' : '阳');
const typeOf = (v) => v === 6 ? '老阴' : v === 7 ? '少阳' : v === 8 ? '少阴' : '老阳';
const labelOf = (v, pos) => {
  const y = v === 7 || v === 9;
  if (pos === 1) return y ? '初九' : '初六';
  if (pos === 6) return y ? '上九' : '上六';
  return `${y ? '九' : '六'}${['', '二', '三', '四', '五'][pos - 1]}`;
};
const fails = [];
hex.values.forEach((v, i) => { if (trace.lines[i].value !== v) fails.push(`line ${i + 1} value mismatch`); });
hex.lines.forEach((l, i) => {
  const m = l.text.match(prefixRe);
  if (!m) fails.push(`line ${l.position} bad prefix`);
  else if (m[1] !== posToken[l.position] || m[2] !== `${yinYangOf(l.value)}爻`) fails.push(`line ${l.position} prefix mismatch: ${m[0]}`);
  if (l.label !== labelOf(trace.lines[i].value, l.position)) fails.push(`line ${l.position} label mismatch`);
  if (!actionWords.some((w) => l.text.includes(w))) fails.push(`line ${l.position} lacks action word`);
  if (!constraintWords.some((w) => l.text.includes(w))) fails.push(`line ${l.position} lacks constraint word`);
  if (l.changing) {
    if (!l.text.includes('将变')) fails.push(`changing line ${l.position} lacks 将变`);
    if (l.text.includes('不变')) fails.push(`changing line ${l.position} contains 不变`);
  } else {
    if (!l.text.includes('不变')) fails.push(`static line ${l.position} lacks 不变`);
    if (l.text.includes('将变')) fails.push(`static line ${l.position} contains 将变`);
  }
});
const changing = trace.lines.filter((l) => l.changing);
if (hex.changedLines.length !== changing.length) fails.push('changedLines count mismatch');
for (const c of hex.changedLines) {
  const src = trace.lines[c.position - 1];
  if (!src.changing) fails.push(`changed line ${c.position} source not changing`);
  if (c.sourceLabel !== src.label) fails.push(`changed line ${c.position} sourceLabel mismatch`);
  if (c.label !== src.afterLabel) fails.push(`changed line ${c.position} after label mismatch`);
  if (c.direction !== src.changeDirection) fails.push(`changed line ${c.position} direction mismatch`);
  if (!c.text.includes(c.direction)) fails.push(`changed line ${c.position} text lacks direction`);
  if (!c.text.includes(c.label)) fails.push(`changed line ${c.position} text lacks post label`);
}
for (const k of ['hexagramText', 'changedHexagramText']) if (!hex[k]?.trim()) fails.push(`missing ${k}`);
console.log(JSON.stringify({ ok: fails.length === 0, fails }, null, 2));
process.exit(fails.length === 0 ? 0 : 2);
