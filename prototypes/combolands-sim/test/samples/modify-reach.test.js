import test from 'node:test';
import assert from 'node:assert/strict';
import { rowOf, targetsOf } from '../../src/words.js';
import { pieceAt } from '../../src/state.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test("modify reach (P2-m, CL-14): a Crane inside a Ship's range adds a range-7 circle around the Crane", () => {
  // Source: Crane "When inside a Ship's range, that Ship's range gains a range-7 circle centered on the Crane".
  // Expected-value reasoning: Fishing Boat (Ship, range 2) at x=0; Crane at x=2 is in its range (4 < 6).
  // Forest at x=9 is 9 from the Boat (out of range 2) but 7 from the Crane (49 < 56, in range 7): the Boat's
  // Nature targets become [x=9]. Board 2 (no Crane): no targets.
  withRows();
  const legend = { B: { kind: 'Fishing Boat', terrain: 'ocean' }, C: { kind: 'Crane', terrain: 'sand' }, F: 'Forest' };
  const sel = rowOf('Fishing Boat').rules[0].select;
  const s = fromAscii(['B~C~~~~~~F'], legend);
  assert.deepEqual(targetsOf(s, pieceAt(s, 0, 0), sel).map((t) => t.x), [9]);
  const s2 = fromAscii(['B~~~~~~~~F'], legend);
  assert.deepEqual(targetsOf(s2, pieceAt(s2, 0, 0), sel).map((t) => t.x), []);
  reset();
});
