// Part 2b. Legal plans: chain A B C, six placements, every order of seven cards. Cultivating A, B or both must be paid for in cards and seasons.
//   SA SB scorer woken by A or B   KA KB converter 2 on A or B   DA depositor 1 on A   AB BA mover 4 between A and B
// Run: node spread-legal.mjs <delta> <head|split|second> > results/legal-<delta>-<where>.jsonl      Summary: node spread-legal.mjs sum files...
import { state, at, g, put, add, deposit, convert, transfer, wake, r2, table, HS, SQ, every, walk, jsonl, runSeason } from './util.mjs';
import { formatChain } from '../../../src/replay.js';
const CROSS = { range: 1, shape: 'cross' }, A = [2, 2], B = [3, 2];
const scorer = (tag) => g(`S${tag}`, { when: { on: 'activate' }, reach: SQ, filter: { tags: [tag] }, do: [add(10)] });
const CARD = { SA: scorer('A'), SB: scorer('B'), KA: g('KA', every('A', convert(2))), KB: g('KB', every('B', convert(2))), DA: g('DA', every('A', deposit(1))),
  AB: g('AB', [every('A', transfer(4, 'in')), every('B', transfer(4, 'out'))]), BA: g('BA', [every('B', transfer(4, 'in')), every('A', transfer(4, 'out'))]) };
const onlyA = [[1, 2], [1, 1], [1, 3]], onlyB = [[4, 1], [4, 3]], both = [[2, 1], [3, 1], [2, 3], [3, 3]];
const SITES = { SA: [...onlyA, ...both], KA: [...onlyA, ...both], DA: [...onlyA, ...both], SB: [...onlyB, ...both], KB: [...onlyB, ...both], AB: both, BA: both };
const STOCK = { head: [24, 0], split: [12, 12], second: [0, 24] };
function start(delta, where) {
  const s = state({ boardSize: 6, soilDelta: delta, soilChargeCaptured: process.env.CAPTURED === '1' });
  put(s, g('A', { when: { every: 1 }, reach: SQ, filter: { tags: ['B', 'SA'] }, do: [wake] }), ...A);
  put(s, g('B', { when: { on: 'activate' }, reach: SQ, filter: { tags: ['C', 'SB'] }, do: [wake] }), ...B);
  put(s, g('C', { when: { on: 'activate' }, reach: CROSS, filter: { tags: ['Z'] }, do: [add(20)] }), 4, 2); put(s, g('Z', []), 5, 2);
  at(s, ...A).p = STOCK[where][0]; at(s, ...B).p = STOCK[where][1];
  return s;
}
const place = (s, c) => { const q = SITES[c].find(([x, y]) => !at(s, x, y).tree); if (!q) return false; put(s, CARD[c], ...q); return true; };
const kind = (seq) => { const a = seq.includes('KA'), b = seq.includes('KB'); return a && b ? 'both' : a ? 'head' : b ? 'second' : 'none'; };
const replay = (delta, where, seq, H) => { const s = start(delta, where); for (let t = 0; t < H; t++) { if (seq[t]) place(s, seq[t]); runSeason(s, null); } return s; };
const [mode, where] = process.argv.slice(2);
if (mode === 'sum') {
  const R = jsonl(process.argv.slice(3)).sort((a, b) => a.delta - b.delta);
  console.log(table(['Stock', 'δ', 'Seasons', 'Both cells', 'V', 'Head only', 'V', 'Second only', 'V', 'No converter', 'V', 'Winner'], R.map((r) => [r.where, r.delta, r.H, ...['both', 'head', 'second', 'none'].flatMap((k) => [r[k][0].join(' '), r2(r[k][1])]), r.winner])));
  const n = {}; R.forEach((r) => (n[`${r.where}: ${r.winner}`] = (n[`${r.where}: ${r.winner}`] ?? 0) + 1)); console.log('\n', n);
} else if (mode === 'trace') { // node spread-legal.mjs trace <where> <delta> <H> <cards...>
  const [, , , w, d, H, ...seq] = process.argv, s = replay(Number(d), w, seq, Number(H));
  for (let t = 0; t < Number(H); t++) console.log(`Season ${t}${seq[t] ? ` plant ${seq[t]}` : ''}\n${formatChain(s, t).join('\n')}`);
  console.log('V', s.vitality, 'A', at(s, ...A).mc, at(s, ...A).p, 'B', at(s, ...B).mc, at(s, ...B).p);
} else {
  const delta = Number(mode), top = {};
  walk(start(delta, where), Object.keys(CARD), place, 6, (seq, V) => { const k = kind(seq); for (const H of HS) { const t = (top[H] ??= {}); if (!t[k] || V[H] > t[k][1] + 1e-9) t[k] = [seq, V[H]]; } });
  for (const H of HS) {
    for (const k of Object.keys(top[H])) if (Math.abs(replay(delta, where, top[H][k][0], H).vitality - top[H][k][1]) > 1e-6) throw new Error('replay differs');
    const t = top[H], max = Math.max(...Object.values(t).map((x) => x[1])), win = Object.keys(t).filter((k) => t[k][1] > max - 1e-9);
    console.log(JSON.stringify({ delta, where, H, ...t, winner: win.join(' = ') })); }
}
