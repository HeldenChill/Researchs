import test from 'node:test';
import assert from 'node:assert/strict';
import { makeState, placeTree } from '../src/board.js';
import { CONFIG } from '../src/config.js';
import { REACTION_PRESETS } from '../src/presets.js';
import { placeStep, endSeason, startSeason } from '../src/economy.js';

const multi = () => makeState(1, { ...CONFIG, chainMode: 'waves', presetSet: 'reaction', seasonMode: 'multi' });
const P = (n) => structuredClone(REACTION_PRESETS.find((p) => p.name === n));

test('E1 second placement re-fires the network', () => {
  const s = multi();
  placeTree(s, P('Aspen'), 2, 1);
  const a = placeStep(s, P('Oak'), 1, 1); s.trees.at(-1).countdown = [99];
  const b = placeStep(s, P('Oak'), 3, 1);
  // Probed 2026-12-17: season-wide answered set gives [10, 10]; per-placement gives [10, 20].
  assert.deepEqual([a, b], [10, 20]);
});
test('E2 timers do not fire in a placement step', () => {
  const s = multi();
  placeTree(s, P('Oak'), 1, 1, { countdown: [1] });
  placeTree(s, P('Oak'), 2, 1, { countdown: [99] });
  assert.equal(placeStep(s, P('Alder'), 8, 8), 0);
  endSeason(s);
  assert.equal(s.vitality, 10);
  assert.equal(s.stats.gainPlayer, 0);
});
test('births go to the store at season end', () => {
  const s = multi();
  placeTree(s, P('Linden'), 1, 1, { countdown: [1] });
  placeTree(s, P('Oak'), 2, 1, { countdown: [99] });
  endSeason(s);
  assert.equal(s.store.length, 1);
  assert.equal(s.store[0].bornSeason, 0);
  assert.equal(s.season, 1);
});
test('startSeason deals 3 fresh pool cards and resets cost', () => {
  const s = multi(); s.placementsThisSeason = 2; s.energy = 1;
  startSeason(s);
  assert.equal(s.hand.length, 3);
  assert.equal(s.placementsThisSeason, 0);
  assert.equal(s.energy, 0);
  assert.throws(() => startSeason(makeState(1)), /multi mode needs chainMode waves/);
});
