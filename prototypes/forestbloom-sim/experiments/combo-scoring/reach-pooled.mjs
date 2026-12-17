// Legal result table: node reach-pooled.mjs legal|legal-local. For each hand seed and class, the best build found by any
// of the three searches, scored as the mean over 8 engine seeds not used in the search.
import { readFileSync } from 'node:fs';
import { CONFIGS, legalRun, dealHands, peak, med, mean } from './reach-lib.mjs';
const file = process.argv[2], extra = file.includes('local') ? { localListen: true } : {};
const L = JSON.parse(readFileSync(`reach-results/${file}.json`)).p2, H = [9001, 9002, 9003, 9004, 9005, 9006, 9007, 9008];
const f = (x) => (x >= 1e6 ? (x / 1e6).toFixed(2) + 'M' : Math.round(x).toLocaleString('en-US')), p = (x) => (100 * x).toFixed(0) + '%';
for (const T of [8, 16, 24, 32]) for (const c of Object.keys(CONFIGS)) {
  const B = { wide: [], deep: [] };
  for (let s = 1; s <= 6; s++) { const rows = L.filter((r) => r.b.T === T && r.config === c && r.seed === s).map((r) => H.map((h) => { const g = legalRun(c, r.g.map((q) => q.filter((a) => !a.off)), dealHands(s, T), h, { maxPlace: r.b.P, maxSeeds: r.b.S, extra }); return g; }));
    for (const cls of ['wide', 'deep']) { let best = { V: 0 };
      for (const gs of rows) { const ks = gs.map((g) => peak(g.rs, cls)), V = mean(ks.map((k) => k.V)); if (V <= best.V) continue;
        const k = (fn) => mean(ks.filter((x) => x.V).map(fn));
        best = { V, depth: k((x) => x.depth), fires: k((x) => x.fires), elders: k((x) => x.elders), distinctElders: k((x) => new Set(x.log.filter((e) => e.name === 'Elder').map((e) => e.listenerId)).size), elderShare: k((x) => x.elderShare), cum: mean(gs.map((g) => g.cum)), player: mean(gs.map((g) => g.rs.filter((r) => r.player).reduce((a, r) => a + r.V, 0) / g.cum)), placed: mean(gs.map((g) => g.placed)), seeds: mean(gs.map((g) => g.seeds)) }; }
      B[cls].push(best); } }
  const V = (cls) => B[cls].map((b) => b.V), ratio = V('deep').map((v, i) => v / V('wide')[i]);
  console.log(`${T} ${c}: wide ${f(med(V('wide')))} deep ${f(med(V('deep')))} found ${V('deep').filter(Boolean).length}/6, deep>wide ${ratio.filter((r) => r > 1).length}/6 [${ratio.map((r) => r.toFixed(2)).join(' ')}]`);
  for (const cls of ['wide', 'deep']) { const ok = B[cls].filter((b) => b.V), M = (k) => med(ok.map((b) => b[k])); if (ok.length) console.log(`    ${cls}: steps ${M('depth').toFixed(1)} fires ${M('fires').toFixed(0)} elder fires ${M('elders').toFixed(1)} distinct elders ${M('distinctElders').toFixed(1)} elder share ${p(M('elderShare'))} | placed ${M('placed').toFixed(0)} seeds ${M('seeds').toFixed(0)} | cumulative ${f(M('cum'))} planted ${p(M('player'))}`); }
}
