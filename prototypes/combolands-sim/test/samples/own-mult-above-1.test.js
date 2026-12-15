import test from 'node:test';
import assert from 'node:assert/strict';
import { multOf } from '../../src/words.js';
import { pieceAt } from '../../src/state.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test("boost value ownMultAbove1 (P2-k, CL-14): Fishing Hut adds its Mult above 1 to Fishing in range 5", () => {
  // Source: Fishing Hut "Adds the part of Fishing Hut's own Mult above 1 to the Mult of Fishing" in range 5, not other Fishing Huts.
  // Expected-value reasoning: Hut A (x=0) has +2 Mult counter, so Mult 3, part above 1 = 2. Fish Farm (x=2): 1 + 2 = 3.
  // Hut B (x=4) is excluded by notKind, so its Mult stays 1 (its own part above 1 is 0, adding 0 to the Farm).
  withRows();
  const s = fromAscii(['A~F~B'], { A: { kind: 'Fishing Hut', terrain: 'ocean' }, F: { kind: 'Fish Farm', terrain: 'ocean' }, B: { kind: 'Fishing Hut', terrain: 'ocean' } });
  pieceAt(s, 0, 0).counters.mult = 2;
  s.rev++;
  assert.equal(multOf(s, pieceAt(s, 2, 0)), 3);
  assert.equal(multOf(s, pieceAt(s, 4, 0)), 1);
  reset();
});
