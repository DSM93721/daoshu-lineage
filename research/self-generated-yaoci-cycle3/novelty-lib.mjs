// Novelty helpers for Cycle-03: normalize punctuation, compare all generated
// text items against v1/v2, and report overlap with the two reference classics.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const here = path.dirname(fileURLToPath(import.meta.url));
export const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(here, rel), 'utf8'));
export const normalize = (s) => s.replace(/[^\p{Script=Han}]/gu, '');

export function lcsInfo(a, b) {
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  let best = 0;
  let endA = 0;
  let endB = 0;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
        if (dp[i][j] > best) {
          best = dp[i][j];
          endA = i;
          endB = j;
        }
      }
    }
  }
  return { length: best, a: a.slice(endA - best, endA), b: b.slice(endB - best, endB) };
}

export function collectGeneratedItems(hex) {
  const items = [
    { id: 'hexagramText', text: hex.hexagramText },
    { id: 'changedHexagramText', text: hex.changedHexagramText },
  ];
  for (const line of hex.lines) items.push({ id: `line:${line.label}`, text: line.text });
  if (hex.changedLine) items.push({ id: `changed:${hex.changedLine.label}`, text: hex.changedLine.text });
  for (const line of hex.changedLines || []) items.push({ id: `changed:${line.label}`, text: line.text });
  return items;
}

export function allSharedSubstrings(normV3, prevItems) {
  const shared = new Set();
  for (const prev of prevItems) {
    const seen = new Set();
    for (let i = 0; i < normV3.length; i++) {
      for (let j = i + 4; j <= normV3.length; j++) {
        const sub = normV3.slice(i, j);
        if (seen.has(sub)) continue;
        seen.add(sub);
        if (prev.norm.includes(sub)) shared.add(sub);
      }
    }
  }
  return [...shared]
    .sort((x, y) => y.length - x.length || x.localeCompare(y))
    .filter((s) => ![...shared].some((t) => t.length > s.length && t.includes(s)));
}

export function loadClassicItems() {
  const files = ['../self-goal-yaoci/sources/cui-hexagram.txt', '../self-goal-yaoci/sources/zhouyi-weiji.txt'];
  const label = /^(初六|初九|六二|九二|六三|九三|六四|九四|六五|九五|上六|上九)：(.+)$/;
  const items = [];
  for (const rel of files) {
    const lines = fs.readFileSync(path.join(here, rel), 'utf8').split(/\r?\n/);
    lines.forEach((line, i) => {
      const m = line.match(label);
      if (m) items.push({ source: rel, line: i + 1, label: m[1], text: m[2], norm: normalize(m[2]) });
    });
  }
  return items;
}

export function computeNovelty(v3, v1, v2) {
  const prevItems = [
    ...collectGeneratedItems(v1).map((x) => ({ ...x, hexagram: 'v1', norm: normalize(x.text) })),
    ...collectGeneratedItems(v2).map((x) => ({ ...x, hexagram: 'v2', norm: normalize(x.text) })),
  ];
  const v3Items = collectGeneratedItems(v3).map((x) => ({ ...x, norm: normalize(x.text) }));
  const classicItems = loadClassicItems();
  const perItem = v3Items.map((item) => {
    const pairs = prevItems.map((prev) => {
      const l = lcsInfo(item.norm, prev.norm);
      return {
        other: `${prev.hexagram}:${prev.id}`,
        exact: item.norm === prev.norm,
        lcs: l.length,
        substring: l.a,
      };
    });
    pairs.sort((a, b) => b.lcs - a.lcs || a.other.localeCompare(b.other));
    const classicPairs = classicItems.map((prev) => {
      const l = lcsInfo(item.norm, prev.norm);
      return {
        source: prev.source,
        line: prev.line,
        label: prev.label,
        exact: item.norm === prev.norm,
        lcs: l.length,
        substring: l.a,
      };
    });
    classicPairs.sort((a, b) => b.lcs - a.lcs || a.line - b.line);
    return {
      id: item.id,
      text: item.text,
      norm: item.norm,
      exactMatches: pairs.filter((p) => p.exact).map((p) => p.other),
      maxLcs: pairs[0]?.lcs ?? 0,
      bestMatch: pairs[0] || null,
      sharedSubstringsGe4: allSharedSubstrings(item.norm, prevItems),
      classicMaxLcs: classicPairs[0]?.lcs ?? 0,
      classicBestMatch: classicPairs[0] || null,
      classicSharedGe4: allSharedSubstrings(item.norm, classicItems),
    };
  });
  const maxLcs = Math.max(...perItem.map((x) => x.maxLcs));
  const exactMatches = perItem.flatMap((x) => x.exactMatches.map((other) => ({ item: x.id, other })));
  const valuesDiffer = JSON.stringify(v3.values) !== JSON.stringify(v1.values) && JSON.stringify(v3.values) !== JSON.stringify(v2.values);
  return {
    schema: 'daoshu.self-generated-yaoci-cycle3-novelty/v1',
    generatedAt: new Date().toISOString(),
    scope: {
      generated: 'v3 all items vs v1/v2 all generated text items (hexagram/changed-hexagram texts, 6 original lines, all changed lines)',
      classic: 'only cui-hexagram.txt and zhouyi-weiji.txt line texts in repo; direct code-point match, no traditional-to-simplified conversion and not a full 64-hexagram/classics search',
      normalization: 'remove everything except Han script characters',
    },
    values: { v1: v1.values, v2: v2.values, v3: v3.values, v3DiffersFromBoth: valuesDiffer },
    prevItemCount: prevItems.length,
    v3ItemCount: v3Items.length,
    exactMatches,
    maxLcs,
    gate: valuesDiffer && exactMatches.length === 0 && maxLcs <= 6,
    perItem,
    classicMaxLcs: Math.max(...perItem.map((x) => x.classicMaxLcs)),
    classicExactMatches: perItem.flatMap((x) => x.classicBestMatch?.exact ? [{ item: x.id, label: x.classicBestMatch.label, source: x.classicBestMatch.source, line: x.classicBestMatch.line }] : []),
    sharingNote: 'C4 gate allows max LCS <= 6 Han characters; all shared >=4-char substrings and classic overlaps are disclosed, not claimed as completely novel.',
  };
}
