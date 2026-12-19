// Paired v1 against no depletion, growth over time, and largest games. Run: node paired.mjs results/matched-extended-*.jsonl
import { readFileSync } from 'node:fs';
import { med, r2, table } from './lib.mjs';
const R = process.argv.slice(2).flatMap((f) => readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l)));
const of = (b, a) => R.filter((r) => r.bot === b && r.arm === a), late = (r) => (r.byYear[19] - r.byYear[9]) / (r.byYear[9] || 1);
console.log(table(['Bot', 'Depletion / no depletion, median V ratio (seeds where depletion scored less)', 'Years 11 to 20 over years 1 to 10: scalar', 'v1', 'v1 no depletion', 'Mult spent / Mult made (v1)', 'Potential moved / supply'],
  [...new Set(R.map((r) => r.bot))].map((b) => { const p = of(b, 'v1'), n = of(b, 'v1 no depletion'), q = p.map((r) => r.V / n.find((x) => x.seed === r.seed).V);
    return [b, `${r2(med(q))} (${q.filter((x) => x < 1).length}/${q.length})`, ...['scalar', 'v1', 'v1 no depletion'].map((a) => r2(med(of(b, a).map(late)))), r2(med(p.map((r) => r.ledger.depleted / (0.25 * r.ledger.converted || 1)))), r2(med(p.map((r) => r.ledger.transferred / r.supply)))]; })));
