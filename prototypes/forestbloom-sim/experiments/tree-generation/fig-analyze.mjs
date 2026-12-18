// node fig-analyze.mjs : reads results/fig/games.jsonl, writes results/fig/summary.json and prints tables.
import { readFileSync, writeFileSync } from 'node:fs';
import { firstDivergence } from './fig-study.mjs';
import { makeRng } from '../../src/rng.js';

const games = readFileSync('results/fig/games.jsonl', 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const loo = JSON.parse(readFileSync('results/loo.json', 'utf8'));
const L = (v) => Math.log(1 + v);
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / (xs.length || 1);
const q = (xs, p) => { const a = [...xs].sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(p * a.length))]; };
const out = {};

for (const r of [...new Set(games.map((g) => g.roster))]) {
  const G = games.filter((g) => g.roster === r);
  const bots = [...new Set(G.map((g) => g.bot))];
  const seeds = [...new Set(G.map((g) => g.seed))].sort((a, b) => a - b);
  const get = (arm, bot, seed) => G.find((g) => g.arm === arm && g.bot === bot && g.seed === seed);
  // 1. Reproduce the loo.json ratio (geometric mean over seeds then bots, truncated games counted at their last Vitality).
  const lm = (arm, b, f = () => true) => mean(seeds.filter((sd) => f(sd)).map((sd) => L(get(arm, b, sd).vitality)));
  const ratio = Math.exp(mean(bots.map((b) => lm('inert', b) - lm('fig', b))));
  const hist = loo.rosters[r].loo.find((x) => x.tree === 'Strangler Fig').retained;
  // 2. Endings by arm.
  const ends = {};
  for (const arm of ['fig', 'inert']) ends[arm] = Object.fromEntries(['complete', 'guard', 'timeout'].map((e) => [e, G.filter((g) => g.arm === arm && g.end === e).length]));
  // 3. Paired effects. d = log(1+V_inert) - log(1+V_fig). Common horizon = Vitality at the shorter game's last season.
  const pairs = [];
  for (const b of bots) for (const sd of seeds) {
    const f = get('fig', b, sd), n = get('inert', b, sd);
    const h = Math.min(f.rows.length, n.rows.length) - 1;
    const cum = (g) => g.rows.filter((x, i) => i <= h && (i + 1) % 4 === 0).reduce((a, x) => a + x.vit, 0);
    const peakSeason = (g) => Math.max(...g.rows.slice(0, h + 1).map((x) => x.gain));
    pairs.push({ bot: b, seed: sd, ends: `${f.end}/${n.end}`, complete: f.end === 'complete' && n.end === 'complete',
      d: L(n.vitality) - L(f.vitality), dCommon: L(n.rows[h].vit) - L(f.rows[h].vit), horizon: h + 1,
      dCum: L(cum(n)) - L(cum(f)), dPeak: L(peakSeason(n)) - L(peakSeason(f)), div: firstDivergence(f, n) });
  }
  // Seed bootstrap (resample seeds, all four bots kept per seed): mean paired log effect.
  const boot = (sel, key) => {
    const rng = makeRng(4242), xs = [];
    const bySeed = seeds.map((sd) => pairs.filter((p) => p.seed === sd && sel(p)).map((p) => p[key]));
    for (let k = 0; k < 2000; k++) { const v = []; for (let j = 0; j < seeds.length; j++) v.push(...bySeed[rng.int(seeds.length)]); if (v.length) xs.push(mean(v)); }
    const all = bySeed.flat();
    return { n: all.length, meanLog: mean(all), ratio: Math.exp(mean(all)), ci95: [Math.exp(q(xs, 0.025)), Math.exp(q(xs, 0.975))], inertWins: all.filter((x) => x > 0).length, figWins: all.filter((x) => x < 0).length };
  };
  const sets = { all: () => true, completePairs: (p) => p.complete, anyTruncated: (p) => !p.complete };
  const effects = {};
  for (const [k, f] of Object.entries(sets)) effects[k] = { final: boot(f, 'd'), commonHorizon: boot(f, 'dCommon'), cumulativeYearly: boot(f, 'dCum'), peakSeasonGain: boot(f, 'dPeak') };
  const perBot = Object.fromEntries(bots.map((b) => [b, { all: boot((p) => p.bot === b, 'd'), complete: boot((p) => p.bot === b && p.complete, 'd') }]));
  // 4. Mechanism counters per arm (mean per game, over completed games and over all).
  const sumRows = (g, f, h = g.rows.length) => g.rows.slice(0, h).reduce((a, x) => a + f(x), 0);
  const mech = {};
  for (const arm of ['fig', 'inert']) {
    const A = G.filter((g) => g.arm === arm);
    const m = (f) => mean(A.map(f));
    mech[arm] = {
      figRemovals: m((g) => g.trace.removedBy?.['Strangler Fig'] ?? 0), removedBlight: m((g) => g.trace['removed-blight'] ?? 0), removedOld: m((g) => g.trace.removed ?? 0),
      blightSpread: m((g) => g.trace.spread ?? 0), ageDeaths: m((g) => g.trace.age ?? 0), snagsCleared: m((g) => g.trace.cleared ?? 0), blightCleared: m((g) => g.trace.clearedBlight ?? 0),
      figGain: m((g) => g.gain['Strangler Fig'] ?? 0), rowanGain: m((g) => g.gain.Rowan ?? 0), hybridGain: m((g) => g.gain.hybrid ?? 0),
      figInHand: m((g) => g.inHand['Strangler Fig'] ?? 0), figPlanted: m((g) => g.planted['Strangler Fig'] ?? 0),
      treeSeasons: m((g) => sumRows(g, (x) => x.trees)), snagSeasons: m((g) => sumRows(g, (x) => x.snags)), blightSeasons: m((g) => sumRows(g, (x) => x.blight)),
      births: m((g) => g.rows.at(-1).births), soilEnd: m((g) => g.rows.at(-1).soil),
      // first 40 seasons only: every game reaches it (or ends), so truncation does not bias these.
      first40: { trees: m((g) => mean(g.rows.slice(0, 40).map((x) => x.trees))), snags: m((g) => mean(g.rows.slice(0, 40).map((x) => x.snags))), blight: m((g) => mean(g.rows.slice(0, 40).map((x) => x.blight))), vitLog: m((g) => L(g.rows[Math.min(39, g.rows.length - 1)].vit)) },
    };
  }
  const divs = pairs.map((p) => p.div);
  out[r] = { ratioReproduced: ratio, ratioHistorical: hist, ends, effects, perBot, mech,
    divergence: { none: divs.filter((d) => !d).length, kinds: divs.filter(Boolean).reduce((o, d) => ((o[d.kind] = (o[d.kind] ?? 0) + 1), o), {}), medianSeason: q(divs.filter(Boolean).map((d) => d.season), 0.5) },
    pairs: pairs.map(({ div, ...p }) => ({ ...p, divSeason: div?.season ?? null, divKind: div?.kind ?? null })) };
  const e = effects;
  console.log(`\n== ${r}  reproduced ${ratio.toFixed(3)}  historical ${hist.toFixed(3)}  ends fig ${JSON.stringify(ends.fig)} inert ${JSON.stringify(ends.inert)}`);
  for (const [k, v] of Object.entries(e)) console.log(k.padEnd(14), Object.entries(v).map(([m, x]) => `${m} ${x.ratio.toFixed(2)} [${x.ci95.map((c) => c.toFixed(2)).join(',')}] n${x.n} I${x.inertWins}/F${x.figWins}`).join(' | '));
  console.log('perBot', Object.entries(perBot).map(([b, x]) => `${b} ${x.all.ratio.toFixed(2)} (complete ${x.complete.ratio.toFixed(2)} n${x.complete.n})`).join('  '));
  console.log('divergence', JSON.stringify(out[r].divergence));
  for (const arm of ['fig', 'inert']) console.log(arm.padEnd(6), JSON.stringify(mech[arm], (k, v) => (typeof v === 'number' ? Math.round(v * 10) / 10 : v)));
}
writeFileSync('results/fig/summary.json', JSON.stringify(out, null, 1));
