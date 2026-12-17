import test from 'node:test';
import assert from 'node:assert/strict';
import { runEconomyGame, ECONOMY_CFG } from '../src/economy-run.js';
import { play } from '../src/economy.js';

test('idle bot: no placements, vitality 0', () => {
  const r = runEconomyGame(1, { ...ECONOMY_CFG, years: 1 }, () => {});
  assert.equal(r.placements, 0);
  assert.equal(r.finalVitality, 0);
  assert.equal(r.vitalityByYear.length, 1);
});
test('same seed, same result', () => {
  const bot = (s) => { play(s, { from: 'hand', index: 0, x: s.season, y: 0 }); };
  const a = runEconomyGame(3, { ...ECONOMY_CFG, years: 2 }, bot), b = runEconomyGame(3, { ...ECONOMY_CFG, years: 2 }, bot);
  assert.deepEqual(a, b);
  assert.equal(a.placements, 8);
});
