import test from 'node:test';
import assert from 'node:assert/strict';
import { legalCells } from '../../src/words.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test("needs max (P1-a): Wizard's Tower can't be built adjacent to any other building", () => {
  // Expected-value reasoning: Stockpile at (0,0). (1,0) touches it, so it is refused; (2,0) and (3,0) touch nothing.
  withRows();
  const s = fromAscii(['S...'], { S: 'Stockpile' });
  assert.deepEqual(legalCells(s, "Wizard's Tower"), [{ x: 2, y: 0 }, { x: 3, y: 0 }]);
  reset();
});
