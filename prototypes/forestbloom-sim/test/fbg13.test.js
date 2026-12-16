import test from 'node:test';
import assert from 'node:assert/strict';
import { makeState, placeTree } from '../src/board.js';
import { runSeason } from '../src/season.js';
import { presetByName } from '../src/presets.js';
import { CONFIG } from '../src/config.js';
import { rolloutValue } from '../src/agent.js';

test('start config has no caps, 12 x 12, 20 years', () => {
  assert.equal(CONFIG.fireCap, Infinity);
  assert.equal(CONFIG.seedlingCap, Infinity);
  assert.equal(CONFIG.boardSize, 12);
  assert.equal(CONFIG.years, 20);
});
test('Aspen pair without a cap ends: each answers the other once', () => {
  const s = makeState(1);
  placeTree(s, presetByName('Aspen'), 2, 2, { countdown: [1] });
  placeTree(s, presetByName('Aspen'), 3, 2, { countdown: [9] });
  placeTree(s, presetByName('Oak'), 2, 3, { countdown: [9] });
  runSeason(s, null);
  // A1 timer; A1 calls A2 and Oak; A2 calls A1 and Oak; A1 calls A2 again: ignored. Oak: 2 callers.
  const fires = (id) => s.log.filter((e) => e.id === id).length;
  assert.equal(fires(1), 2);
  assert.equal(fires(2), 1);
  assert.equal(fires(3), 2);
});
test('no seedling cap: both children of a season reach the hand', () => {
  const s = makeState(1);
  placeTree(s, presetByName('Linden'), 2, 2, { countdown: [1] });
  placeTree(s, presetByName('Linden'), 3, 2, { countdown: [1] });
  runSeason(s, null);
  assert.equal(s.hand.length, 2);
});
test('4-season lookahead sees blight: Fig next to a young Oak web is worth less than Fig far away', () => {
  const s = makeState(1, { ...CONFIG, boardSize: 6 });
  for (const [x, y] of [[1, 1], [2, 1], [1, 2], [2, 2]]) placeTree(s, presetByName('Oak'), x, y, { countdown: [3] });
  const near = rolloutValue(s, { genome: presetByName('Strangler Fig'), x: 3, y: 1 }, 4);
  const far = rolloutValue(s, { genome: presetByName('Strangler Fig'), x: 5, y: 5 }, 4);
  // Oaks: countdown 3 clamps to effective 2, fire in seasons 2 and 4, 4 x 30 each time. Near: blight after season 2.
  assert.equal(far, 240);
  assert.ok(near < far, `near ${near} far ${far}`);
});
