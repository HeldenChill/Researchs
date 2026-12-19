// Part 1. Land and transport: every legal order of six cards on the pass 1 chain.
// Run: node land.mjs <delta> [converter amount, default 2] > results/land-<delta>.jsonl      Summary: node land.mjs sum files...
import { state, at, g, put, add, deposit, convert, transfer, wake, r2, table, runSeason, HS, SQ, every, walk, jsonl } from './util.mjs';
const A = [3, 3], T = 6, CROSS = { range: 1, shape: 'cross' }, RATES = [[2, 2], [1, 2], [2, 4], [1, 4]];
const SITES = { M: [[2, 3], [2, 2], [2, 4]], S: [[4, 2], [4, 4], [3, 2], [3, 4], [2, 4], [2, 2], [2, 3]] }; SITES.K = SITES.D = SITES.S;
const deck = (D, M, K) => ({
  S: g('S', { when: { on: 'activate' }, reach: SQ, filter: { tags: ['A'] }, do: [add(10)] }), K: g('K', every('A', convert(K))), D: g('D', every('A', deposit(D))),
  M: g('M', [every('Patch', transfer(M, 'in')), every('A', transfer(M, 'out'))]) });
export function start({ delta, m0, pHead, pPatch }) {
  const s = state({ boardSize: 8, soilK: 0.25, soilDelta: delta, soilChargeCaptured: process.env.CAPTURED === '1' });
  put(s, g('A', { when: { every: 1 }, reach: SQ, filter: { tags: ['B', 'S'] }, do: [wake] }), ...A);
  put(s, g('B', { when: { on: 'activate' }, reach: CROSS, filter: { tags: ['C'] }, do: [add(10), wake] }), 4, 3);
  put(s, g('C', { when: { on: 'activate' }, reach: CROSS, filter: { tags: ['E'] }, do: [add(10)] }), 5, 3);
  put(s, g('E', []), 6, 3); put(s, g('Patch', []), 1, 3);
  Object.assign(at(s, ...A), { p: pHead, m0 }); at(s, 1, 3).p = pPatch;
  return s;
}
const placer = (cards) => (s, c) => { const q = SITES[c].find(([x, y]) => !at(s, x, y).tree); if (!q) return false; put(s, cards[c], ...q); return true; };
// Replays one order and follows the Potential.
function follow(cfg, cards, seq, H) {
  const s = start(cfg), place = placer(cards); let want = 0, got = 0, pulled = 0;
  for (let t = 0; t < H; t++) { if (seq[t]) place(s, seq[t]); runSeason(s, null); }
  for (const e of s.chainLog) for (const o of e.soil) { if (o.op === 'convert') { want += o.requested; got += o.actual; } if (o.op === 'transfer' && o.from === '1,3') pulled += o.actual; }
  const cells = [...s.cells.values()];
  return { V: s.vitality, generated: s.stats.soil.deposited, pulled, converted: got, unmet: want - got, leftHead: at(s, ...A).p, leftPatch: at(s, 1, 3).p, leftAll: cells.reduce((a, c) => a + c.p, 0), mcEnd: at(s, ...A).mc };
}
if (process.argv[2] === 'sum') {
  const R = jsonl(process.argv.slice(3)).sort((a, b) => a.delta - b.delta), cross = [];
  console.log('## Where each land wins (high M0 = M0 1.5 P 0; high P = M0 0.5 P 24)\n\nCell = winner and margin of high P over high M0.\n');
  for (const patch of [0, 24]) for (const [D, M] of RATES) cross.push(...[...new Set(R.map((r) => r.delta))].map((d) => [patch, `${D}, ${M}`, d, ...HS.map((H) => { const v = (l) => R.find((r) => r.delta === d && r.D === D && r.M === M && r.pPatch === patch && r.land === l && r.H === H).V, gap = r2(v('P') - v('M0')); return `${gap > 0 ? 'P' : gap < 0 ? 'M0' : 'tie'} ${gap}`; })]));
  console.log(table(['Patch', 'D, M rates', 'δ', ...HS.map((h) => `${h} seasons`)], cross));
  console.log('\n## What the mover adds\n\nBest order with movers allowed against the best without. Count of the 30 δ by horizon settings per row.\n');
  console.log(table(['Land', 'Patch', 'D, M rates', 'Mover helps', 'Tie', 'Median gain when it helps', 'Largest gain', 'δ where it helps'], ['M0', 'P'].flatMap((l) => [0, 24].flatMap((p) => RATES.map(([D, M]) => {
    const S = R.filter((r) => r.land === l && r.pPatch === p && r.D === D && r.M === M), w = S.filter((r) => r.V > r.noMover + 1e-9), gain = w.map((r) => r.V / r.noMover - 1).sort((a, b) => a - b);
    return [l, p, `${D}, ${M}`, `${w.length}/${S.length}`, S.length - w.length, w.length ? `${r2(100 * gain[gain.length >> 1])}%` : '', w.length ? `${r2(100 * gain.at(-1))}%` : '', [...new Set(w.map((r) => r.delta))].join(', ')]; })))));
  console.log('\n## Best orders and Potential flow at 16 seasons\n');
  console.log(table(['δ', 'Land', 'Patch', 'D, M', 'Best', 'V', 'Best without mover', 'V', 'All scorers', 'Generated', 'Pulled', 'Converted', 'Unmet conversion', 'Left on head', 'Left in patch'],
    R.filter((r) => r.H === 16).map((r) => [r.delta, r.land, r.pPatch, `${r.D}, ${r.M}`, r.best, r2(r.V), r.noMoverOrder, r2(r.noMover), r2(r.scorers), r.flow.generated, r.flow.pulled, r.flow.converted, r.flow.unmet, r.flow.leftHead, r.flow.leftPatch])));
} else {
  const delta = Number(process.argv[2]), K = Number(process.argv[3] ?? 2);
  for (const pPatch of [0, 24]) for (const [land, m0, pHead] of [['M0', 1.5, 0], ['P', 0.5, 24]]) for (const [D, M] of RATES) {
    const cfg = { delta, m0, pHead, pPatch }, cards = deck(D, M, K), top = {}, noM = {}, all = {};
    walk(start(cfg), 'SKDM', placer(cards), T, (seq, V) => { const q = seq.join(''); for (const H of HS) {
      if (!top[H] || V[H] > top[H][1]) top[H] = [q, V[H]];
      if (!q.includes('M') && (!noM[H] || V[H] > noM[H][1])) noM[H] = [q, V[H]];
      if (q === 'SSSSSS') all[H] = V[H]; } });
    for (const H of HS) { const flow = follow(cfg, cards, top[H][0], H); if (Math.abs(flow.V - top[H][1]) > 1e-6) throw new Error('replay differs');
      console.log(JSON.stringify({ delta, K, land, pPatch, D, M, H, best: top[H][0], V: top[H][1], noMover: noM[H][1], noMoverOrder: noM[H][0], scorers: all[H], flow })); }
  }
}
