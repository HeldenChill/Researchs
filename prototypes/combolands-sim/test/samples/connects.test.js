import test from 'node:test';
import assert from 'node:assert/strict';
import { neighboursOf } from '../../src/words.js';
import { pieceAt } from '../../src/state.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('connects all (P1-c): tiles adjacent to a Portal count as adjacent to every Portal', () => {
  // Expected-value reasoning: Faerie Ring at 0 touches Portal at 1; Portal at 5 touches Stockpile at 6.
  // With connects 'all' the two Portals are one group, so the Ring's adjacent pieces are both Portals and the Stockpile.
  withRows();
  const s = fromAscii(['FP...PS'], { F: 'Faerie Ring', P: 'Portal', S: 'Stockpile' });
  const kinds = neighboursOf(s, pieceAt(s, 0, 0), { reach: 'adjacent' }).map((p) => `${p.kind}@${p.x}`).sort();
  assert.deepEqual(kinds, ['Portal@1', 'Portal@5', 'Stockpile@6']);
  reset();
});
