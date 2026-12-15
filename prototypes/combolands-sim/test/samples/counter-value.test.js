import test from 'node:test';
import assert from 'node:assert/strict';
import { playWeek } from '../../src/week.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('add value from a counter (P3-m, CL-15): Vault scores gold x 10', () => {
  // Source: Vault "Every 3 weeks, points equal to your gold x10". Expected-value reasoning: gold set to 7; every 3
  // fires in the 4th playWeek: 70 at Mult 1. Weeks 1 to 3 score 0.
  withRows();
  const s = fromAscii(['V..'], { V: 'Vault' });
  s.gold = 7;
  let total = 0;
  for (let i = 0; i < 4; i++) total += playWeek(s, null).score;
  assert.equal(s.heirloomValue, 0);
  assert.equal(total, 70);
  reset();
});
