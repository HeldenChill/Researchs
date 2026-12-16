import test from 'node:test';
import assert from 'node:assert/strict';
import { playWeek } from '../../src/week.js';
import { allPieces } from '../../src/state.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('if from targets (P3-n, CL-15, now CL-19): Jeweller raises heirloom value by 3 when the removed building is Luxury, else 1', () => {
  // Source: Jeweller "removes 1 random adjacent building and raises the sell value ... by 1 (by 3 if ... Luxury)".
  // Expected-value reasoning: fires in the 4th playWeek. Board 1: only neighbour is a Bank (Luxury): removed, +1 +2 = 3.
  // Board 2: only neighbour is a Church (not Luxury): removed, +1.
  withRows();
  const a = fromAscii(['JB'], { J: 'Jeweller', B: 'Bank' });
  for (let i = 0; i < 4; i++) playWeek(a, null);
  assert.deepEqual(allPieces(a).map((p) => p.kind), ['Jeweller']);
  assert.equal(a.heirloomValue, 3);
  const b = fromAscii(['JC'], { J: 'Jeweller', C: 'Church' });
  for (let i = 0; i < 4; i++) playWeek(b, null);
  assert.equal(b.heirloomValue, 1);
  reset();
});
