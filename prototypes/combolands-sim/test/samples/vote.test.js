import test from 'node:test';
import assert from 'node:assert/strict';
import { playWeek } from '../../src/week.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test("when vote (P5-b, CL-17): Merchant's votes 1, 3 and each from 5 give 5 gold", () => {
  // Source: Merchant "Vote 1, vote 3, and each vote from 5 on give 5 gold". Expected-value reasoning: a vote is a move
  // { vote: name }. After votes 1..6: gold from votes 1, 3, 5, 6 = 4 x 5 = 20; after vote 2 alone it is still 5.
  withRows();
  const s = fromAscii(['...']);
  playWeek(s, { vote: 'Merchant' });
  assert.equal(s.gold, 5);
  playWeek(s, { vote: 'Merchant' });
  assert.equal(s.gold, 5);
  for (let i = 0; i < 4; i++) playWeek(s, { vote: 'Merchant' });
  assert.equal(s.gold, 20);
  reset();
});
