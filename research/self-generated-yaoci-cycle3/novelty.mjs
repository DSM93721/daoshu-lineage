// Write the Cycle-03 novelty disclosure report. No network calls.
import fs from 'node:fs';
import path from 'node:path';
import { here, readJson, computeNovelty } from './novelty-lib.mjs';

const v1 = readJson('../self-generated-yaoci/hexagram.json');
const v2 = readJson('../self-generated-yaoci-cycle2/hexagram-v2.json');
const v3 = readJson('hexagram-v3.json');
const report = computeNovelty(v3, v1, v2);
fs.mkdirSync(path.join(here, 'evidence'), { recursive: true });
fs.writeFileSync(path.join(here, 'evidence', 'novelty-report.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({
  gate: report.gate,
  maxLcs: report.maxLcs,
  exactMatches: report.exactMatches,
  classicMaxLcs: report.classicMaxLcs,
  perItem: report.perItem.map((x) => ({
    id: x.id,
    maxLcs: x.maxLcs,
    bestMatch: x.bestMatch,
    sharedSubstringsGe4: x.sharedSubstringsGe4,
    classicMaxLcs: x.classicMaxLcs,
    classicBestMatch: x.classicBestMatch,
    classicSharedGe4: x.classicSharedGe4,
  })),
}, null, 2));
process.exit(report.gate ? 0 : 2);
