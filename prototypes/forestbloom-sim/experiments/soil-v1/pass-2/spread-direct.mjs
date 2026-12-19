// Part 2a. Scoring only: a fixed Mc budget is placed directly on cells, in every split of eighths. No placement costs.
// Run: node spread-direct.mjs <delta> > results/spread-<delta>.jsonl      Summary: node spread-direct.mjs sum files...
import { state, at, g, put, add, wake, r2, med, table, runSeason, SQ, jsonl } from './util.mjs';
const MARKS = [4, 8, 12, 16, 24], BUDGETS = [1, 2, 4, 8, 16];
// id: [x, y, wakes, base per target]. First letter R = timer. Sinks (Z) are silent.
export const BOARDS = {
  chain: { R: [1, 3, ['B'], 10], B: [2, 3, ['C'], 10], C: [3, 3, ['Z'], 10], Z: [4, 3] },
  'two branches': { R: [1, 3, ['B', 'C'], 5], B: [2, 2, ['Y'], 10], C: [2, 4, ['Z'], 10], Y: [3, 1], Z: [3, 5] },
  diamond: { R: [1, 3, ['B', 'C'], 5], B: [2, 2, ['D'], 10], C: [2, 4, ['D'], 10], D: [3, 3, ['Z'], 10], Z: [4, 3] },
  'two roots, one target': { R: [1, 2, ['C'], 10], R2: [1, 4, ['C'], 10], C: [2, 3, ['Z'], 10], Z: [3, 3] },
  'two separate scorers': { R: [1, 1, ['Y'], 10], R2: [1, 5, ['Z'], 10], Y: [2, 1], Z: [2, 5] } };
const TERRAIN = { flat: () => 1, 'good root': (id) => (id[0] === 'R' ? 1.5 : 0.5), 'poor root': (id) => (id[0] === 'R' ? 0.5 : 1.5) };
const TREES = { 'all score': null, 'relays, last scores': 'relay', 'aura +1 on the first tree': 'aura' };
export function build(board, { delta, terrain, trees, every = 1 }) {
  const B = BOARDS[board], s = state({ boardSize: 7, soilDelta: delta });
  for (const [id, [x, y, next, base]] of Object.entries(B)) {
    if (!next) { put(s, g(id, []), x, y); continue; }
    const lasts = next.every((n) => !B[n][2]), doing = trees === 'relays, last scores' && !lasts ? [wake] : [add(base), wake];
    put(s, g(id, { when: id[0] === 'R' ? { every: id === 'R2' ? 1 : every } : { on: 'activate' }, reach: SQ, filter: { tags: next }, do: doing }), x, y);
    at(s, x, y).m0 = TERRAIN[terrain](id);
  }
  if (trees.startsWith('aura')) put(s, g('Aura', { when: { always: true }, reach: SQ, filter: { tags: ['R'] }, do: [{ verb: 'boost', amount: 1 }] }), B.R[0] - 1, B.R[1]);
  return s;
}
export function play(board, cfg, alloc) {
  const s = build(board, cfg), B = BOARDS[board], out = {};
  for (const [id, mc] of Object.entries(alloc)) at(s, B[id][0], B[id][1]).mc = mc;
  for (let t = 1; t <= 24; t++) { runSeason(s, null); if (MARKS.includes(t)) out[t] = s.vitality; }
  return { out, s };
}
const splits = (n, k) => (k === 1 ? [[n]] : Array.from({ length: n + 1 }, (_, i) => splits(n - i, k - 1).map((r) => [i, ...r])).flat());
const cases = (delta) => Object.keys(BOARDS).flatMap((board) => Object.keys(TERRAIN).flatMap((terrain) => Object.keys(TREES).flatMap((trees) => [1, 2].map((every) => ({ board, delta, terrain, trees, every })))));
if (import.meta.main && process.argv[2] === 'sum') {
  const R = jsonl(process.argv.slice(3)).sort((a, b) => a.delta - b.delta), tally = (S) => { const w = S.filter((r) => r.spread > r.single + 1e-6), l = S.filter((r) => r.spread < r.single - 1e-6); return [`${w.length}`, `${S.length - w.length - l.length}`, `${l.length}`, w.length ? `${r2(100 * med(w.map((r) => r.spread / r.single - 1)))}%, ${r2(100 * Math.max(...w.map((r) => r.spread / r.single - 1)))}%` : '']; };
  const show = (title, key, vals) => console.log(`\n## By ${title}\n\n${table([title, 'Spread wins', 'Ties', 'Single wins', 'Gain when spread wins (median, largest)'], vals.map((v) => [v, ...tally(R.filter((r) => key(r) === v))]))}`);
  console.log(`${R.length} comparisons. Best split over two or more cells against the best single cell, same board, budget and horizon.`);
  show('board', (r) => r.board, Object.keys(BOARDS)); show('budget', (r) => r.budget, BUDGETS); show('δ', (r) => r.delta, [...new Set(R.map((r) => r.delta))]); show('seasons', (r) => r.H, MARKS);
  show('terrain', (r) => r.terrain, Object.keys(TERRAIN)); show('trees', (r) => r.trees, Object.keys(TREES)); show('root fires every', (r) => r.every, [1, 2]);
  const bucket = (r) => { const x = r.budget / (r.delta * Math.ceil(r.H / r.every)); return x < 0.5 ? 'under 0.5' : x < 1 ? '0.5 to 1' : x < 2 ? '1 to 2' : x < 4 ? '2 to 4' : '4 or more'; };
  for (const b of [null, ...Object.keys(BOARDS)]) { const S = R.filter((r) => !b || r.board === b); console.log(`\n## Budget divided by what one root cell can spend in the horizon${b ? `: ${b}` : ''}\n\n${table(['Ratio', 'Spread wins', 'Ties', 'Single wins', 'Gain when spread wins (median, largest)'], ['under 0.5', '0.5 to 1', '1 to 2', '2 to 4', '4 or more'].map((v) => [v, ...tally(S.filter((r) => bucket(r) === v))]))}`); }
  const even = R.filter((r) => r.even > r.single + 1e-6).length, root = R.filter((r) => r.singleAt[0] !== 'R').length;
  console.log(`\nAn even split beats the best single cell in ${even}. The best single cell is not a root in ${root}.`);
} else if (import.meta.main) {
  const delta = Number(process.argv[2]);
  for (const c of cases(delta)) { const ids = Object.keys(BOARDS[c.board]).filter((i) => BOARDS[c.board][i][2]); for (const budget of BUDGETS) {
    const runs = splits(8, ids.length).map((q) => ({ q, out: play(c.board, c, Object.fromEntries(ids.map((id, i) => [id, (q[i] * budget) / 8]))).out }));
    const even = play(c.board, c, Object.fromEntries(ids.map((id) => [id, budget / ids.length]))).out;
    for (const H of MARKS) { const best = (f) => runs.filter((r) => f(r.q.filter(Boolean).length)).reduce((a, b) => (b.out[H] > a.out[H] + 1e-9 ? b : a)), one = best((n) => n === 1), many = best((n) => n > 1);
      console.log(JSON.stringify({ ...c, budget, H, single: one.out[H], singleAt: ids[one.q.findIndex(Boolean)], spread: many.out[H], split: Object.fromEntries(ids.map((id, i) => [id, (many.q[i] * budget) / 8])), even: even[H] })); } } }
}
