// Self-check: both reach changes apply before hands and breeding; pooled scoring reproduces the lab.
import assert from 'node:assert';
import { CONFIGS, cfgOf, staticRun } from './reach-lib.mjs';
import { makeState } from './srcx/board.js';
import { startSeason } from './srcx/economy.js';
import { placeTree } from './srcx/board.js';
import { runWaves } from './srcx/waves.js';
import { reactionsOf } from './reach-lib.mjs';
export const EX = [['Aspen', 1, 4, 5, 4], ['Oak', 1, 3, 5, 2], ['Birch', 0, 2, 3, 0], ['Willow', 1, 2, 3, 0], ['Rowan', 2, 5, 4, 0],
  ['Strangler Fig', 3, 4, 6, 4], ['Willow', 4, 3, 10, 0], ['Rowan', 5, 4, 5, 8], ['Elder', 5, 2, 5, 2], ['Hawthorn', 6, 1, 4, 0], ['Willow', 7, 0, 3, 0], ['Rowan', 7, 1, 4, 0], ['Willow', 7, 2, 3, 0]];
for (const [c, want] of Object.entries(CONFIGS)) {
  const s = makeState(1, cfgOf(c));
  for (const n of ['Aspen', 'Elder']) assert.deepEqual(s.pool.find((g) => g.name === n).rules[0].reach, want[n]);
  let dealt = 0;
  for (let i = 0; i < 40; i++) { startSeason(s); for (const g of s.hand) if (want[g.name]) { assert.deepEqual(g.rules[0].reach, want[g.name]); dealt++; } }
  assert(dealt > 0);
  // Lab example board, 8 x 8, lab ages and soil.
  const e = makeState(1, cfgOf(c, { boardSize: 8 })), g = (n) => structuredClone(e.pool.find((p) => p.name === n));
  for (const [n, x, y, age, soil] of EX) { placeTree(e, g(n), x, y, { age }); e.cells.get(`${x},${y}`).soil = soil; }
  const t = placeTree(e, g('Willow'), 0, 5);
  const { emit } = await import('./srcx/waves.js'); emit(e, 'neighbor planted', t, t, t, 'player'); runWaves(e, []);
  const r = reactionsOf(e.chainLog)[0];
  console.log(`${c}: lab example ${r.P} x ${r.B} = ${r.V}, depth ${r.depth}, fires ${r.fires}`);
  if (c === 'Base') assert.equal(r.V, 1235);
}
const o = makeState(1, cfgOf('Base')), g = (n) => structuredClone(o.pool.find((p) => p.name === n));
const oak = placeTree(o, g('Oak'), 3, 3, { age: 5 }); o.cells.get('3,3').soil = 2;
for (const [n, x, y] of [['Birch', 2, 3], ['Willow', 4, 3], ['Willow', 3, 4]]) placeTree(o, g(n), x, y, { age: 2 });
runWaves(o, [{ tree: oak, i: 0 }]); assert.equal(reactionsOf(o.chainLog)[0].V, 60);
console.log('single Oak 60; ok');
