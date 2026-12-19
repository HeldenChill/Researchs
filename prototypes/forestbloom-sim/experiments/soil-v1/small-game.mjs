// Exhaustive small game: one placement per season for T seasons, then the board runs on to season H. Every sequence is played.
// Land: a 3-tree chain A B C fires each season. Choices each season, each placed around A:
//   S scorer woken by A (+10 base back through A)   K converter (2 Potential per season on A)
//   D depositor (2 Potential per season on A)       M mover (2 per season, rich patch next door to A)
// Run: node small-game.mjs > results/small-game.txt
import { state, at, g, put, add, deposit, convert, transfer, wake, CROSS, r2, table } from './lib.mjs';
import { runSeason } from '../../src/season.js';
import { cloneState } from '../../src/agent.js';
const SQ = { range: 1 }, A = [3, 3], T = 6, SIZE = 8;
const every = (reach, tags, step) => ({ when: { every: 1 }, reach, filter: { tags: [tags] }, do: [step] });
const CARD = {
  S: g('S', { when: { on: 'activate' }, reach: SQ, filter: { tags: ['A'] }, do: [add(10)] }),
  K: g('K', every(SQ, 'A', convert(2))), D: g('D', every(SQ, 'A', deposit(2))),
  M: g('M', [every(SQ, 'Patch', transfer(2, 'in')), every(SQ, 'A', transfer(2, 'out'))]),
};
const SITES = { M: [[2, 3], [2, 2], [2, 4]], S: [[4, 2], [4, 4], [3, 2], [3, 4], [2, 4], [2, 2], [2, 3]] };
SITES.K = SITES.D = SITES.S;
function start(cfg) {
  const s = state({ boardSize: SIZE, soilK: cfg.k, soilDelta: cfg.delta });
  put(s, g('A', { when: { every: 1 }, reach: SQ, filter: { tags: ['B', 'S'] }, do: [wake] }), ...A);
  put(s, g('B', { when: { on: 'activate' }, reach: CROSS, filter: { tags: ['C'] }, do: [add(10), wake] }), 4, 3);
  put(s, g('C', { when: { on: 'activate' }, reach: CROSS, filter: { tags: ['E'] }, do: [add(10)] }), 5, 3);
  put(s, g('E', []), 6, 3); put(s, g('Patch', []), 1, 3);
  at(s, ...A).p = cfg.pHead; at(s, 1, 3).p = cfg.pPatch;
  if (cfg.m0 !== undefined) at(s, ...A).m0 = cfg.m0;
  return s;
}
function step(s, card, cfg) { const c = SITES[card].find(([x, y]) => !at(s, x, y).tree); if (!c) return false; const x = structuredClone(CARD[card]); for (const r of x.rules) for (const d of r.do) if (cfg[card] !== undefined) d.amount = cfg[card]; put(s, x, ...c); runSeason(s, null); return true; }
const runOn = (s, n) => { for (let i = 0; i < n; i++) runSeason(s, null); return s.vitality; };
export function solve(cfg) {
  const all = [], cards = Object.keys(CARD);
  (function walk(s, seq) {
    if (seq.length === T) { all.push([seq, runOn(s, cfg.H - T)]); return; }
    for (const c of cards) { const n = cloneState(s); if (step(n, c, cfg)) walk(n, seq + c); }
  })(start(cfg), '');
  all.sort((p, q) => q[1] - p[1]);
  // Greedy: best gain of this season only, ties to S.
  let s = start(cfg), gseq = '';
  for (let t = 0; t < T; t++) { let top = null; for (const c of cards) { const n = cloneState(s), b = n.vitality; if (step(n, c, cfg) && (!top || n.vitality - b > top.v)) top = { v: n.vitality - b, n, c }; } s = top.n; gseq += top.c; }
  const key = (q) => [...q].sort().join(''), best = all[0], mix = key(best[0]), same = all.filter(([q]) => key(q) === mix);
  return { best: best[0], V: best[1], greedy: gseq, greedyV: runOn(s, cfg.H - T), noSoil: all.find(([q]) => /^S+$/.test(q))[1], mixes: new Set(all.filter((x) => x[1] >= 0.95 * best[1]).map((x) => key(x[0]))).size,
    orderLoss: 1 - same.at(-1)[1] / best[1], worst: all.at(-1), n: all.length };
}
const pct = (x) => `${r2(x * 100)}%`, show = (cfgs, cols) => console.log(table([...cols, 'Best order', 'V', 'All scorers', 'Gain over all scorers', 'Greedy order', 'Greedy loss', 'Mixes within 5%', 'Worst order of the best mix'],
  cfgs.map((c) => { const r = solve(c); return [...cols.map((k) => c[k]), r.best, r2(r.V), r2(r.noSoil), pct(r.V / r.noSoil - 1), r.greedy, pct(1 - r.greedyV / r.V), r.mixes, `-${pct(r.orderLoss)}`]; })));
const D = { k: 0.25, delta: 0.25, pHead: 8, pPatch: 24, H: 16 };
if (import.meta.main) {
  console.log(`# Small game, ${T} placements, all orders played. Defaults ${JSON.stringify(D)}\n\n## S1 Horizon\n`);
  show([6, 8, 12, 16, 24, 40].map((H) => ({ ...D, H })), ['H']);
  console.log('\n## S2 Charge per fire\n'); show([0, 0.1, 0.25, 0.5, 1].map((delta) => ({ ...D, delta })), ['delta']);
  console.log('\n## S3 Exchange ratio\n'); show([0.05, 0.125, 0.25, 0.5].map((k) => ({ ...D, k })), ['k']);
  console.log('\n## S4 Where the Potential is\n'); show([[0, 0], [8, 0], [24, 0], [0, 24], [0, 48], [8, 24]].flatMap(([pHead, pPatch]) => [12, 24].map((H) => ({ ...D, pHead, pPatch, H }))), ['pHead', 'pPatch', 'H']);
  console.log('\n## S6 Transport against local deposit (poor head, patch 48, H 16, converter 4 per season)\n');
  show([[2, 2], [2, 4], [2, 8], [1, 2], [1, 4], [0.5, 2], [0.5, 4], [0, 2], [0, 4]].map(([Dep, Mov]) => ({ ...D, pHead: 0, pPatch: 48, K: 4, D: Dep, M: Mov })), ['D', 'M']);
  console.log('\n## S7 Which land should the head stand on? Best play on each, patch empty\n');
  for (const delta of [0.25, 1]) console.log(table(['δ ' + delta + ', H', 'Good land, no Potential (M0 1.5, P 0)', 'Poor land, rich Potential (M0 0.5, P 24)', 'Ratio poor to good'], [6, 8, 12, 16, 24].map((H) => { const [p, q] = [[1.5, 0], [0.5, 24]].map(([m0, pHead]) => solve({ ...D, delta, H, m0, pHead, pPatch: 0 })); return [H, `${r2(p.V)} ${p.best}`, `${r2(q.V)} ${q.best}`, r2(q.V / p.V)]; })) + '\n');
  console.log('\n## S5 Natural Mult under the head\n'); show([0.5, 1, 1.5, 3].map((m0) => ({ ...D, m0 })), ['m0']);
}
