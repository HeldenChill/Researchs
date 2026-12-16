import test from 'node:test';
import assert from 'node:assert/strict';
import { playWeek } from '../../src/week.js';
import { pieceAt } from '../../src/state.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

const trigger = { name: 'Test Trigger', guild: null, tier: 'standard', tags: [], note: 'test only: when built, activates an adjacent Warehouse.',
  rules: [{ when: { kind: 'placed' }, select: { reach: 'adjacent', filter: { kind: 'Warehouse' }, pick: 'all' }, do: [{ word: 'activate' }] }] };

test('stored counter (P2-o, CL-14): Warehouse stores scores in range 3, releases them when triggered, then resets', () => {
  // Source: Warehouse "stores that score ... when triggered, releases it all at once" and resets to 0.
  // Expected-value reasoning: week 1, Stockpile placed at (1,0). Range 2 (dx*dx+dy*dy < 6) holds (0,0) Warehouse and
  // 6 empty Ground tiles (2,0),(3,0),(0,1),(1,1),(2,1),(3,1): +60. The Warehouse stores 60 x Stockpile Mult 1 = 60.
  // Week 2, Test Trigger at (0,1) activates the Warehouse: it releases 60 (its Mult 1); store goes back to 0 (CL-20: piece store, reset is an add of -store).
  withRows([trigger]);
  const s = fromAscii(['W....', '.....'], { W: 'Warehouse' });
  const w1 = playWeek(s, { kind: 'Stockpile', x: 1, y: 0 }).score;
  assert.equal(w1, 60);
  assert.equal(pieceAt(s, 0, 0).counters.store, w1);
  const w2 = playWeek(s, { kind: 'Test Trigger', x: 0, y: 1 }).score;
  assert.equal(w2, w1);
  assert.equal(pieceAt(s, 0, 0).counters.store, 0);
  reset();
});
