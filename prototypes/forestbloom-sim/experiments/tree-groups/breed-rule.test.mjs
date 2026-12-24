// Run from this folder: node --test --test-isolation=none --import ../../paced.mjs breed-rule.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import '../../paced.mjs';
import { mergeTrees } from '../../src/merge.js';
import { GROUP_PRESETS } from '../../src/presets.js';
import { sortOf, verdict } from './breed-rule.mjs';

test('a sort of tree ignores sizes and distance, not abilities, when or whom', () => {
  const G = (n) => GROUP_PRESETS.find((p) => p.name === n), M = (a, b) => mergeTrees(G(a), G(b)), sort = (g) => sortOf(g.rules[0]);
  assert.equal(sort(M('Oak', 'Oak')), sort(G('Oak'))); // +30
  assert.equal(sort(M('Elder', 'Aspen')), sort(G('Elder'))); // reaches 2
  for (const [a, b] of [[G('Oak'), G('Maple')], [G('Oak'), M('Oak', 'Aspen')], [G('Aspen'), G('Elder')], [G('Oak'), G('Hawthorn')]]) assert.notEqual(sort(a), sort(b));
});

// Two seeds per side, all eight rules hold. Drawn trees make 20 points per act, generation 3 and later 30. The most planted sort: 6 of 18.
const row = (breedRule, seed, more = {}) => ({ bot: 'network', seed, breedRule, vitality: 100, chains: { 2: 9, 3: 2, 4: 1 },
  acts: { first: { n: 10, base: 200 }, 'gen 3+': { n: 10, base: 300 } }, planted: { a: 3, b: 3, c: 3 }, ...more });
const games = (coins = {}, merge = {}) => [1, 2].flatMap((seed) => [row('coins', seed, coins), row('merge', seed, merge)]);
const failed = (rows) => verdict(rows, 'network').filter((v) => !v.ok).map((v) => v.name);
test('verdict: eight rules, equal is good enough, exactly a third too', () => {
  assert.deepEqual(verdict(games(), 'network').map((v) => [v.name, v.ok]), ['chains', 'score', 'growth', 'variety', 'safety', 'ceiling', 'runaway', 'variety in one game'].map((n) => [n, true]));
});
test('verdict: each rule can fail alone', () => {
  assert.deepEqual(failed(games({}, { chains: { 2: 99, 3: 2 } })), ['chains']);
  assert.deepEqual(failed(games({}, { vitality: 99 })), ['score']);
  assert.deepEqual(failed(games({}, { acts: { first: { n: 10, base: 200 }, 'gen 3+': { n: 10, base: 200 } } })), ['growth']);
  assert.deepEqual(failed([...games(), row('coins', 3), row('merge', 3)].map((r, i) => ({ ...r, planted: i === 5 ? { a: 90, b: 1 } : r.planted }))), ['variety']); // one game of three
  assert.deepEqual(failed(games({}, { vitality: 301 })), ['ceiling']);
  assert.deepEqual(failed([1, 2, 3].flatMap((seed) => ['coins', 'merge'].map((k) => row(k, seed, { vitality: seed === 3 ? 1001 : 100 })))), ['runaway']);
  assert.deepEqual(failed([row('coins', 1), row('merge', 1, { planted: { a: 2, b: 1, c: 1 } }), row('coins', 2), row('merge', 2, { planted: { d: 2, b: 1, c: 1 } })]), ['variety in one game']);
});
test('verdict: exactly times 3, and a best game of exactly ten times the middle one, still pass', () => {
  assert.deepEqual(failed(games({}, { vitality: 300 })), []);
  assert.deepEqual(failed([1, 2, 3].flatMap((seed) => ['coins', 'merge'].map((k) => row(k, seed, { vitality: seed === 3 ? 1000 : 100 })))), []);
});
test('verdict: one more ended game passes, two more fail, and ended games are not compared', () => {
  const end = (n) => Array.from({ length: n }, (_, i) => [row('coins', 10 + i), row('merge', 10 + i, { stopped: true, vitality: 1, chains: {} })]).flat();
  assert.deepEqual(failed([...games(), ...end(1)]), []);
  assert.deepEqual(failed([...games(), ...end(2)]), ['safety']);
});
test('verdict: other bots are left out', () => assert.deepEqual(failed([...games(), row('merge', 1, { bot: 'saver', vitality: 1 })]), []));
