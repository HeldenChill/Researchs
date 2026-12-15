import test from 'node:test';
import assert from 'node:assert/strict';
import { legalCells } from '../../src/words.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('needs global (P2-f, CL-14): Reservoir only if no Reservoir is in town', () => {
  // Source: Reservoir "Can only be built if there is no Reservoir in your town".
  // Expected-value reasoning: empty 3-tile board allows all 3 tiles; with a Reservoir at x=0, far tiles
  // (x=3, x=4, not adjacent) are still refused because the count is town-wide, so 0 legal tiles.
  withRows();
  assert.equal(legalCells(fromAscii(['...']), 'Reservoir').length, 3);
  assert.deepEqual(legalCells(fromAscii(['R....'], { R: 'Reservoir' }), 'Reservoir'), []);
  reset();
});
