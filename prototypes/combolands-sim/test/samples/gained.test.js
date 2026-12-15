import test from 'node:test';
import assert from 'node:assert/strict';
import { playWeek } from '../../src/week.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('gained signal and counter filter (P3-i, CL-15): Bank pays 1 gold per Reroll or Remove gained in range 4', () => {
  // Source: Bank "Each time a building in range 4 gains a Reroll or Remove, 1 gold".
  // Expected-value reasoning: the Wheat Field at x=1 grows in the 4th playWeek and gains 1 Reroll and 1 Remove:
  // two gained events, so the Bank (x=0) gains 2 gold. Before that, nothing is gained: 0 gold after 3 weeks.
  withRows();
  const s = fromAscii(['BW.'], { B: 'Bank', W: 'Wheat Field' });
  for (let i = 0; i < 3; i++) playWeek(s, null);
  assert.equal(s.gold, 0);
  playWeek(s, null);
  assert.equal(s.rerolls, 1);
  assert.equal(s.gold, 2);
  reset();
});
