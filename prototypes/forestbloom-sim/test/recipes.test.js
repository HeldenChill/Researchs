// Recipes of merged breeding on the board, cfg.recipes. Recipe 1: a tree that clears the dead and wakes the living around it (L20).
// Recipe 2: a tree that clears the dead and puts the seed of one of them in the store (L21).
import test from 'node:test';
import assert from 'node:assert/strict';
import { GROUP_PRESETS as KINDS } from '../src/presets.js';
import { mergeTrees } from '../src/merge.js';
import { CONFIG } from '../src/config.js';
import { makeState, placeTree } from '../src/board.js';
import { endSeason, placeStep, play, startSeason } from '../src/economy.js';
import { runWaves, emit } from '../src/waves.js';

const CFG = { ...CONFIG, presetSet: 'groups', chainMode: 'waves', scoring: 'd', seasonMode: 'multi', mutationChance: 0, boardSize: 6, recipes: ['wake'] };
const G = (n) => structuredClone(KINDS.find((p) => p.name === n));
const raiser = (more = {}) => { const g = { name: 'Raiser', breedAge: 5, breedCooldown: 3, ...mergeTrees(G('Rowan'), G('Aspen'), ['wake']) }; Object.assign(g.rules[0], more); return g; };
// Trees: genome or name, x, y, age. Dead trees: x, y, genome, years lived.
function board(trees, dead = []) {
  const s = makeState(1, CFG);
  for (const [g, x, y, age = 3] of trees) placeTree(s, typeof g === 'string' ? G(g) : g, x, y, { age, countdown: [9] });
  for (const [x, y, genome, lived = 5] of dead) s.cells.get(`${x},${y}`).snag = { tags: ['deadwood'], blight: false, fromId: 99, lived, genome };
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

// Recipe 2
const bearer = () => ({ name: 'Bearer', breedAge: 5, breedCooldown: 3, ...mergeTrees(G('Rowan'), G('Linden'), ['birth']) });
const LINE = { ...G('Oak'), name: 'Oak x Aspen g7', lineage: { parents: ['a', 'b'], gen: 7 } }; // a bred Oak with raised points
LINE.rules[0].do[0].amount = 50;
const worn = (s) => s.trees.map((t) => t.worn), seeds = (s) => s.born.map((b) => b.child);

test('a death: it clears, and an exact seed goes to the store', () => {
  const s = dies(board([[bearer(), 2, 2]], [[2, 3, LINE]]), 2, 3), [seed] = seeds(s);
  assert.deepEqual([s.born.length, seed], [1, LINE]);
  assert.ok(seed !== LINE && seed.rules !== LINE.rules);
  assert.equal(find(s, 'Bearer').brought, seed); // the same object, so a test can follow it
  assert.deepEqual([s.cells.get('2,3').snag, worn(s), s.trees[0].cooldown, s.vitality], [null, [1], 3, 0]);
});
test("old age: a drawn tree's own kind comes back and can be planted next season", () => {
  const s = board([[bearer(), 2, 2], ['Oak', 3, 2, 11]]);
  endSeason(s);
  assert.deepEqual([s.store.map((i) => i.genome), tree(s, 3, 2)], [[G('Oak')], null]);
  startSeason(s);
  assert.equal(play(s, { from: 'store', id: s.store[0].id, x: 3, y: 2 }).ok, true);
  assert.deepEqual([tree(s, 3, 2).genome, tree(s, 3, 2).age, s.store], [G('Oak'), 0, []]);
});
test('a kill: the victim comes back whole, whatever years were taken from it', () => {
  const s = board([['Strangler Fig', 4, 2], [bearer(), 2, 2], ['Oak', 3, 2, 10]]);
  runWaves(s, [{ tree: tree(s, 4, 2), i: 0 }]);
  assert.deepEqual([acts(s), seeds(s)], [[[1, 'Strangler Fig'], [2, 'Bearer']], [G('Oak')]]);
});
test('an Elder hears the clearing, a Cypress the birth', () => {
  const s = dies(board([[bearer(), 2, 2], ['Cypress', 1, 3], ['Elder', 3, 3]], [[2, 3, LINE]]), 2, 3);
  assert.deepEqual(acts(s), [[1, 'Bearer'], [2, 'Elder'], [2, 'Cypress']]);
  assert.deepEqual(find(s, 'Cypress').wakers.map((w) => w.name), ['Bearer']);
});
test('two dead trees: both cleared, one seed, the longest-lived, one price', () => {
  const s = dies(board([[bearer(), 2, 2]], [[1, 2, G('Birch'), 4], [2, 3, LINE, 9], [3, 3, G('Yew'), 6]]), 2, 3);
  assert.deepEqual([seeds(s), worn(s), ['1,2', '2,3', '3,3'].map((k) => s.cells.get(k).snag)], [[LINE], [1], [null, null, null]]);
});
test('too old to pay: it only clears', () => {
  const s = dies(board([[bearer(), 2, 2, 9], ['Cypress', 1, 3]], [[2, 3, LINE]]), 2, 3);
  assert.deepEqual([acts(s), seeds(s), worn(s), s.cells.get('2,3').snag, find(s, 'Bearer').brought], [[[1, 'Bearer']], [], [undefined, undefined], null, null]);
});
test('another tree cleared it first: no seed, no price', () => {
  const near = [['Rowan', 1, 3], [bearer(), 2, 2]], s = dies(board(near, [[2, 3, LINE]]), 2, 3);
  assert.deepEqual([seeds(s), worn(s), find(s, 'Bearer').brought], [[], [undefined, undefined], undefined]);
  const own = dies(board(near, [[2, 3, LINE, 9], [3, 1, G('Oak'), 2]]), 2, 3); // it clears another one itself: that one
  assert.deepEqual([seeds(own), worn(own)], [[G('Oak')], [undefined, 1]]);
});
test('two of them beside one dead tree: one seed, one price', () => {
  const s = dies(board([[bearer(), 1, 3], [bearer(), 2, 2]], [[2, 3, LINE]]), 2, 3);
  assert.deepEqual([seeds(s), worn(s)], [[LINE], [1, undefined]]);
});
test('killed in the same step: no seed', () => {
  const fig = G('Strangler Fig'); delete fig.rules[0].filter; fig.rules[0].do = [{ verb: 'change', op: 'remove' }]; // any tree, at once, so it dies young enough to pay
  const s = board([[fig, 3, 1], [bearer(), 2, 2]], [[2, 3, LINE]]);
  dies(s, 2, 3, [{ tree: tree(s, 3, 1), i: 0 }]);
  assert.deepEqual([tree(s, 2, 2), s.cells.get('2,3').snag, seeds(s)], [null, null, []]);
});
