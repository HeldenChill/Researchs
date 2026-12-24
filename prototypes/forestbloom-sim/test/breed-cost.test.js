// Switch cfg.breedCost (owner, 2026-12-25): every birth costs both parents a tenth of their whole life, a forced birth too.
// A tree that would die of the cost cannot breed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GROUP_PRESETS as KINDS } from '../src/presets.js';
import { CONFIG } from '../src/config.js';
import { makeState, placeTree } from '../src/board.js';
import { boardBreed } from '../src/boardbreed.js';
import { lifeOf } from '../src/season.js';
import { runWaves } from '../src/waves.js';

const CFG = { ...CONFIG, presetSet: 'groups', chainMode: 'waves', scoring: 'd', breedRule: 'merge', mutationChance: 0, breedCost: 0.1, boardSize: 6 };
const G = (n, lifespan) => { const g = structuredClone(KINDS.find((p) => p.name === n)); return lifespan ? { ...g, lifespan } : g; };
// List entry: genome, x, y, age, years already paid.
const board = (list, cfg = CFG) => {
  const s = makeState(1, cfg);
  for (const [g, x, y, age, worn] of list) Object.assign(placeTree(s, g, x, y, { age, countdown: [9] }), worn && { worn });
  s.answered = new Set();
  return s;
};
const lives = (s) => s.trees.map((t) => lifeOf(s, t));
const pairs = (s) => s.born.map((b) => [b.parent.genome.name, b.partner.genome.name].sort().join(' + '));
const yearEnd = (...list) => { const s = board(list); boardBreed(s); return s; };

test('year end: both parents pay a tenth of their whole life', () => {
  const s = yearEnd([G('Oak'), 1, 1, 8], [G('Rowan'), 2, 1, 7]);
  assert.deepEqual([pairs(s), lives(s)], [['Oak + Rowan'], [10.8, 9]]);
});
test('the whole life counts, not what is left of it', () => {
  assert.deepEqual(lives(yearEnd([G('Oak'), 1, 1, 7, 2.4], [G('Rowan'), 2, 1, 6, 1])), [8.4, 8]);
});
test('a tree that would die of the cost cannot breed, one that keeps a part of a year can', () => {
  assert.deepEqual(pairs(yearEnd([G('Oak'), 1, 1, 10], [G('Yew'), 2, 1, 10])), ['Oak + Yew']); // 12 - 1.2 is more than 10
  const old = yearEnd([G('Oak'), 1, 1, 11], [G('Yew'), 2, 1, 7]);
  assert.deepEqual([pairs(old), lives(old)], [[], [12, 12]]);
  assert.deepEqual(pairs(yearEnd([G('Rowan'), 1, 1, 9], [G('Yew'), 2, 1, 7])), []); // 10 - 1 is 9: nothing left
  assert.deepEqual(pairs(yearEnd([G('Oak'), 1, 1, 9, 2.4], [G('Yew'), 2, 1, 7])), []); // paid twice before
});
test('beside a tree that is too old the next pair breeds', () => {
  assert.deepEqual(pairs(yearEnd([G('Oak'), 1, 1, 11], [G('Yew'), 2, 1, 7], [G('Maple'), 3, 1, 6])), ['Maple + Yew']);
});
test('a tree has nine births in it at most, whatever its life', () => {
  for (const life of [4, 6, 8, 10, 12]) {
    const s = board([[G('Oak', life), 1, 1, 0], [G('Yew', life), 2, 1, 0]]);
    let n = 0;
    for (const t of s.trees) t.genome.breedAge = -1;
    for (; n < 20; n++) { const before = s.born.length; for (const t of s.trees) t.cooldown = 0; boardBreed(s); if (s.born.length === before) break; }
    assert.equal(n, 9, `life ${life}`);
    assert.ok(Math.abs(lives(s)[0] - life / 10) < 1e-9, `life ${life}`);
  }
});

// Linden's ability on a timer, so one tree can be fired by hand.
const breeder = (lifespan = 10) => { const g = G('Linden', lifespan); g.name = 'Breeder'; g.rules[0] = { ...g.rules[0], when: { every: 2 } }; return g; };
const forced = (list, cfg) => { const s = board(list, cfg); runWaves(s, [{ tree: s.trees[0], i: 0 }]); return s; };
test('a forced birth: both pay a tenth instead of a year', () => {
  const s = forced([[breeder(), 2, 2, 1], [G('Oak'), 3, 2, 3]]);
  assert.deepEqual([pairs(s), lives(s)], [['Breeder + Oak'], [9, 10.8]]);
});
test('a forced birth: a partner that is too old is passed over', () => {
  const s = forced([[breeder(), 2, 2, 1], [G('Oak'), 3, 2, 11], [G('Maple'), 1, 2, 5]]);
  assert.deepEqual([pairs(s), lives(s)], [['Breeder + Maple'], [9, 12, 9]]);
});
test('a forced birth: no birth and no cost when either side is too old', () => {
  const partner = forced([[breeder(), 2, 2, 1], [G('Oak'), 3, 2, 11]]), self = forced([[breeder(), 2, 2, 9], [G('Oak'), 3, 2, 3]]);
  assert.deepEqual([partner, self].map((s) => [pairs(s), lives(s), s.trees.map((t) => t.cooldown ?? 0)]), [[[], [10, 12], [0, 0]], [[], [10, 12], [0, 0]]]);
});
test('two forced births at once: the second one checks again', () => {
  const s = board([[breeder(), 2, 2, 1], [breeder(), 4, 2, 1], [G('Oak'), 3, 2, 9]]); // 12 - 1.2 - 1.2 is 9.6, so twice is fine
  runWaves(s, s.trees.slice(0, 2).map((tree) => ({ tree, i: 0 })));
  assert.deepEqual([pairs(s).length, lives(s)], [2, [9, 9, 9.6]]);
  const t = board([[breeder(), 2, 2, 1], [breeder(), 4, 2, 1], [G('Oak'), 3, 2, 10]]);
  runWaves(t, t.trees.slice(0, 2).map((tree) => ({ tree, i: 0 })));
  assert.deepEqual([pairs(t).length, lives(t)], [1, [9, 10, 10.8]]);
});
test('without the switch: a year for a forced birth, nothing at year end, old trees breed', () => {
  const cfg = { ...CFG, breedCost: undefined }, s = board([[G('Oak'), 1, 1, 11], [G('Yew'), 2, 1, 7]], cfg);
  boardBreed(s);
  assert.deepEqual([pairs(s), lives(s)], [['Oak + Yew'], [12, 12]]);
  assert.deepEqual(lives(forced([[breeder(), 2, 2, 1], [G('Oak'), 3, 2, 3]], cfg)), [9, 11]);
});
