import assert from 'node:assert/strict';
import { game } from '../pass-2/games.mjs';
import { setup, simulate } from './supply.mjs';
import { reachCells } from '../../../src/reach.js';

process.env.CAPTURED = '1';
for (const arm of ['baseline', 'half', 'wide', 'both']) {
  const s = setup(1201, 'farmer', 0.75, arm);
  const reach = name => reachCells(s, 5, 5, s.pool.find(g => g.name === name).rules[0].reach).length;
  const wide = arm === 'wide' || arm === 'both';
  assert.deepEqual([reach('Ex Convert'), reach('Ex Transfer')], wide ? [9, 8] : [5, 4]);
  assert.ok(s.pool.every(g => (g.legacy ?? s.cfg.soilLegacy) === (['half', 'both'].includes(arm) ? 2 : 4)));
  assert.equal(s.cfg.soilChargeCaptured, true);
}
const reference = game(1201, 'scarce', 'farmer', 0.75);
const baseline = simulate(1201, 'farmer', 0.75, 'baseline');
for (const key of ['V', 'converted', 'transferred', 'unused', 'deathDeposited', 'depleted', 'supply', 'unusedNeverAimed']) {
  assert.equal(baseline[key], reference[key], key);
}
const half = simulate(1201, 'farmer', 0.75, 'half');
assert.equal(half.deathDeposited, baseline.deathDeposited / 2);
assert.equal(half.boards, baseline.boards);
console.log('Matched pass 2 with captured timing. Verified reach, death deposits and fixed farmer placements.');
