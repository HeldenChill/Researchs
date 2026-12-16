import test from 'node:test';
import assert from 'node:assert/strict';
import { makeState, inRange, rootsOf, canPlace, placeTree } from '../src/board.js';
import { presetByName } from '../src/presets.js';

test('range 1 has 8 cells in the middle, 3 in a corner', () => {
  const s = makeState(1);
  assert.equal(inRange(s, 5, 5, 1).length, 8);
  assert.equal(inRange(s, 0, 0, 1).length, 3);
});
test('roots follow touching trees and stop at a snag', () => {
  const s = makeState(1);
  const a = placeTree(s, presetByName('Aspen'), 0, 0);
  placeTree(s, presetByName('Oak'), 1, 1);
  placeTree(s, presetByName('Oak'), 2, 2);
  s.cells.get('3,3').snag = { tags: ['deadwood'], blight: false };
  placeTree(s, presetByName('Oak'), 4, 4);
  assert.equal(rootsOf(s, a).length, 2);
});
test('cannot place on a snag or a tree', () => {
  const s = makeState(1);
  placeTree(s, presetByName('Oak'), 1, 1);
  s.cells.get('2,2').snag = { tags: ['deadwood'], blight: false };
  assert.equal(canPlace(s, 1, 1), false);
  assert.equal(canPlace(s, 2, 2), false);
  assert.equal(canPlace(s, 3, 3), true);
});
