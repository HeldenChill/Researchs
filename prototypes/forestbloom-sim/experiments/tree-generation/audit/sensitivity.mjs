// Section 2: all seven rosters under both rules. node audit/sensitivity.mjs -> results/audit/sensitivity.json
import { writeFileSync } from 'node:fs';
import { loadRoster, clusterSkipPairs, horizonFlip, RULES, H, mean, bootSeeds } from './lib.mjs';
const names = (process.argv[2] ?? 'F2r3,F2r2,F4r2,A,B,A16,E').split(',');
const flipStat = (signs) => { const n = signs.length, p = signs.filter((x) => x > 0).length / n, m = signs.filter((x) => x < 0).length / n; return 2 * Math.min(p, m); };
const out = {};
for (const r of names) {
  const { seeds, dup, files } = loadRoster(r);
  const { pairs, missing } = clusterSkipPairs(seeds);
  const R = out[r] = { files, seeds: seeds.length, seedIds: [seeds[0]?.seed, seeds.at(-1)?.seed], unique: new Set(seeds.map((s) => s.seed)).size, dup: dup.length, dupIdentical: dup.every((d) => d.identical), pairs: pairs.length, missing, byH: {}, horizon: {}, context: {} };
  for (const h of H) {
    const ps = pairs.filter((p) => p.k[h]);
    const cats = {}; for (const p of ps) { const c = p.k[h]; const key = c.cat === 'W+T' ? `W${c.p}+T${c.t}` : c.cat === 'L+T' ? `L${c.m}+T${c.t}` : c.cat === 'X' ? `X(+${c.p},-${c.m},=${c.t})` : c.cat; cats[key] = (cats[key] ?? 0) + 1; }
    const top = { W: 0, L: 0, T: 0, 'W+T': 0, 'L+T': 0, X: 0 }; for (const p of ps) top[p.k[h].cat]++;
    const groups = seeds.map((s) => ps.filter((p) => p.seed === s.seed));
    const rate = (rule, v) => (g) => { const a = g.flat(); return a.length ? a.filter((p) => rule(p.k[h]) === v).length / a.length : null; };
    const cov = (rule) => (g) => { const a = g.flat(); return a.length ? a.filter((p) => !Number.isNaN(rule(p.k[h]))).length / a.length : null; };
    R.byH[h] = { n: ps.length, top, detail: cats, meanLogEffect: mean(ps.map((p) => p.mag[h])), meanLogEffectCI: bootSeeds(groups, (g) => { const a = g.flat(); return a.length ? mean(a.map((p) => p.mag[h])) : null; }) };
    for (const [n, rule] of Object.entries(RULES)) {
      R.byH[h][n] = { coverage: cov(rule)(groups), coverageCI: bootSeeds(groups, cov(rule)), plant: rate(rule, 1)(groups), plantCI: bootSeeds(groups, rate(rule, 1)), skip: rate(rule, -1)(groups), tie: rate(rule, 0)(groups) };
      // Within-card context reversal (original obsF6_plant): per card with >=5 directional-or-tie calls, 2 min(p,m), averaged.
      const byCard = {}; for (const p of ps) { const v = rule(p.k[h]); if (!Number.isNaN(v)) (byCard[p.card] ??= []).push({ v, seed: p.seed }); }
      const cardF = (g) => { const set = new Set(g.flatMap((x) => x.map((p) => p.id))); const bc = {}; for (const p of g.flat()) { const v = rule(p.k[h]); if (!Number.isNaN(v)) (bc[p.card] ??= []).push(v); } const f = Object.values(bc).filter((v) => v.length >= 5).map(flipStat); return f.length ? mean(f) : null; };
      R.byH[h][n].contextReversal = cardF(groups); R.byH[h][n].contextReversalCI = bootSeeds(groups, cardF, 500);
    }
  }
  for (const [n, rule] of Object.entries(RULES)) {
    const groups = seeds.map((s) => pairs.filter((p) => p.seed === s.seed));
    const f = horizonFlip(pairs, rule);
    R.horizon[n] = { ...f, flipped: undefined, flippedIds: f.flipped,
      conditionalCI: bootSeeds(groups, (g) => horizonFlip(g.flat(), rule).conditional), perEligibleCI: bootSeeds(groups, (g) => horizonFlip(g.flat(), rule).perEligible) };
  }
  // Rule-free horizon check: sign of mean log effect at 6 vs 20, among pairs with |mean log effect| >= 0.05 at both.
  const both = pairs.filter((p) => p.k[6] && p.k[20] && Math.abs(p.mag[6]) >= 0.05 && Math.abs(p.mag[20]) >= 0.05);
  const groups = seeds.map((s) => both.filter((p) => p.seed === s.seed));
  const fr = (g) => { const a = g.flat(); return a.length ? a.filter((p) => Math.sign(p.mag[6]) !== Math.sign(p.mag[20])).length / a.length : null; };
  R.horizon.meanEffect = { n: both.length, flips: both.filter((p) => Math.sign(p.mag[6]) !== Math.sign(p.mag[20])).length, rate: fr(groups), CI: bootSeeds(groups, fr) };
}
writeFileSync('results/audit/sensitivity.json', JSON.stringify(out, null, 1));
const pc = (x) => (x === null || x === undefined ? '-' : (x * 100).toFixed(1));
const ci = (c) => `[${pc(c[0])},${pc(c[1])}]`;
console.log('roster seeds uniq dup pairs | horizon noOpp: both flips cond CI perElig | strict: both flips cond CI perElig | meanEffect n flips rate CI');
for (const [r, R] of Object.entries(out)) {
  const a = R.horizon.noOpp, b = R.horizon.strict, m = R.horizon.meanEffect;
  console.log(r, R.seeds, R.unique, R.dup, R.pairs, '|', a.both, a.flips, pc(a.conditional), ci(a.conditionalCI), pc(a.perEligible), '|', b.both, b.flips, pc(b.conditional), ci(b.conditionalCI), pc(b.perEligible), '|', m.n, m.flips, pc(m.rate), ci(m.CI));
}
console.log('\nroster h | top cats | noOpp cov plant ctxRev CI | strict cov plant ctxRev CI | meanLog CI');
for (const [r, R] of Object.entries(out)) for (const h of H) { const x = R.byH[h]; console.log(r, h, JSON.stringify(x.top), '|', pc(x.noOpp.coverage), pc(x.noOpp.plant), x.noOpp.contextReversal?.toFixed(2), ci(x.noOpp.contextReversalCI.map((v) => v)), '|', pc(x.strict.coverage), pc(x.strict.plant), x.strict.contextReversal?.toFixed(2), ci(x.strict.contextReversalCI), '|', x.meanLogEffect.toFixed(3), x.meanLogEffectCI.map((v) => v.toFixed(3)).join(',')); }
