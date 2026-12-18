// Section 3: spread relative to best policy with whole-seed bootstrap, final / peak / cumulative kept separate.
// cumulative (policies.mjs) = sum of year-end Vitality totals, so a gain in year y is counted (21 - y) times.
// Added here: area-free "mean yearly gain" = final / 20 is the same ranking as final; so we also report
// late share = gain in the last 20 seasons / final, to show who is still growing when the game stops.
import { readFileSync, writeFileSync } from 'node:fs';
import { mean, bootSeeds } from './lib.mjs';
const rows = readFileSync(new URL('../results/decisions/policies-hold.jsonl', import.meta.url), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const sat = {}; for (const f of ['saturation-F2r3.json', 'saturation-F2r2_F4r2_A_B_A16_E.json']) Object.assign(sat, JSON.parse(readFileSync(new URL(`../results/audit/${f}`, import.meta.url))));
const L = (v) => Math.log1p(Math.max(0, v)), BASE = ['cluster', 'spread', 'wait', 'sacrifice'];
const out = {};
for (const r of [...new Set(rows.map((x) => x.roster))]) {
  const R = rows.filter((x) => x.roster === r), pols = [...new Set(R.map((x) => x.policy))], seeds = [...new Set(R.map((x) => x.seed))];
  const groups = seeds.map((s) => R.filter((x) => x.seed === s));
  const gm = (g, p, m) => Math.exp(mean(g.flat().filter((x) => x.policy === p).map((x) => L(x[m]))));
  const o = out[r] = {};
  for (const m of ['vitality', 'peak', 'cumulative']) {
    const rel = (p) => (g) => gm(g, p, m) / Math.max(...pols.map((q) => gm(g, q, m)));
    const relC = (p) => (g) => gm(g, p, m) / gm(g, 'cluster', m);
    o[m] = Object.fromEntries(BASE.map((p) => [p, { rel: rel(p)(groups), CI: bootSeeds(groups, rel(p), 1000), vsCluster: relC(p)(groups), vsClusterCI: bootSeeds(groups, relC(p), 1000) }]));
  }
  // Paired per-seed: does spread beat cluster on final?
  const pw = seeds.map((s) => { const c = R.find((x) => x.seed === s && x.policy === 'cluster'), p = R.find((x) => x.seed === s && x.policy === 'spread'); return c && p ? Math.sign(p.vitality - c.vitality) : 0; });
  o.spreadBeatsClusterSeeds = pw.filter((x) => x > 0).length; o.of = pw.length;
  for (const p of ['cluster', 'spread']) { const g = sat[`${r}|${p}`]; if (!g) continue; o[`${p}_lateShare`] = mean(g.map((x) => { const last = x.trace.filter((t) => t[0] >= 60).reduce((a, t) => a + t[9], 0); return x.vitality ? last / x.vitality : 0; })); o[`${p}_full`] = g.filter((x) => x.fullAt !== null).length; o[`${p}_noChoiceMean`] = mean(g.map((x) => x.noChoiceSeasons)); }
  const f = (x) => `${x.rel.toFixed(2)} [${x.CI[0].toFixed(2)},${x.CI[1].toFixed(2)}]`;
  console.log(r, 'final', BASE.map((p) => `${p} ${f(o.vitality[p])}`).join(' '), '| spread peak', f(o.peak.spread), 'cum', f(o.cumulative.spread), '| spread>cluster seeds', o.spreadBeatsClusterSeeds, '/', o.of, '| late share c/s', o.cluster_lateShare?.toFixed(2), o.spread_lateShare?.toFixed(2), '| full c/s', o.cluster_full, o.spread_full, 'noChoice c', o.cluster_noChoiceMean?.toFixed(1));
}
writeFileSync(new URL('../results/audit/policy-uncertainty.json', import.meta.url), JSON.stringify(out, null, 1));
