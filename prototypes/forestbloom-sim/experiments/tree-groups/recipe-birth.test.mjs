// Run from this folder: node --test --test-isolation=none --import ../../paced.mjs recipe-birth.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import '../../paced.mjs';
import { newGame } from './balance.mjs';
import { birthVerdict } from './recipe-birth.mjs';

const SORT = 'clear + birth, death, around, deadwood, all', even = { a: 30, b: 30, c: 30 };
const N = 200, brings = (planted) => ({ acts: 3, seeds: 2, bred: 1, heard: 0, planted, left: 0 });
// 200 seeds per side, equal games with 100 chains of 3+. The recipe tree is planted in 100 of them, a tree it brought back in 50 of these.
const row = (side, seed, more) => ({ bot: 'network', seed, side, vitality: 100, chains: { 2: 9, 3: 100 }, planted: { ...even, ...(side === 'with' && seed <= 100 && { [SORT]: 1 }) }, ...(side === 'with' && seed <= 100 && { brought: brings(seed <= 50 ? 1 : 0) }), ...more });
const games = (change = () => ({})) => Array.from({ length: N }, (_, i) => ['without', 'with'].map((side) => row(side, i + 1, change(side, i + 1)))).flat();
const failed = (change) => birthVerdict(games(change), 'network').filter((v) => !v.ok).map((v) => v.name);
const withIt = (more) => (side, seed) => (side === 'with' ? (typeof more === 'function' ? more(seed) : more) : {});
const plantedIn = (n) => withIt((seed) => ({ planted: { ...even, ...(seed <= n && { [SORT]: 1 }) }, ...(seed <= n ? { brought: brings(1) } : { brought: undefined }) }));

test('seven rules, equal games pass', () => {
  assert.deepEqual(birthVerdict(games(), 'network').map((v) => [v.name, v.ok]), ['seen', 'job', 'chains', 'score', 'runaway', 'variety', 'safety'].map((n) => [n, true]));
});
const CASES = {
  seen: [plantedIn(49), plantedIn(50)],
  job: [withIt((seed) => (seed === 50 ? { brought: brings(0) } : {})), undefined], // 49 of 100, and 50 of 100 above
  chains: [withIt({ chains: { 3: 84 } }), withIt({ chains: { 3: 86 } })],
  score: [withIt({ vitality: 79 }), withIt({ vitality: 81 })],
  runaway: [withIt((seed) => (seed <= 5 ? { vitality: 1001 } : {})), withIt((seed) => (seed <= 4 ? { vitality: 1001 } : {}))],
  variety: [withIt((seed) => ({ planted: { a: 40, b: 30, c: 30, ...(seed <= 100 && { [SORT]: 1 }) } })), withIt((seed) => ({ planted: { a: 37, b: 30, c: 30, ...(seed <= 100 && { [SORT]: 1 }) } }))],
  safety: [withIt((seed) => (seed > 197 ? { stopped: true, vitality: 1 } : {})), withIt((seed) => (seed > 198 ? { stopped: true, vitality: 1 } : {}))],
};
for (const [name, [bad, edge]] of Object.entries(CASES)) test(`${name}: fails alone, and passes at the edge`, () => {
  assert.deepEqual(failed(bad), [name]);
  assert.deepEqual(failed(edge), []);
});
test('score: a game without a point on both sides is an equal game (network, seed 117)', () => {
  const v = birthVerdict(games((_, seed) => (seed === 17 ? { vitality: 0 } : {})), 'network')[3];
  assert.deepEqual([v.ok, v.value], [true, '× 1.00 (1.00 to 1.00)']);
});
test('score: at most times 3', () => {
  assert.deepEqual([failed(withIt({ vitality: 301 })), failed(withIt({ vitality: 300 }))], [['score'], []]);
});
test('a loss that may be luck still fails when it may also be big: the interval counts, not the middle', () => {
  const swing = (d) => withIt((seed) => ({ chains: { 3: 100 + (seed % 2 ? d : -d) } })); // no change in the middle
  assert.deepEqual([failed(swing(100)), failed(swing(120))], [[], ['chains']]); // half width 14% and 17%
});
test('the switch: a game where every Rowan clears and bears', () => {
  const rowan = (more) => newGame({ set: 'groups', seed: 1, ...more }).pool.find((g) => g.name === 'Rowan').rules[0].do.map((d) => d.op ?? d.verb);
  assert.deepEqual([rowan(), rowan({ recipes: ['birth'] }), rowan({ rowanBears: true })], [['remove', 'add'], ['remove', 'add'], ['remove', 'create child']]);
});
