import test from 'node:test';
import assert from 'node:assert/strict';
import { playWeek } from '../../src/week.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('counters votes and upgrades (P3-h, CL-15): Statue gains 1 vote, Mason 1 Building Upgrade', () => {
  // Source: Statue "When built, gain 1 vote for a random councillor"; Mason "When built, gain 1 random Building Upgrade".
  // Expected-value reasoning: count only (like potions). Statue placed beside a Forest: votes 0 to 1. Mason placed
  // beside a Church (a building, not Nature): upgrades 0 to 1. Neither scores.
  withRows();
  const s = fromAscii(['F..C'], { F: 'Forest', C: 'Church' });
  assert.equal(s.votes, 0);
  assert.equal(s.upgrades, 0);
  assert.equal(playWeek(s, { kind: 'Statue', x: 1, y: 0 }).score, 0);
  assert.equal(s.votes, 1);
  playWeek(s, { kind: 'Mason', x: 2, y: 0 });
  assert.equal(s.upgrades, 1);
  reset();
});
