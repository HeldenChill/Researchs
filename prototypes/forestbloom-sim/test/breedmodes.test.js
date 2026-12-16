import test from 'node:test';
import assert from 'node:assert/strict';
import { makeState, placeTree } from '../src/board.js';
import { runSeason } from '../src/season.js';
import { multiplier } from '../src/rules.js';
import { presetByName } from '../src/presets.js';
import { CONFIG } from '../src/config.js';
import { drawHand } from '../src/run.js';

const pair = (mode) => {
  const s = makeState(1, { ...CONFIG, breedMode: mode });
  const l = placeTree(s, presetByName('Linden'), 2, 2, { countdown: [1] });
  const r = placeTree(s, presetByName('Rowan'), 3, 2, { countdown: [9] });
  return { s, l, r };
};

test('fresh draw: 3 new presets each season, seedlings stay on top', () => {
  const s = makeState(1);
  s.hand.push({ ...presetByName('Oak'), lineage: { parents: ['a', 'b'], gen: 1 } }, presetByName('Birch'));
  drawHand(s);
  assert.equal(s.hand.length, 4);
  assert.equal(s.hand.filter((g) => g.lineage).length, 1);
});
test('graft: child merges into the partner (neither scores), partner gains a level', () => {
  const { s, r } = pair('graft');
  runSeason(s, null);
  assert.equal(s.hand.length, 0);
  assert.equal(r.level, 1);
  assert.equal(multiplier(s, r), 1.5);
});
test('sprout: child grows on a free cell next to its parent as a sapling', () => {
  const { s } = pair('sprout');
  runSeason(s, null);
  assert.equal(s.hand.length, 0);
  const kid = s.trees.find((t) => t.genome.lineage);
  assert.ok(kid && Math.max(Math.abs(kid.x - 2), Math.abs(kid.y - 2)) === 1);
  assert.equal(kid.genome.rules[0].when.mature >= 2, true);
});
test('grove: a 2 x 2 square sharing a tag fuses into one tree with 3 levels', () => {
  const s = makeState(1, { ...CONFIG, breedMode: 'grove' });
  for (const [x, y] of [[1, 1], [2, 1], [1, 2], [2, 2]]) placeTree(s, presetByName('Oak'), x, y, { countdown: [9] });
  runSeason(s, null);
  const left = s.trees.filter((t) => t.genome.name === 'Oak');
  assert.equal(left.length, 1);
  assert.equal(left[0].level, 3);
});
test('bank: births add to the seed counter and Hazel joins the pool', () => {
  const { s } = pair('bank');
  assert.ok(s.pool.some((g) => g.name === 'Hazel'));
  runSeason(s, null);
  assert.equal(s.seeds, 1);
  assert.equal(s.hand.length, 0);
});
