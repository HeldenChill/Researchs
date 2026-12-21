// Independent count from saved census batches (no re-enumeration). Run only with the live monitor up.
// Usage: node tally.mjs <batch dir>  -> census.json beside the batches.
import fs from 'node:fs';
import path from 'node:path';
import { BOUNDS } from '../../tree-generation/lib.mjs';

const dir = path.resolve(process.argv[2] ?? 'out/census');
const rows = fs.readdirSync(dir).filter((f) => /^b\d+\.json$/.test(f)).sort()
  .flatMap((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).rows);
const fail = [];
const expected = Object.values(BOUNDS).reduce((n, list) => n * list.length, 1);
rows.forEach((r, i) => { if (r.i !== i) fail.push(`index gap at ${i} (got ${r.i})`); });
if (rows.length !== expected) fail.push(`rows ${rows.length} != bounds product ${expected}`);

const uniq = rows.filter((r) => !r.dup);
if (new Set(uniq.map((r) => r.key)).size !== uniq.length) fail.push('unique rows repeat a key');
const count = (list, f) => list.reduce((m, r) => { const k = f(r); m[k] = (m[k] ?? 0) + 1; return m; }, {});
const byRule = new Map(), twins = [];
for (const r of uniq) if (r.rule) { if (byRule.has(r.rule)) twins.push(r.key); else byRule.set(r.rule, r.key); }

const census = { raw: rows.length, expected, duplicates: rows.length - uniq.length, unique: uniq.length,
  status: count(uniq, (r) => r.status), reasons: count(uniq.filter((r) => r.reason), (r) => `${r.status}: ${r.reason}`),
  engineTwins: twins.length, checks: fail.length ? fail : ['ok'] };
fs.writeFileSync(path.join(dir, 'census.json'), JSON.stringify(census, null, 2));
console.log(JSON.stringify(census, null, 2));
process.exit(fail.length ? 1 : 0);
