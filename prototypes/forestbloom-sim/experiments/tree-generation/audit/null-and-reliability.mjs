// Section 2 extra: (a) what each rule calls when there is no effect, (b) how much repeatable effect exists per horizon,
// (c) whether the repeatable effects at 6 and 20 seasons agree, without choosing a threshold rule.
// (a) sign-swap null: keep each pair's tie count, make every non-tied run a fair coin. Exact: m = non-tied runs;
//     noOpp calls a direction with probability 2*0.5^m (m >= 1), strict only when m = 5 (2/32).
//     (A first version rotated skip runs against themselves; that null cannot produce unanimous calls and was discarded.)
// (b) runs k != j have independent continuation seeds, so the mean cross-run product of log differences, minus the product
//     of means, estimates the variance of the true context effect. share = that / total single-run variance.
// (c) true-effect correlation between horizons = cross-run cov(6,20) / sqrt(trueVar6 * trueVar20).
// node audit/null-and-reliability.mjs -> results/audit/null-reliability.json
import { writeFileSync } from 'node:fs';
import { loadRoster, clusterSkipPairs, RULES, mean, bootSeeds } from './lib.mjs';
const out = {};
for (const r of 'F2r3,F2r2,F4r2,A,B,A16,E'.split(',')) {
  const { seeds } = loadRoster(r), { pairs } = clusterSkipPairs(seeds), o = out[r] = { null: {}, rel: {} };
  for (const h of [6, 12, 20]) {
    const c = { noOpp: 0, strict: 0, n: 0 }, real = { noOpp: 0, strict: 0, n: 0 };
    for (const p of pairs) if (p.k[h]) { const m = p.k[h].p + p.k[h].m; c.n++; if (m) c.noOpp += 2 * 0.5 ** m; if (m === 5) c.strict += 2 / 32; }
    for (const p of pairs) if (p.k[h]) { real.n++; for (const n of ['noOpp', 'strict']) if (Math.abs(RULES[n](p.k[h])) === 1) real[n]++; }
    o.null[h] = { nullDirectional: { noOpp: c.noOpp / c.n, strict: c.strict / c.n }, observedDirectional: { noOpp: real.noOpp / real.n, strict: real.strict / real.n } };
  }
  const groups = seeds.map((s) => pairs.filter((p) => p.seed === s.seed && p.k[6] && p.k[20]));
  const cross = (a, h1, h2) => { // cross-run covariance over pairs, k != j
    const m1 = mean(a.map((p) => mean(p.k[h1].d))), m2 = mean(a.map((p) => mean(p.k[h2].d)));
    return mean(a.map((p) => { const x = p.k[h1].d, y = p.k[h2].d; let t = 0; for (let k = 0; k < 5; k++) for (let j = 0; j < 5; j++) if (k !== j) t += (x[k] - m1) * (y[j] - m2); return t / 20; })); };
  const tot = (a, h) => { const m = mean(a.map((p) => mean(p.k[h].d))); return mean(a.flatMap((p) => p.k[h].d.map((x) => (x - m) ** 2))); };
  const share = (h) => (g) => { const a = g.flat(); return cross(a, h, h) / tot(a, h); };
  const corr = (g) => { const a = g.flat(), v = cross(a, 6, 6) * cross(a, 20, 20); return v > 0 && cross(a, 6, 6) > 0 ? cross(a, 6, 20) / Math.sqrt(v) : NaN; };
  for (const h of [6, 12, 20]) o.rel[h] = { share: share(h)(groups), CI: bootSeeds(groups, share(h), 500) };
  o.corr620 = { value: corr(groups), CI: bootSeeds(groups, corr, 500) };
  const P = (x) => (100 * x).toFixed(1), q = (x) => `${P(x.share)} [${P(x.CI[0])},${P(x.CI[1])}]`;
  console.log(r, [6, 12, 20].map((h) => `h${h} null/observed directional noOpp ${P(o.null[h].nullDirectional.noOpp)}/${P(o.null[h].observedDirectional.noOpp)} strict ${P(o.null[h].nullDirectional.strict)}/${P(o.null[h].observedDirectional.strict)} repeatable share ${q(o.rel[h])}`).join(' | '), '| corr 6-20', o.corr620.value.toFixed(2), o.corr620.CI.map((x) => x?.toFixed(2)).join(','));
}
writeFileSync(new URL('../results/audit/null-reliability.json', import.meta.url), JSON.stringify(out, null, 1));
