// Recipes of merged breeding on the board, cfg.recipes. Recipe 1: a tree that clears the dead and wakes the living around it (L20).
import test from 'node:test';
import assert from 'node:assert/strict';
import { GROUP_PRESETS as KINDS } from '../src/presets.js';
import { mergeTrees } from '../src/merge.js';
import { CONFIG } from '../src/config.js';
import { makeState, placeTree } from '../src/board.js';
import { placeStep } from '../src/economy.js';
import { runWaves, emit } from '../src/waves.js';

const CFG = { ...CONFIG, presetSet: 'groups', chainMode: 'waves', scoring: 'd', seasonMode: 'multi', mutationChance: 0, boardSize: 6, recipes: ['wake'] };
const G = (n) => structuredClone(KINDS.find((p) => p.name === n));
const raiser = (more = {}) => { const g = { name: 'Raiser', breedAge: 5, breedCooldown: 3, ...mergeTrees(G('Rowan'), G('Aspen'), ['wake']) }; Object.assign(g.rules[0], more); return g; };
// Trees: genome or name, x, y, age. Dead trees: x, y.
function board(trees, dead = []) {
  const s = makeState(1, CFG);
  for (const [g, x, y, age = 3] of trees) placeTree(s, typeof g === 'string' ? G(g) : g, x, y, { age, countdown: [9] });
  for (const [x, y] of dead) s.cells.get(`${x},${y}`).snag = { tags: ['deadwood'], blight: false, fromId: 99, lived: 5 };
  s.answered = new Set();
  return s;
}
const dies = (s, x, y, seeds = []) => { emit(s, 'death', 99, null, { x, y }); runWaves(s, seeds); return s; };
const acts = (s) => s.chainLog.map((e) => [e.wave, e.name]);
const find = (s, name) => s.chainLog.find((e) => e.name === name);
const tree = (s, x, y) => s.cells.get(`${x},${y}`).tree;

test('a death: it clears, then the living in its reach wake', () => {
  const s = dies(board([[raiser(), 2, 2], ['Sequoia', 3, 2], ['Yew', 1, 1], ['Sequoia', 4, 4]], [[2, 3]]), 2, 3);
  assert.deepEqual(acts(s), [[1, 'Raiser'], [2, 'Yew'], [2, 'Sequoia']]); // row by row, and not the Sequoia at 4,4, two cells away
  assert.equal(s.cells.get('2,3').snag, null);
  assert.equal(find(s, 'Raiser').raised, 2);
  for (const n of ['Sequoia', 'Yew']) assert.deepEqual(find(s, n).wakers.map((w) => w.name), ['Raiser'], n);
  assert.deepEqual(s.trees.map((t) => t.worn), [undefined, undefined, undefined, undefined]); // free
});
test('the points of the woken pass through it, it makes none', () => {
  const s = dies(board([[raiser(), 2, 2], ['Sequoia', 3, 2, 4]], [[2, 3]]), 2, 3);
  assert.deepEqual([find(s, 'Raiser').base, s.vitality], [0, 40]);
});
test('a planted road of four steps without an Elder, across a gap', () => {
  // Aspen wakes its whole grove at step 2, so the last tree stands outside of it. The recipe tree reaches 2 cells.
  const s = board([['Aspen', 0, 2], ['Strangler Fig', 1, 2], ['Oak', 2, 2, 10], [raiser({ reach: { range: 2 } }), 3, 2], ['Yew', 5, 2]]);
  placeStep(s, G('Birch'), 0, 1);
  const road = acts(s).filter(([, n]) => n !== 'Oak');
  assert.deepEqual(road, [[1, 'Aspen'], [2, 'Strangler Fig'], [3, 'Raiser'], [4, 'Yew']]);
});
test('an Elder still hears the clearing', () => {
  const s = dies(board([[raiser(), 2, 2], ['Elder', 1, 3], ['Sequoia', 0, 4]], [[2, 3]]), 2, 3);
  assert.deepEqual(acts(s), [[1, 'Raiser'], [2, 'Elder'], [3, 'Sequoia']]);
});
test('two dead trees: each neighbor wakes once, with one waker', () => {
  const s = dies(board([[raiser(), 2, 2], ['Sequoia', 3, 2, 4]], [[2, 3], [1, 2]]), 2, 3);
  assert.deepEqual([s.cells.get('2,3').snag, s.cells.get('1,2').snag], [null, null]);
  assert.deepEqual([acts(s), find(s, 'Sequoia').wakers.length, find(s, 'Raiser').raised, s.vitality], [[[1, 'Raiser'], [2, 'Sequoia']], 1, 1, 40]);
});
test('another tree cleared it first: nobody wakes', () => {
  const s = dies(board([['Rowan', 1, 3], [raiser(), 2, 2], ['Sequoia', 3, 2]], [[2, 3]]), 2, 3);
  assert.deepEqual([acts(s), find(s, 'Raiser').raised], [[[1, 'Rowan'], [1, 'Raiser']], undefined]);
});
test('no dead tree: nobody wakes', () => {
  const s = board([[raiser({ when: { on: 'activate' } }), 2, 2], ['Sequoia', 3, 2]]);
  emit(s, 'activate', 99, tree(s, 2, 2), { x: 2, y: 2 });
  runWaves(s, []);
  assert.deepEqual([acts(s), find(s, 'Raiser').raised], [[[1, 'Raiser']], undefined]);
});
test('a neighbor that dies in the same step does not act', () => {
  const s = board([[raiser(), 2, 2], ['Strangler Fig', 4, 3], ['Oak', 3, 2, 10], ['Sequoia', 1, 1]], [[2, 3]]);
  dies(s, 2, 3, [{ tree: tree(s, 4, 3), i: 0 }]);
  assert.equal(tree(s, 3, 2), null);
  assert.deepEqual(acts(s).filter(([w]) => w === 2), [[2, 'Sequoia']]);
});
test('nobody around: it clears and wakes nobody', () => {
  const s = dies(board([[raiser(), 2, 2]], [[2, 3]]), 2, 3);
  assert.deepEqual([acts(s), find(s, 'Raiser').raised], [[[1, 'Raiser']], 0]);
});
