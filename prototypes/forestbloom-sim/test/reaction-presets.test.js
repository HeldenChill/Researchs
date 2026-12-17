import test from 'node:test';
import assert from 'node:assert/strict';
import { makeState, placeTree } from '../src/board.js';
import { runSeason } from '../src/season.js';
import { REACTION_PRESETS, PRESETS, presetByName } from '../src/presets.js';
import { CONFIG } from '../src/config.js';

const R = (n) => structuredClone(REACTION_PRESETS.find((p) => p.name === n));
function board() {
  const s = makeState(1, { ...CONFIG, boardSize: 6, chainMode: 'waves', presetSet: 'reaction' });
  const put = (n, x, y, o = {}) => placeTree(s, R(n), x, y, { countdown: [9], ...o });
  put('Oak', 1, 1); put('Oak', 2, 1); put('Aspen', 3, 1); put('Oak', 4, 1);
  put('Hawthorn', 2, 2); put('Strangler Fig', 4, 2);
  put('Oak', 5, 3, { age: 10 }); put('Rowan', 4, 4); put('Elder', 5, 4); put('Oak', 4, 5); put('Oak', 3, 5);
  return s;
}
const byWave = (s) => { const w = {}; for (const e of s.chainLog) w[e.wave] = (w[e.wave] ?? 0) + e.gained; return w; };

test('reaction set: 2 reworks, 2 new, rest classic', () => {
  assert.deepEqual(REACTION_PRESETS.map((p) => p.name),
    ['Oak', 'Birch', 'Aspen', 'Linden', 'Rowan', 'Willow', 'Strangler Fig', 'Yew', 'Alder', 'Elder', 'Hawthorn']);
  assert.equal(R('Aspen').rules[0].when.on, 'neighbor planted');
  assert.equal(R('Rowan').rules[0].when.on, 'death');
  assert.deepEqual(R('Oak'), presetByName('Oak'));
  assert.equal(PRESETS.find((p) => p.name === 'Aspen').rules[0].when.every, 3); // classic untouched
});
test('presetSet reaction picks the pool', () => {
  const s = makeState(1, { ...CONFIG, presetSet: 'reaction' });
  assert.ok(s.pool.some((p) => p.name === 'Elder'));
  assert.ok(!makeState(1).pool.some((p) => p.name === 'Elder'));
});
test('09 bloom trace: 275 in 5 waves', () => {
  const s = board();
  runSeason(s, { genome: R('Oak'), x: 3, y: 0 });
  // 09 table: wave 2 = 245, wave 3 = +20, wave 4 = 0, wave 5 = +10.
  assert.equal(s.vitality, 275);
  assert.equal(s.stats.maxWaves, 5);
  assert.deepEqual(byWave(s), { 1: 0, 2: 245, 3: 20, 4: 0, 5: 10 });
});
test('09 weak trace: 0', () => {
  const s = board();
  runSeason(s, { genome: R('Oak'), x: 0, y: 5 });
  assert.equal(s.vitality, 0);
});
test('origin split: bloom is all player-started', () => {
  const s = board();
  runSeason(s, { genome: R('Oak'), x: 3, y: 0 });
  assert.equal(s.stats.gainPlayer, 275);
  assert.equal(s.stats.gainAuto, 0);
});
test('origin split: timer chain is autonomous', () => {
  const s = makeState(1, { ...CONFIG, chainMode: 'waves' });
  placeTree(s, R('Oak'), 2, 2, { countdown: [1] });
  placeTree(s, R('Oak'), 3, 2, { countdown: [9] });
  runSeason(s, null);
  assert.equal(s.stats.gainAuto, 10);
  assert.equal(s.stats.gainPlayer, 0);
});
