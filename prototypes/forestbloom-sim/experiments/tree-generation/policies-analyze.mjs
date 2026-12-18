// node policies-analyze.mjs <tag> : results/decisions/policies-<tag>.jsonl -> results/decisions/policies-summary-<tag>.json
// Thresholds fixed before the holdout run: viable = geometric mean >= 0.8 x best policy of that roster (as F5);
// distinct = centroid distance >= 1.0 pooled standard deviations over the standardized action+layout features.
import { readFileSync, writeFileSync } from 'node:fs';
const tag = process.argv[2] ?? 'sel';
const rows = readFileSync(`results/decisions/policies-${tag}.jsonl`, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const L = (v) => Math.log(1 + Math.max(0, v));
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / (xs.length || 1);
const ent = (o) => { const v = Object.values(o), t = v.reduce((a, b) => a + b, 0); return t ? Math.exp(-v.reduce((a, x) => a + (x ? (x / t) * Math.log(x / t) : 0), 0)) : 0; };
const BASE = ['cluster', 'spread', 'wait', 'sacrifice'];
const out = {};
for (const r of [...new Set(rows.map((x) => x.roster))]) {
  const R = rows.filter((x) => x.roster === r), pols = [...new Set(R.map((x) => x.policy))];
  const kinds = [...new Set(R.flatMap((g) => Object.keys(g.cards)))];
  // Layout features at season 40 (final boards saturate with snags, snagRot off). Falls back to final if the game ended earlier.
  const lay = (g) => g.snaps?.[40] ?? g.layout;
  const feat = (g) => [g.neighboursAtPlay, g.plays / g.seasons, g.plays ? g.storePlays / g.plays : 0, lay(g).treeNeighbours, lay(g).trees / 144, lay(g).snags / 144, lay(g).blight / 144,
    ...kinds.map((k) => (g.plays ? (g.cards[k] ?? 0) / g.plays : 0))];
  const F = R.map(feat), d = F[0].length;
  const mu = Array.from({ length: d }, (_, j) => mean(F.map((f) => f[j]))), sd = Array.from({ length: d }, (_, j) => Math.sqrt(mean(F.map((f) => (f[j] - mu[j]) ** 2))) || 1);
  const Z = new Map(R.map((g, i) => [g, F[i].map((x, j) => (x - mu[j]) / sd[j])]));
  const P = {};
  for (const p of pols) {
    const G = R.filter((g) => g.policy === p), z = G.map((g) => Z.get(g)), c = Array.from({ length: d }, (_, j) => mean(z.map((v) => v[j])));
    const spread = Math.sqrt(mean(z.map((v) => v.reduce((a, x, j) => a + (x - c[j]) ** 2, 0))));
    const worst = G.reduce((a, b) => (b.vitality < a.vitality ? b : a));
    P[p] = { games: G.length, guard: G.filter((g) => g.end === 'guard').length, timeout: G.filter((g) => g.end === 'timeout').length,
      gmFinal: Math.exp(mean(G.map((g) => L(g.vitality)))), gmCumulative: Math.exp(mean(G.map((g) => L(g.cumulative)))), gmPeak: Math.exp(mean(G.map((g) => L(g.peak)))),
      neighboursAtPlay: mean(G.map((g) => g.neighboursAtPlay)), playsPerSeason: mean(G.map((g) => g.plays / g.seasons)), trees: mean(G.map((g) => g.layout.trees)), trees40: mean(G.map((g) => lay(g).trees)), snags40: mean(G.map((g) => lay(g).snags)), fullAt: G.filter((g) => g.fullAt !== null).length ? mean(G.filter((g) => g.fullAt !== null).map((g) => g.fullAt)) : null, fullGames: G.filter((g) => g.fullAt !== null).length,
      blight: mean(G.map((g) => g.layout.blight)), births: mean(G.map((g) => g.births)), centroid: c, withinSpread: spread,
      losing: { seed: worst.seed, vitality: worst.vitality, end: worst.end, firstSeasons: worst.history.slice(0, 16), grid: worst.layout.grid } };
  }
  const best = Math.max(...pols.map((p) => P[p].gmFinal));
  for (const p of pols) { P[p].rel = P[p].gmFinal / best; P[p].viable = P[p].rel >= 0.8; }
  const dist = (a, b) => Math.sqrt(P[a].centroid.reduce((s, x, j) => s + (x - P[b].centroid[j]) ** 2, 0)) / Math.sqrt((P[a].withinSpread ** 2 + P[b].withinSpread ** 2) / 2 || 1);
  const sep = {};
  for (let i = 0; i < BASE.length; i++) for (let j = i + 1; j < BASE.length; j++) if (P[BASE[i]] && P[BASE[j]]) sep[`${BASE[i]}-${BASE[j]}`] = dist(BASE[i], BASE[j]);
  // Seed-level winner among the four base policies: does the best policy depend on the seed?
  const seeds = [...new Set(R.map((g) => g.seed))], win = {}, winAll = {};
  for (const sd of seeds) {
    const g = BASE.map((p) => R.find((x) => x.policy === p && x.seed === sd)).filter(Boolean);
    const top = g.reduce((a, b) => (b.vitality > a.vitality ? b : a)); win[top.policy] = (win[top.policy] ?? 0) + 1;
    const ga = R.filter((x) => x.seed === sd), ta = ga.reduce((a, b) => (b.vitality > a.vitality ? b : a)); winAll[ta.policy] = (winAll[ta.policy] ?? 0) + 1;
  }
  // Distinct viable set among base policies: viable and pairwise distance >= 1 (greedy by rel).
  const viable = BASE.filter((p) => P[p]?.viable).sort((a, b) => P[b].rel - P[a].rel), distinct = [];
  for (const p of viable) if (distinct.every((q) => dist(p, q) >= 1)) distinct.push(p);
  const specs = pols.filter((p) => p.startsWith('spec:'));
  const specDistinct = specs.filter((p) => P[p].viable && dist(p, 'cluster') >= 1);
  out[r] = { policies: P, separation: sep, seedWinnersBase: win, seedWinnerEffective: ent(win), seedWinnersAll: winAll, distinctViableBase: distinct, viableSpecialistsDistinctFromCluster: specDistinct };
  console.log(`\n== ${r}  seed winners (base) ${JSON.stringify(win)} eff ${ent(win).toFixed(2)} | all ${JSON.stringify(winAll)}`);
  for (const p of [...BASE, ...specs]) if (P[p]) console.log(`${p.padEnd(18)} gm ${P[p].gmFinal.toFixed(0).padStart(9)} rel ${P[p].rel.toFixed(2)} cum ${P[p].gmCumulative.toFixed(0).padStart(9)} peak ${P[p].gmPeak.toFixed(0).padStart(7)} nb@play ${P[p].neighboursAtPlay.toFixed(2)} plays/s ${P[p].playsPerSeason.toFixed(2)} trees40 ${P[p].trees40.toFixed(1)} snags40 ${P[p].snags40.toFixed(0)} full ${P[p].fullGames}@${P[p].fullAt?.toFixed(0)} blight ${P[p].blight.toFixed(1)} births ${P[p].births.toFixed(0)} guard ${P[p].guard} dCluster ${p === 'cluster' ? '-' : dist(p, 'cluster').toFixed(2)}`);
  console.log('separation', JSON.stringify(Object.fromEntries(Object.entries(sep).map(([k, v]) => [k, +v.toFixed(2)]))), 'distinct viable', JSON.stringify(distinct), 'specialists viable+distinct', specDistinct.length, '/', specs.length);
}
writeFileSync(`results/decisions/policies-summary-${tag}.json`, JSON.stringify(out, null, 1));
