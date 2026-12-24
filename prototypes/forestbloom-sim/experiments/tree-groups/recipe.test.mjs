// Run from this folder: node --test --test-isolation=none --import ../../paced.mjs recipe.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import '../../paced.mjs';
import { newGame } from './balance.mjs';
import { recipeVerdict } from './recipe.mjs';

const SORT = 'clear + wake, death, around, deadwood, all', even = { a: 30, b: 30, c: 30 };
const row = (side, seed, more = {}) => ({ bot: 'network', seed, side, vitality: 100, chains: { 2: 9, 3: 2 }, planted: { ...even, ...(side === 'with' && seed <= 10 && { [SORT]: 1 }) }, ...more });
// 40 seeds per side, equal games. The recipe tree is planted in 10 of them. change(side, seed) gives what differs.
const games = (change = () => ({})) => Array.from({ length: 40 }, (_, i) => ['without', 'with'].map((side) => row(side, i + 1, change(side, i + 1)))).flat();
const failed = (rows) => recipeVerdict(rows, 'network', SORT).filter((v) => !v.ok).map((v) => v.name);
const withSide = (more) => games((side) => (side === 'with' ? more : {}));

test('six rules, equal games pass', () => {
  assert.deepEqual(recipeVerdict(games(), 'network', SORT).map((v) => [v.name, v.ok]), ['seen', 'chains', 'score', 'runaway', 'variety', 'safety'].map((n) => [n, true]));
});
test('each rule can fail alone', () => {
  assert.deepEqual(failed(games((side, seed) => (side === 'with' && seed === 10 ? { planted: even } : {}))), ['seen']);
  assert.deepEqual(failed(games((side, seed) => (side === 'with' && seed === 1 ? { chains: { 2: 9, 3: 1 } } : {}))), ['chains']);
  assert.deepEqual(failed(withSide({ vitality: 301 })), ['score']);
  assert.deepEqual(failed(withSide({ vitality: 99 })), ['score']);
  assert.deepEqual(failed(games((side, seed) => (side === 'with' && seed === 3 ? { vitality: 1001 } : {}))), ['runaway']);
  assert.deepEqual(failed(withSide({ planted: { a: 40, b: 30, c: 30, [SORT]: 1 } })), ['variety']);
  assert.deepEqual(failed(games((side, seed) => (side === 'with' && seed > 38 ? { stopped: true, vitality: 1 } : {}))), ['safety']);
});
test('a runaway game on both sides, one more ended game and times 3 still pass', () => {
  assert.deepEqual(failed(games((_, seed) => (seed === 3 ? { vitality: 1001 } : {}))), []);
  assert.deepEqual(failed(games((side, seed) => (side === 'with' && seed === 40 ? { stopped: true, vitality: 1 } : {}))), []);
  assert.deepEqual(failed(withSide({ vitality: 300 })), []);
});
test('the switches: recipes off by default, and a game where every Rowan clears and wakes', () => {
  const rowan = (more) => { const s = newGame({ set: 'groups', seed: 1, ...more }); return [s.cfg.recipes, s.pool.find((g) => g.name === 'Rowan').rules[0].do.map((d) => d.op ?? d.verb)]; };
  assert.deepEqual([rowan(), rowan({ recipes: ['wake'] }), rowan({ rowanWakes: true })], [[undefined, ['remove', 'add']], [['wake'], ['remove', 'add']], [undefined, ['remove', 'activate']]]);
});
