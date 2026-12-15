import test from 'node:test';
import assert from 'node:assert/strict';
import { matchFilter } from '../../src/words.js';
import { pieceAt } from '../../src/state.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('modify guild (P4-d, CL-16): a building enclosed by Palisades counts as Frontier, not its own guild', () => {
  // Source: Palisade "Tiles enclosed by Palisade count as Frontier instead of their original guild".
  // Expected-value reasoning: a Church (Civic) at (2,2) inside a ring of 8 Palisades: guild filter Frontier matches,
  // Civic does not. A Church outside any ring (second board) stays Civic.
  withRows();
  const s = fromAscii(['.....', '.PPP.', '.PCP.', '.PPP.', '.....'], { P: 'Palisade', C: 'Church' });
  const t = { x: 2, y: 2, piece: pieceAt(s, 2, 2) };
  assert.equal(matchFilter(s, t, { guild: 'Frontier' }), true);
  assert.equal(matchFilter(s, t, { guild: 'Civic' }), false);
  const o = fromAscii(['..C'], { C: 'Church' });
  assert.equal(matchFilter(o, { x: 2, y: 0, piece: pieceAt(o, 2, 0) }, { guild: 'Civic' }), true);
  reset();
});
