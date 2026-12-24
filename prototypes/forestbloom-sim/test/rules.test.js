import test from 'node:test';
import assert from 'node:assert/strict';
import { makeState, placeTree } from '../src/board.js';
import { effectiveN, multiplier, fire } from '../src/rules.js';
import { presetByName } from '../src/presets.js';
import { lifeOf } from '../src/season.js';

test('Oak next to 2 Birches and soil 0: multiplier 2', () => {
  const s = makeState(1);
  const oak = placeTree(s, presetByName('Oak'), 2, 2);
  placeTree(s, presetByName('Birch'), 1, 2); placeTree(s, presetByName('Birch'), 3, 2);
  assert.equal(multiplier(s, oak), 2);
});
test('soil 3 adds 0.75', () => {
  const s = makeState(1);
  const oak = placeTree(s, presetByName('Oak'), 2, 2);
  s.cells.get('2,2').soil = 3;
  assert.equal(multiplier(s, oak), 1.75);
});
test('two Willows never push every below 1', () => {
  const s = makeState(1);
  const oak = placeTree(s, presetByName('Oak'), 2, 2);
  placeTree(s, presetByName('Willow'), 1, 2); placeTree(s, presetByName('Willow'), 3, 2);
  assert.equal(effectiveN(s, oak, 0), 1);
});
test('Fig with no broadleaf in range does nothing', () => {
  const s = makeState(1);
  const fig = placeTree(s, presetByName('Strangler Fig'), 2, 2);
  placeTree(s, presetByName('Rowan'), 3, 2); // flowering only
  fire(s, fig, 0, []);
  assert.equal(s.vitality, 0);
  assert.ok(s.cells.get('3,2').tree);
});
test('Linden forces young partner', () => {
  const s = makeState(1);
  const l = placeTree(s, presetByName('Linden'), 2, 2, { countdown: [1] });
  const o = placeTree(s, presetByName('Oak'), 3, 2);
  fire(s, l, 0, []);
  assert.equal(s.born.length, 1);
  assert.equal(lifeOf(s, l), 7); assert.equal(lifeOf(s, o), 11);
  assert.equal(l.cooldown, 3); assert.equal(o.cooldown, 3);
});
test('Linden picks oldest neighbour', () => {
  const s = makeState(1);
  const l = placeTree(s, presetByName('Linden'), 2, 2);
  placeTree(s, presetByName('Oak'), 3, 2, { age: 1 });
  const b = placeTree(s, presetByName('Birch'), 1, 2, { age: 3 });
  fire(s, l, 0, []);
  assert.equal(s.born[0].partner, b);
});
test('Linden alone makes no child', () => {
  const s = makeState(1);
  const l = placeTree(s, presetByName('Linden'), 2, 2);
  fire(s, l, 0, []);
  assert.equal(s.born.length, 0);
});
test('forced breed can kill', async () => {
  const { runSeason } = await import('../src/season.js');
  const s = makeState(1);
  placeTree(s, presetByName('Linden'), 2, 2, { countdown: [1] });
  const b = placeTree(s, presetByName('Birch'), 3, 2, { age: 2 });
  runSeason(s, null);
  assert.equal(lifeOf(s, b), 3); assert.equal(b.alive, false);
});
