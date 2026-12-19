// Growth, position and concentration on fixed chains. Run: node growth.mjs
import { state, at, g, put, chain, deposit, convert, CROSS, r2, table } from './lib.mjs';
import { runSeason } from '../../src/season.js';
const play = (s, n) => { const v = [], mc = []; for (let i = 0; i < n; i++) { const b = s.vitality; runSeason(s, null); v.push(s.vitality - b); mc.push(at(s, 1, 5).mc); } return { v, mc, V: s.vitality }; };

console.log('## G1 Renewing income against one charge per season (head of a 3-chain, 200 seasons, k 0.25)\n');
const rows = [];
for (const income of [0.5, 1, 1.5, 2]) for (const delta of [0, 0.25, 0.5]) {
  const s = state({ soilDelta: delta }); chain(s, 3);
  put(s, g('F', { when: { every: 1 }, reach: CROSS, filter: { tags: ['L0'] }, do: [deposit(income), convert(99)] }), 1, 4);
  const p = play(s, 200);
  rows.push([income, delta, r2(0.25 * income - delta), r2(p.mc[49]), r2(p.mc[199]), p.v[49], p.v[199]]);
}
console.log(table(['Potential per season', 'δ', 'k × income − δ', 'Mc at 50', 'Mc at 200', 'V per season at 50', 'at 200'], rows));

console.log('\n## G2 Growth degree: every cell of the chain is farmed (income 2, δ 0.25)\n');
const deg = [];
for (const L of [1, 2, 3, 4, 6]) for (const delta of [0, 0.25]) {
  const s = state({ soilDelta: delta }); chain(s, L);
  for (let i = 0; i < L; i++) put(s, g('F', { when: { every: 1 }, reach: CROSS, filter: { tags: [`L${i}`] }, do: [deposit(2), convert(99)] }), 1 + i, 4);
  const p = play(s, 800);
  deg.push([L, delta, p.v[0], p.v[99], Math.round(p.v[799]), r2(Math.log2(p.v[799] / p.v[399]))]);
}
console.log(table(['Chain length', 'δ', 'V season 1', 'season 100', 'season 800', 'Growth degree (log2 of 800 over 400)'], deg));

console.log('\n## G3 The same 8 Potential converted at once on one cell of a 3-chain (δ 0.25, 2 Mc)\n');
const pos = [], base = (() => { const s = state(); chain(s, 3); return play(s, 12).V; })();
for (const i of [0, 1, 2]) { const s = state(); chain(s, 3); at(s, 1 + i, 5).mc = 2; pos.push(['ABC'[i], play(s, 12).V - base]); }
{ const s = state(); chain(s, 3); for (let i = 0; i < 3; i++) at(s, 1 + i, 5).mc = 2 / 3; pos.push(['spread over A, B, C', r2(play(s, 12).V - base)]); }
console.log(table(['Where', 'Extra V over 12 seasons'], pos));

console.log('\n## G4 Concentration: total bonus from reserve Mc on one cell that fires with 10 base (δ 0.25)\n');
const con = [];
for (const mc of [0.25, 0.5, 1, 2, 4]) { const s = state(); chain(s, 1); at(s, 1, 5).mc = mc; const n = 40, x = play(s, n).V - 10 * n; con.push([mc, mc / 0.25, r2(x), r2(x / mc)]); }
console.log(table(['Starting Mc', 'Fires until empty', 'Total extra V', 'Extra V per Mult'], con));

console.log('\n## G5 Cost of firing often: fires per season on one cell, same income (2 per season), δ 0.25, 100 seasons\n');
const often = [];
for (const n of [1, 2, 3, 4]) {
  const s = state(); chain(s, 1);
  put(s, g('F', { when: { every: 1 }, reach: CROSS, filter: { tags: ['L0'] }, do: [deposit(2), convert(99)] }), 1, 4);
  const { placeStep, endSeason } = await import('../../src/economy.js'), L = at(s, 1, 5).tree;
  L.genome.rules.push({ when: { on: 'neighbor planted' }, reach: { range: 1 }, filter: { tags: ['L1'] }, do: [{ verb: 'add', amount: 10 }] });
  for (let t = 0; t < 100; t++) { for (let i = 1; i < n; i++) { placeStep(s, g('N', []), 0, 6); at(s, 0, 6).tree = null; s.trees = s.trees.filter((x) => x.genome.name !== 'N'); } endSeason(s); }
  often.push([n, r2(0.5 - 0.25 * n), r2(at(s, 1, 5).mc), r2(s.vitality)]);
}
console.log(table(['Fires per season', 'Net Mc per season', 'Mc at 100', 'Total V'], often));
