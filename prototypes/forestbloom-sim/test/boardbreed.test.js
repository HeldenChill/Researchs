import test from 'node:test';
import assert from 'node:assert/strict';
import { makeState, placeTree } from '../src/board.js';
import { boardBreed } from '../src/boardbreed.js';
import { runSeason } from '../src/season.js';
import { presetByName } from '../src/presets.js';
import { CONFIG } from '../src/config.js';

const cfg = { ...CONFIG, mutationChance: 0 };
const birch = (s, x, y, age) => placeTree(s, presetByName('Birch'), x, y, { age });

test('adjacent eligible pair breeds', () => {
  const s = makeState(1, cfg);
  const a = birch(s, 2, 2, 3), b = birch(s, 3, 2, 3);
  assert.equal(boardBreed(s), 1);
  assert.equal(s.born.length, 1);
  assert.equal(a.cooldown, 3); assert.equal(b.cooldown, 3);
});
test('age must exceed breedAge', () => {
  const s = makeState(1, cfg);
  birch(s, 2, 2, 3); birch(s, 3, 2, 2);
  assert.equal(boardBreed(s), 0);
});
test('cooldown blocks', () => {
  const s = makeState(1, cfg);
  birch(s, 2, 2, 3).cooldown = 1; birch(s, 3, 2, 3);
  assert.equal(boardBreed(s), 0);
});
test('not adjacent', () => {
  const s = makeState(1, cfg);
  birch(s, 2, 2, 3); birch(s, 4, 2, 3);
  assert.equal(boardBreed(s), 0);
});
test('each tree breeds once per pass', () => {
  const s = makeState(1, cfg);
  const a = birch(s, 2, 2, 3), b = birch(s, 3, 2, 3), c = birch(s, 4, 2, 3);
  assert.equal(boardBreed(s), 1);
  assert.equal(s.born[0].parent, a); assert.equal(s.born[0].partner, b);
  assert.equal(c.cooldown ?? 0, 0);
});
test('dead trees skipped', () => {
  const s = makeState(1, cfg);
  birch(s, 2, 2, 3); birch(s, 3, 2, 3);
  runSeason(s, null);
  assert.equal(s.stats.births, 0);
});
test('board births go through settleBirths', () => {
  const s = makeState(1, { ...cfg, breedMode: 'bank' });
  placeTree(s, presetByName('Oak'), 2, 2, { age: 6 }); placeTree(s, presetByName('Oak'), 3, 2, { age: 6 });
  runSeason(s, null);
  assert.equal(s.seeds, 1);
});
