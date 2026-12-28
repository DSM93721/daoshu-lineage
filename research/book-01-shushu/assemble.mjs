// Assemble BOOK.md, per-case chapters, and CONCLUSION.md from book.json + casts.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const book = JSON.parse(fs.readFileSync(path.join(here, 'book.json'), 'utf8'));
const casts = JSON.parse(fs.readFileSync(path.join(here, 'evidence/casts.json'), 'utf8'));
const castById = new Map(casts.cases.map((c) => [c.id, c]));
const panelOrder = [
  'round1-xiang', 'round1-xingduan', 'round1-fandu',
  'round2-xiang', 'round2-xingduan', 'round2-fandu',
];

function caseTable(cast) {
  const lines = [
    '| 位 | 本爻 | 爻值/四值 | 阴阳 | 是否变 | 变后 |',
    '|---|---|---|---|---|---|',
  ];
  const posName = ['初', '二', '三', '四', '五', '上'];
  const posPrefix = ['初位', '二位', '三位', '四位', '五位', '上位'];
  for (const l of cast.lines) {
    lines.push(`| ${posName[l.position - 1]} | ${l.label} | ${l.value} ${l.type} | ${l.yinYang} | ${l.changing ? '**将变**' : '不变'} | ${l.afterLabel}${l.changeDirection ? `（${l.changeDirection}）` : '（不变）'} |`);
  }
  return lines.join('\n');
}

function numbered(items, start = 1) {
  return items.map((x, i) => `${start + i}. ${x}`).join('\n');
}

function verdictBlock(v) {
  return [
    `**主断**：${v.main}`,
    '',
    '**行**：',
    numbered(v.actions),
    '',
    '**界**：',
    numbered(v.limits),
    '',
    '**变**：',
    numbered(v.change),
    '',
    `**留异**：${v.dissent}`,
  ].join('\n');
}

function renderCase(c, { panelPrefix = 'panels/', includePanelLinks = true, title = true } = {}) {
  const cast = castById.get(c.id);
  const positions = c.lines.map((l) => `${l.label}（${l.value} ${l.type}，${l.changing ? '将变' : '不变'}）`).join('、');
  const changed = c.changedLines.map((x) => `${x.sourceLabel}→${x.label}（${x.direction}）`).join('、') || '无变爻';
  const panelLinks = includePanelLinks
    ? '\n\n**角色原文**：\n' + panelOrder.map((p, i) => `- [${c.id}-${p}](${panelPrefix}${c.id}-${p}.md)`).join('\n')
    : '';
  const titleBlock = title ? `## ${c.id} ${c.title}\n\n` : '';
  const stripName = (text, name) => text.startsWith(`${name}：`) ? text.slice(name.length + 1) : text;
  return `${titleBlock}**命题**：${c.question}

### 起象

- 固定种子：\`${c.seed}\`
- SHA-256：\`${cast.sha256}\`
- 18 币位：\`${cast.bits}\`
- 六爻值（自下而上）：${cast.values.join(', ')}
- 本卦：${c.name}（${cast.counts.beforeYang}阳${cast.counts.beforeYin}阴）；六爻：${c.lines.map((l) => l.label).join('、')}
- 变爻：${changed}
- 之卦：${c.changedName}（${cast.counts.afterYang}阳${cast.counts.afterYin}阴）；六爻：${cast.afterLabels.join('、')}

${caseTable(cast)}

### 卦辞

**本卦·${c.name}**：${stripName(c.hexagramText, c.name)}

**之卦·${c.changedName}**：${stripName(c.changedHexagramText, c.changedName)}

### 六爻辞

${c.lines.map((l) => `- ${l.text}`).join('\n')}

### 变后爻辞

${c.changedLines.map((x) => `- ${x.text}`).join('\n')}

### 本门释

${c.interpretation}

### 本门断

${verdictBlock(c.verdict)}

### 议录

- **采纳与修正**：${c.adopted}
- **保留的异议**：${c.preserved}${panelLinks}
`;
}

fs.mkdirSync(path.join(here, 'cases'), { recursive: true });
for (const c of book.cases) {
  const md = `# ${c.id} ${c.title}\n\n> 《自推术数本》BOOK-01 本门定稿。本门自定，不是《周易》原义或预测。\n\n${renderCase(c, { panelPrefix: '../panels/', includePanelLinks: true, title: false })}`;
  fs.writeFileSync(path.join(here, 'cases', `${c.id}.md`), md);
}

const FA_SUMMARY = `## 法卷提要

- **起例**：三币六爻，自下而上；2/3 为币值，6/7/8/9 为爻值；6/9 将变，7/8 不变。样卷用固定种子 SHA-256 前 18 字节最低位复算，读者可用三币手起。
- **六位**：初（始/根，起定）、二（内/承，承守中）、三（枢/交，择度）、四（外/出，择时）、五（主/中，执中分事）、上（终/极，收归防极）。
- **四值**：7少阳（进不失度）、8少阴（承而有分）、9老阳（将变阴，收退防极）、6老阴（将变阳，承启择时）。
- **行目十四**：起、守、进、退、择、承、行、止、持、舍、观、定、归、收。**界目九**：界、序、时、中、节、度、分、名、限。
- **读序**：观数→观枢→观衡→观位→定断→留异。**断格**：主断（肯定、有主次）、行、界、变、留异。
- 全文见 [FA.md](FA.md)。`;

const conclusionMd = `# ${book.conclusion.title}

${book.conclusion.principles.map((p) => `## ${p.title}\n\n${p.text}`).join('\n\n')}

## 合断

${book.conclusion.summary}

—— 本门主编定，2026-12-28
`;

fs.writeFileSync(path.join(here, 'CONCLUSION.md'), conclusionMd);

const bookMd = `# 自推术数本

## BOOK-01 样卷

日期：2026-12-28（Asia/Shanghai）

> 本门自定本：六位、四值、行目、界目、读序与断格皆由本轮写定；所有主断为本门主编署名。不是《周易》原义，不是预测，也不是对现实事件的科学担保。

## 序

这部样卷只做一件事：把“先算象、再讨论、后定辞”的编书过程完整留下。三案的卦象由固定种子先定；每案三名子Agent独立首轮取象、行断、反读；第二轮互读后修订或坚持；最后由主编裁断，写成卦辞、六爻辞、变后辞、解释与五字段本门断。角色答复原文存于 \`panels/\`，不因定稿而改。

## 目录

${book.cases.map((c) => `- [${c.id} ${c.title}（${c.name}→${c.changedName}）](cases/${c.id}.md)`).join('\n')}
- [卷末总断](CONCLUSION.md)

${FA_SUMMARY}

---

${book.cases.map((c) => renderCase(c, { panelPrefix: 'panels/', includePanelLinks: false })).join('\n---\n\n')}
---

## ${book.conclusion.title}

${book.conclusion.principles.map((p) => `### ${p.title}\n\n${p.text}`).join('\n\n')}

### 合断

${book.conclusion.summary}

—— 本门主编定，2026-12-28
`;

fs.writeFileSync(path.join(here, 'BOOK.md'), bookMd);
console.log(JSON.stringify({ cases: book.cases.length, panels: book.cases.length * panelOrder.length, files: ['BOOK.md', 'CONCLUSION.md', ...book.cases.map((c) => `cases/${c.id}.md`)] }, null, 2));
