// Freeze the 18 delivered panel files after the two discussion rounds.
// Do not rerun this after the files are frozen; check.mjs compares against it.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const cases = JSON.parse(fs.readFileSync(path.join(here, 'cases.json'), 'utf8')).cases;
const roles = ['xiang', 'xingduan', 'fandu'];
const hashes = {};
for (const c of cases) {
  for (const round of [1, 2]) {
    for (const role of roles) {
      const rel = `panels/${c.id}-round${round}-${role}.md`;
      const bytes = fs.readFileSync(path.join(here, rel));
      hashes[rel] = createHash('sha256').update(bytes).digest('hex');
    }
  }
}
fs.mkdirSync(path.join(here, 'evidence'), { recursive: true });
fs.writeFileSync(path.join(here, 'evidence', 'panel-hashes.json'), JSON.stringify(hashes, null, 2) + '\n');
console.log(JSON.stringify({ panel_files: Object.keys(hashes).length, hashes }, null, 2));
