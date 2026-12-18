// node fig-sacrifice-analyze.mjs : summary of results/fig/sacrifice.jsonl -> results/fig/sacrifice-summary.json
import { readFileSync, writeFileSync } from 'node:fs';
import { makeRng } from '../../src/rng.js';
const rows = readFileSync('results/fig/sacrifice.jsonl', 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const L = (v) => Math.sign(v) * Math.log(1 + Math.abs(v));
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / (xs.length || 1);
const q = (xs, p) => { const a = [...xs].sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(p * a.length))]; };
const CMP = [['sacrifice', 'avoid'], ['sacrifice', 'skip'], ['avoid', 'skip'], ['actual', 'skip'], ['diagForcedKill', 'skip'], ['diagClearBlight', 'skip']];
const out = {};
for (const r of [...new Set(rows.map((x) => x.roster))]) {
  const R = rows.filter((x) => x.roster === r);
  const ctx = R.flatMap((x) => x.contexts.map((c) => ({ seed: x.seed, ...c })));
  out[r] = { seeds: R.length, eligibleMean: mean(R.map((x) => x.eligibleSeasons)), contexts: ctx.length, seedsUnder10: R.filter((x) => x.contexts.length < 10).map((x) => [x.seed, x.contexts.length]),
    noAvoidCell: ctx.filter((c) => !c.hasAvoid).length, noSacrificeCell: ctx.filter((c) => !c.hasSacrifice).length, cmp: {} };
  for (const [a, b] of CMP) for (const h of [6, 12, 20]) {
    const ok = ctx.filter((c) => c.res[a] && c.res[b]);
    const d = ok.map((c) => ({ seed: c.seed, x: L(c.res[a].at[h] ?? NaN) - L(c.res[b].at[h] ?? NaN), tie: Math.abs(c.res[a].at[h] - c.res[b].at[h]) <= 0.05 * Math.max(Math.abs(c.res[a].at[h]), Math.abs(c.res[b].at[h]), 1), guard: c.res[a].guard || c.res[b].guard })).filter((z) => Number.isFinite(z.x));
    const seeds = [...new Set(d.map((z) => z.seed))], by = seeds.map((s) => d.filter((z) => z.seed === s).map((z) => z.x)), rng = makeRng(99), bs = [];
    for (let k = 0; k < 2000; k++) { const v = []; for (let j = 0; j < seeds.length; j++) v.push(...by[rng.int(seeds.length)]); bs.push(mean(v)); }
    out[r].cmp[`${a}-vs-${b}@${h}`] = { n: d.length, excluded: ctx.length - ok.length, guardPairs: d.filter((z) => z.guard).length,
      aBetter: d.filter((z) => !z.tie && z.x > 0).length, ties: d.filter((z) => z.tie).length, bBetter: d.filter((z) => !z.tie && z.x < 0).length,
      ratio: Math.exp(mean(d.map((z) => z.x))), ci95: [Math.exp(q(bs, 0.025)), Math.exp(q(bs, 0.975))] };
  }
  const blight = (b) => mean(ctx.filter((c) => c.res[b]).map((c) => c.res[b].blightMean)), spread = (b) => mean(ctx.filter((c) => c.res[b]).map((c) => c.res[b].spread));
  out[r].blight20 = Object.fromEntries(['actual', 'sacrifice', 'avoid', 'skip', 'diagForcedKill', 'diagClearBlight'].map((b) => [b, { blightCellsMean: +blight(b).toFixed(2), spread: +spread(b).toFixed(2) }]));
  console.log(`\n== ${r} seeds ${R.length} contexts ${ctx.length} (eligible seasons/seed ${out[r].eligibleMean.toFixed(1)}; short seeds ${JSON.stringify(out[r].seedsUnder10)}; no avoid cell ${out[r].noAvoidCell}, no sacrifice cell ${out[r].noSacrificeCell})`);
  for (const [k, v] of Object.entries(out[r].cmp)) console.log(k.padEnd(32), `n${v.n} excl${v.excluded} guard${v.guardPairs}  A>${v.aBetter} tie${v.ties} B>${v.bBetter}  ratio ${v.ratio.toFixed(2)} [${v.ci95.map((c) => c.toFixed(2)).join(',')}]`);
  console.log('blight over next 20 seasons', JSON.stringify(out[r].blight20));
}
writeFileSync('results/fig/sacrifice-summary.json', JSON.stringify(out, null, 1));
