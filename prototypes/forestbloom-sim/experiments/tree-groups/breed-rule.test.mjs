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

// Two seeds per side, all five rules hold. Drawn trees make 20 points per act, generation 3 and later 30. The most planted sort: 6 of 18.
const row = (breedRule, seed, more = {}) => ({ bot: 'network', seed, breedRule, vitality: 100, chains: { 2: 9, 3: 2, 4: 1 },
  acts: { first: { n: 10, base: 200 }, 'gen 3+': { n: 10, base: 300 } }, planted: { a: 3, b: 3, c: 3 }, ...more });
const games = (coins = {}, merge = {}) => [1, 2].flatMap((seed) => [row('coins', seed, coins), row('merge', seed, merge)]);
const failed = (rows) => verdict(rows, 'network').filter((v) => !v.ok).map((v) => v.name);
test('verdict: five rules, equal is good enough, exactly a third too', () => {
  assert.deepEqual(verdict(games(), 'network').map((v) => [v.name, v.ok]), [['chains', true], ['score', true], ['growth', true], ['variety', true], ['safety', true]]);
});
test('verdict: each rule can fail alone', () => {
  assert.deepEqual(failed(games({}, { chains: { 2: 99, 3: 2 } })), ['chains']);
  assert.deepEqual(failed(games({}, { vitality: 99 })), ['score']);
  assert.deepEqual(failed(games({}, { acts: { first: { n: 10, base: 200 }, 'gen 3+': { n: 10, base: 200 } } })), ['growth']);
  assert.deepEqual(failed(games({}, { planted: { a: 4, b: 3, c: 3 } })), ['variety']);
});
test('verdict: one more ended game passes, two more fail, and ended games are not compared', () => {
  const end = (n) => Array.from({ length: n }, (_, i) => [row('coins', 10 + i), row('merge', 10 + i, { stopped: true, vitality: 1, chains: {} })]).flat();
  assert.deepEqual(failed([...games(), ...end(1)]), []);
  assert.deepEqual(failed([...games(), ...end(2)]), ['safety']);
});
test('verdict: other bots are left out', () => assert.deepEqual(failed([...games(), row('merge', 1, { bot: 'saver', vitality: 1 })]), []));
