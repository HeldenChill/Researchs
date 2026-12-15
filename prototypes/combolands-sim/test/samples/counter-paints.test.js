import test from 'node:test';
import assert from 'node:assert/strict';
import { playWeek } from '../../src/week.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('counter paints (P5-i, CL-17): Artist votes 1, 3 and each from 5 give 1 Paint', () => {
  // Source: Artist "Vote 1, vote 3, and each vote from 5 on give 1 random Paint". Expected-value reasoning: count only.
  // After 3 votes: votes 1 and 3 paid, paints 2.
  withRows();
  const s = fromAscii(['.']);
  assert.equal(s.paints, 0);
  for (let i = 0; i < 3; i++) playWeek(s, { vote: 'Artist' });
  assert.equal(s.paints, 2);
  reset();
});
