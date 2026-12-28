// Freeze the Cycle-03 blind input and answer key from the deterministic order
// fixed in PREREGISTRATION.md. Run before calling the blind reader.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { here, readJson } from './novelty-lib.mjs';

const hex = readJson('hexagram-v3.json');
const sha256 = (s) => createHash('sha256').update(s).digest('hex');
const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
const ordered = hex.lines
  .map((line) => ({ line, orderKey: sha256(`${hex.seed}::blind-order::${line.position}`) }))
  .sort((a, b) => a.orderKey.localeCompare(b.orderKey) || a.line.position - b.line.position);
if (ordered.length !== 6) throw new Error('need six lines');

const key = {
  schema: 'daoshu.self-generated-yaoci-cycle3-blind-key/v1',
  frozenAt: new Date().toISOString(),
  orderRule: 'ascending SHA-256(seed + "::blind-order::" + decimal position) hex, then position',
  seed: hex.seed,
  letters: {},
  expectedChangingLetters: [],
  expectedChangingLabels: [],
};
ordered.forEach(({ line, orderKey }, i) => {
  const letter = letters[i];
  key.letters[letter] = {
    position: line.position,
    positionToken: ['初', '二', '三', '四', '五', '上'][line.position - 1],
    yinYang: line.value === 6 || line.value === 8 ? '阴' : '阳',
    changing: line.changing,
    label: line.label,
    afterLabel: line.changing ? keyAfterValue(line) : null,
    orderKey,
    sourceText: line.text,
  };
  if (line.changing) {
    key.expectedChangingLetters.push(letter);
    key.expectedChangingLabels.push(line.label);
  }
});

function keyAfterValue(line) {
  const trace = readJson('evidence/generation-trace.json');
  return trace.lines[line.position - 1].afterLabel;
}

const md = [
  '# 盲读集合 Cycle-03',
  '',
  '下面是同一套自生成爻辞的六条原始文本，顺序已经打乱。每条文本都显式写出了它的位次、阴阳和是否变。',
  '',
  '请只依据下面这些文本本身作答；不要调用工具，不要读取任何文件，不要借助外部知识猜测。',
  '',
  ...ordered.flatMap(({ line }, i) => [`## ${letters[i]}`, '', line.text, '']),
  '## 输出要求',
  '',
  '只输出一个严格 JSON 对象，不要 Markdown 代码块。每个字母对应一个对象：',
  '',
  '- `position`：只填 `初`、`二`、`三`、`四`、`五`、`上` 之一；',
  '- `yinYang`：只填 `阴` 或 `阳`；',
  '- `changing`：只填 `是` 或 `否`；',
  '- 顶层 `changing_letters`：填你认为会变的字母数组（可能为空，可能不止一个）。',
  '',
  '格式示例（仅示字段形状，不表示答案）：',
  '',
  '{"A":{"position":"初","yinYang":"阴","changing":"否"},"B":{"position":"二","yinYang":"阳","changing":"否"},"C":{"position":"三","yinYang":"阴","changing":"否"},"D":{"position":"四","yinYang":"阳","changing":"否"},"E":{"position":"五","yinYang":"阴","changing":"否"},"F":{"position":"上","yinYang":"阳","changing":"否"},"changing_letters":[]}',
  '',
].join('\n');

fs.writeFileSync(path.join(here, 'BLIND-INPUT.md'), md);
fs.writeFileSync(path.join(here, 'BLIND-KEY.json'), JSON.stringify(key, null, 2) + '\n');
const hashes = { 'BLIND-INPUT.md': sha256(Buffer.from(md)) };
fs.mkdirSync(path.join(here, 'evidence'), { recursive: true });
fs.writeFileSync(path.join(here, 'evidence', 'blind-prompt-hashes.json'), JSON.stringify(hashes, null, 2) + '\n');
console.log(JSON.stringify({
  order: ordered.map(({ line }, i) => ({ letter: letters[i], position: line.position, label: line.label, changing: line.changing, orderKey: key.letters[letters[i]].orderKey })),
  expectedChangingLetters: key.expectedChangingLetters,
  inputSha256: hashes['BLIND-INPUT.md'],
}, null, 2));
