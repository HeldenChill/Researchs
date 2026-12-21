// Census without the thermal gate (owner override 2026-12-20). Writes out/census/census.json and rows.json.
import fs from 'node:fs';
import { enumerate, classify, keyOf, BOUNDS } from '../../tree-generation/lib.mjs';

const seen = new Set(), rows = [];
let raw = 0, dup = 0;
for (const s of enumerate()) {
  raw++;
  const k = keyOf(s);
  if (seen.has(k)) { dup++; continue; }
  seen.add(k);
  const c = classify(s);
  rows.push({ key: c.key, status: c.status, reason: c.reason ?? null, rule: c.rule ? JSON.stringify(c.rule) : null, hears: c.hears, emits: c.emits, outputs: c.outputs, s: c.sentence });
}
const count = (list, f) => list.reduce((m, r) => { const k = f(r); m[k] = (m[k] ?? 0) + 1; return m; }, {});
const byRule = new Map();
let twins = 0;
for (const r of rows) if (r.rule) { if (byRule.has(r.rule)) twins++; else byRule.set(r.rule, r.key); }
const expected = Object.values(BOUNDS).reduce((n, l) => n * l.length, 1);
const census = { raw, expected, duplicates: dup, unique: rows.length, distinctEngineRules: byRule.size, engineTwins: twins,
  status: count(rows, (r) => r.status), reasons: count(rows.filter((r) => r.reason), (r) => `${r.status}: ${r.reason.split(';')[0]}`) };
fs.mkdirSync('out/census', { recursive: true });
fs.writeFileSync('out/census/rows.json', JSON.stringify(rows));
fs.writeFileSync('out/census/census.json', JSON.stringify(census, null, 2));
console.log(JSON.stringify(census, null, 2));
