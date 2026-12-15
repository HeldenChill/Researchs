import test from 'node:test';
import assert from 'node:assert/strict';
import { multOf } from '../../src/words.js';
import { pieceAt } from '../../src/state.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('boost per target to self (P2-a, CL-14): Fruit Orchard +1 own Mult per adjacent Apiary', () => {
  // Source: Fruit Orchard "+1 to its own Mult for each adjacent Apiary".
  // Expected-value reasoning: grown Orchard at x=1 between 2 Apiaries: Mult 1 + 2 = 3. The Apiaries are
  // not boosted (the boost goes to self, not to targets): Mult 1 each.
  withRows();
  const s = fromAscii(['AOA'], { A: 'Apiary', O: 'Fruit Orchard (grown)' });
  assert.equal(multOf(s, pieceAt(s, 1, 0)), 3);
  assert.equal(multOf(s, pieceAt(s, 0, 0)), 1);
  reset();
});
