import test from 'node:test';
import assert from 'node:assert/strict';
import { legalCells } from '../../src/words.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('needs orth (P2-g, CL-14): Irrigation built connected to a Reservoir, not diagonally', () => {
  // Source: Irrigation "Built connected to a Reservoir or Irrigation (doesn't connect diagonally)".
  // Expected-value reasoning: Reservoir at the centre (1,1) of a 3x3 ground board. Only its 4 orthogonal
  // neighbours are legal; the 4 corners touch it only diagonally.
  withRows();
  const s = fromAscii(['...', '.R.', '...'], { R: 'Reservoir' });
  assert.deepEqual(legalCells(s, 'Irrigation'), [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: 2, y: 1 }, { x: 1, y: 2 }]);
  reset();
});
