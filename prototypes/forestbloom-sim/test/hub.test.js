// Breeding since 2026-12-26 (design 2026-12-26-forest-bloom-cards-pay-and-linden-hub): trees breed in a plus, every 2 years,
// and Linden lets the trees in its 3x3 breed with each other. Only in the group set.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { GROUP_PRESETS, PRESETS } from '../src/presets.js';
import { makeState, placeTree } from '../src/board.js';
import { boardBreed, canMeet } from '../src/boardbreed.js';
import { emit, runWaves } from '../src/waves.js';
import { killTree, runSeason } from '../src/season.js';
import { breed } from '../src/breed.js';
import { abilitiesOf, abilityOf, clearsAndBears, isHub, mergeTrees } from '../src/merge.js';
import { makeRng } from '../src/rng.js';

const CFG = { ...CONFIG, boardSize: 6, chainMode: 'waves', presetSet: 'groups', scoring: 'd', mutationChance: 0, breedMode: 'economy' };
const G = (name) => structuredClone(GROUP_PRESETS.find((g) => g.name === name));
const T = (name, x, y, age) => [G(name), x, y, age];
const board = (list, cfg = {}) => {
  const s = makeState(1, { ...CFG, ...cfg });
  for (const [g, x, y, age] of list) placeTree(s, g, x, y, { age, countdown: [9] });
  s.answered = new Set();
  return s;
};
const parents = (s) => s.born.map((b) => [b.parent, b.partner].map((t) => `${t.x},${t.y}`).sort());
const born = (list, cfg) => { const s = board(list, cfg); boardBreed(s); return parents(s); };

test('trees breed in a plus', () => {
  assert.equal(born([T('Oak', 2, 2, 7), T('Oak', 3, 2, 7)]).length, 1);
  assert.equal(born([T('Oak', 2, 2, 7), T('Oak', 2, 1, 7)]).length, 1);
  assert.equal(born([T('Oak', 2, 2, 7), T('Oak', 3, 3, 7)]).length, 0, 'corners do not touch');
  assert.equal(born([T('Oak', 2, 2, 7), T('Oak', 4, 2, 7)]).length, 0, 'one step only');
  assert.equal(born([T('Oak', 2, 2, 7), T('Oak', 3, 3, 7)], { breedShape: 'square' }).length, 1);
});
test('the older sets still breed in a square', () => {
  const oak = (x, y) => [structuredClone(PRESETS[0]), x, y, 7];
  assert.equal(born([oak(2, 2), oak(3, 3)], { presetSet: 'classic' }).length, 1);
});
test('Linden lets the trees in its 3x3 breed with each other', () => {
  const far = [T('Oak', 1, 1, 7), T('Oak', 3, 3, 7)];
  assert.deepEqual(born(far), []);
  assert.deepEqual(born([...far, T('Linden', 2, 2, 0)]), [['1,1', '3,3']], 'also a Linden planted this year');
  assert.deepEqual(born([T('Oak', 1, 1, 7), T('Linden', 2, 2, 5)]), [['1,1', '2,2']], 'itself too, once grown');
  assert.deepEqual(born([T('Oak', 1, 1, 7), T('Linden', 2, 2, 4)]), [], 'itself not before');
});
test('both must stand in the region of the same Linden', () => {
  assert.deepEqual(born([T('Oak', 1, 1, 7), T('Oak', 4, 2, 7), T('Linden', 2, 2, 0)]), [], 'one is outside');
  assert.deepEqual(born([T('Oak', 1, 1, 7), T('Oak', 5, 3, 7), T('Linden', 2, 2, 0), T('Linden', 4, 2, 0)]), [], 'two regions do not add up');
});
test('a dead Linden joins nobody', () => {
  const s = board([T('Oak', 1, 1, 7), T('Oak', 3, 3, 7), T('Linden', 2, 2, 5)]);
  assert.ok(canMeet(s, s.trees[0], s.trees[1]));
  const [a, b, linden] = s.trees;
  killTree(s, linden, 'age');
  assert.ok(!canMeet(s, a, b));
  boardBreed(s);
  assert.deepEqual(parents(s), []);
});
test('the region does not make a tree breed twice in one year', () => {
  const s = board([T('Oak', 1, 1, 7), T('Oak', 3, 3, 7), T('Oak', 3, 1, 7), T('Linden', 2, 2, 0)]);
  assert.equal(boardBreed(s), 1);
});
test('waking Linden makes no child', () => {
  const s = board([T('Aspen', 1, 1, 5), T('Linden', 2, 1, 5)]), oak = placeTree(s, G('Oak'), 1, 2);
  emit(s, 'neighbor planted', oak, oak, oak, 'player');
  runWaves(s, []);
  assert.equal(s.born.length, 0);
  assert.deepEqual(s.chainLog.map((e) => e.name), ['Aspen', 'Oak'], 'the roots of Aspen reach both, only the Oak has something to do');
});
// By hand: an Oak lives 12 years and breeds once it is older than 6, a child costs it 1.2 years.
// Year 1: 7 years old, a child, 10.8 left. Year 3: 9 years old, after the price it would have 9.6, so it may. Year 5: 11, the price would leave 8.4: too old.
test('a tree breeds every 2 years', () => {
  const s = board([T('Oak', 2, 2, 6), T('Oak', 3, 2, 6)]), births = [];
  for (let k = 0; k < 5; k++) { const before = s.stats.births; runSeason(s, null); births.push(s.stats.births - before); }
  assert.deepEqual(births, [1, 0, 1, 0, 0]);
});
test('a child rests 2 years too', () => {
  assert.equal(breed(G('Oak'), G('Aspen'), makeRng(1), CFG).breedCooldown, 2);
  assert.ok(GROUP_PRESETS.every((g) => g.breedCooldown === 2));
  assert.ok(PRESETS.every((g) => g.breedCooldown === 3), 'older sets rest 3');
});
test('the two ends of a Burrow breed', () => {
  const s = board([T('Oak', 0, 0, 7), T('Oak', 5, 5, 7)]);
  const [a, b] = ['0,0', '5,5'].map((k) => s.cells.get(k));
  Object.assign(a, { ground: 'burrow', link: '5,5' }); Object.assign(b, { ground: 'burrow', link: '0,0' });
  assert.equal(boardBreed(s), 1);
});

const does = (a, b) => abilitiesOf(mergeTrees(G(a), G(b), ['birth']).rules[0]).map(abilityOf);
test("Linden's ability joins only a tree that works all the time", () => {
  assert.deepEqual(does('Birch', 'Linden'), ['boost', 'birth']);
  assert.ok(isHub(mergeTrees(G('Birch'), G('Linden')).rules[0]) && isHub(G('Linden').rules[0]) && !isHub(G('Birch').rules[0]));
  for (const { name } of GROUP_PRESETS) if (!['Birch', 'Linden', 'Rowan'].includes(name)) assert.ok(!does(name, 'Linden').includes('birth'), name);
  assert.deepEqual(does('Linden', 'Birch'), ['birth', 'boost']);
});
test('a Birch with it is a hub on the board', () => {
  const hub = { ...G('Birch'), rules: mergeTrees(G('Birch'), G('Linden')).rules };
  assert.deepEqual(born([T('Oak', 1, 1, 7), T('Oak', 3, 3, 7), [hub, 2, 2, 0]]), [['1,1', '3,3']]);
});
test('Rowan with it still gives back a dead tree, and is no hub', () => {
  const { rules: [rule] } = mergeTrees(G('Rowan'), G('Linden'), ['birth']);
  assert.ok(clearsAndBears(rule) && !isHub(rule));
});
