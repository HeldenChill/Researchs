// Scoped construction-difficulty pass for large legal budgets: node reach-difficulty.mjs <seasons> <config> <wide|deep> [local]
// All 6 hand seeds, 3 holdout RNG seeds; per placement 2 moves, 2 substitutions, 1 one-season delay.
import { readFileSync } from 'node:fs';
import { NAMES, legalRun, dealHands, peak, mean } from './reach-lib.mjs';
import { makeRng } from './srcx/rng.js';
const [T, c, cls] = [+process.argv[2], process.argv[3], process.argv[4]], H = [9001, 9002, 9003], r = makeRng(77);
const local = process.argv[5] === 'local', file = local ? 'legal-local' : 'legal';
const out = { move: [], substitute: [], delay: [] }; let crit = 0, n = 0, k = 0;
for (const w of JSON.parse(readFileSync(`reach-results/${file}.json`)).p2.filter((o) => o.b.T === T && o.config === c && o.cls === cls && o.met)) {
  k++; const plan = w.g.map((q) => q.filter((a) => !a.off)), hands = dealHands(w.seed, T), o = { maxPlace: w.b.P, maxSeeds: w.b.S, extra: local ? { localListen: true } : {} };
  const V = (P, D) => mean(H.map((h) => peak(legalRun(c, P, D, h, o).rs, 'any').V)), base = V(plan, hands);
  const g = legalRun(c, plan, hands, 101, o), last = peak(g.rs, cls).season, done = new Set(g.played.map((p) => `${p.q},${p.x},${p.y}`));
  plan.forEach((q, qi) => q.forEach((a, ai) => { if (qi > last || !done.has(`${qi},${a.x},${a.y}`)) return; n++; const mine = [];
    const alt = (kind, fn) => { const P = structuredClone(plan), D = structuredClone(hands); fn(P, D); const v = V(P, D) / base; out[kind].push(v); if (kind !== 'delay') mine.push(v); };
    for (const [dx, dy] of r.shuffle([[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]).slice(0, 2)) alt('move', (P) => { P[qi][ai].x += dx; P[qi][ai].y += dy; });
    for (const N of r.shuffle(NAMES.filter((N) => N !== hands[qi][a.c])).slice(0, 2)) alt('substitute', (P, D) => { D[qi][a.c] = N; });
    if (qi + 1 < T) alt('delay', (P, D) => { P[qi].splice(ai, 1); D[qi + 1].push(hands[qi][a.c]); P[qi + 1].unshift({ ...a, c: D[qi + 1].length - 1 }); });
    if (mean(mine) < 0.5) crit++; }));
}
const p = (x) => (100 * x).toFixed(0) + '%';
console.log(`${T} seasons ${cls} ${c}${local ? ' local' : ''} (${k} builds): ` + Object.entries(out).map(([m, a]) => `${m} kept ${p(mean(a))} break ${p(a.filter((v) => v < 0.5).length / a.length)} fine ${p(a.filter((v) => v >= 0.9).length / a.length)}`).join(' | ') + ` | critical ${(crit / k).toFixed(1)} of ${(n / k).toFixed(0)}`);
