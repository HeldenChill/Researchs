import test from 'node:test';
import assert from 'node:assert/strict';
import { makeState, placeTree } from '../src/board.js';
import { runSeason } from '../src/season.js';
import { presetByName } from '../src/presets.js';
import { handplayStart } from './fixtures/handplay05.js';

test('05 hand-play: Vitality 240, 480, 700', () => {
  const s = handplayStart();
  runSeason(s, { genome: presetByName('Birch'), x: 3, y: 1 });
  assert.equal(s.vitality, 240);
  assert.ok(s.cells.get('1,2').snag);
  assert.equal(s.hand.filter((g) => g.lineage).length, 1);
  assert.equal(runSeason(s, { genome: presetByName('Oak'), x: 1, y: 2 }).placed, false);
});
test('05 hand-play seasons 2 and 3 (fresh fixture, legal placements)', () => {
  const s = handplayStart();
  runSeason(s, { genome: presetByName('Birch'), x: 3, y: 1 });
  runSeason(s, { genome: presetByName('Oak'), x: 1, y: 1 });
  assert.equal(s.vitality, 480);
  assert.equal(s.cells.get('1,2').snag, null);
  runSeason(s, { genome: presetByName('Willow'), x: 4, y: 2 });
  assert.equal(s.vitality, 700);
});
test('a dead tree in the queue does not fire', () => {
  const s = makeState(1);
  placeTree(s, presetByName('Strangler Fig'), 2, 2, { countdown: [1] });
  placeTree(s, presetByName('Oak'), 3, 2, { age: 2, countdown: [1] });
  runSeason(s, null);
  assert.equal(s.vitality, 20 * 1);
  assert.equal(s.cells.get('3,2').snag.blight, true);
});
test('blight turns only living kin, not snags or empty cells', () => {
  const s = makeState(1);
  s.cells.get('2,2').snag = { tags: ['deadwood', 'blight', 'broadleaf'], blight: true };
  placeTree(s, presetByName('Oak'), 3, 2, { countdown: [9] });
  // flowering-only tree with no timed rule (Rowan would fire and clear the snag: countdown clamps to effective N, 04)
  placeTree(s, { ...presetByName('Willow'), tags: ['flowering'] }, 1, 2);
  s.cells.get('2,3').snag = { tags: ['deadwood'], blight: false };
  runSeason(s, null);
  assert.equal(s.cells.get('3,2').snag.blight, true);
  assert.ok(s.cells.get('1,2').tree);
  assert.equal(s.cells.get('2,3').snag.blight, false);
});
test('Yew pays nothing before age 4', () => {
  const s = makeState(1);
  placeTree(s, presetByName('Yew'), 2, 2);
  placeTree(s, presetByName('Oak'), 3, 2, { countdown: [99] });
  for (let i = 0; i < 4; i++) runSeason(s, null);
  assert.equal(s.vitality, 0);
  runSeason(s, null);
  assert.equal(s.vitality, 15);
});
