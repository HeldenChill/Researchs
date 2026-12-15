import test from 'node:test';
import assert from 'node:assert/strict';
import { playWeek } from '../../src/week.js';
import { pieceAt } from '../../src/state.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test("create kind target (P2-c, CL-14): Gardener's Cottage copies an adjacent Nature onto a tile its terrain allows", () => {
  // Source: Gardener's Cottage "copies 1 adjacent Nature onto an empty tile in range 3 whose terrain that building can go on".
  // Expected-value reasoning: every 5 fires in the 6th playWeek (countdown 5..0). The only adjacent Nature is the
  // Forest (x=0). Empty tiles in range 3: x=2 and x=4 are Ocean (Forest cannot go there), x=3 is Ground. So the copy
  // lands on x=3 as a Forest, and the Ocean tiles stay empty.
  withRows();
  const s = fromAscii(['FC~.~'], { F: 'Forest', C: "Gardener's Cottage" });
  for (let i = 0; i < 6; i++) playWeek(s, null);
  assert.equal(pieceAt(s, 3, 0)?.kind, 'Forest');
  assert.equal(pieceAt(s, 2, 0), null);
  assert.equal(pieceAt(s, 4, 0), null);
  reset();
});
