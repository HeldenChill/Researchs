import test from 'node:test';
import assert from 'node:assert/strict';
import { legalCells } from '../../src/words.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('terrain filter alone (P1-d): Enclave only on Ground next to a Sand tile, empty or occupied', () => {
  // Expected-value reasoning, board 1: x=0 Stockpile on ground, x=1 ground (touches only ground), x=2 ground
  // (touches empty sand at x=3), x=3 sand (Enclave is placedOn ground). Only (2,0) is legal: the piece at x=0 must not count.
  withRows();
  assert.deepEqual(legalCells(fromAscii(['G..s'], { G: 'Stockpile' }), 'Enclave'), [{ x: 2, y: 0 }]);
  // Board 2: x=0 sand with a Stockpile on it; x=1 ground touches it, so it is legal; x=2 does not.
  assert.deepEqual(legalCells(fromAscii(['S..'], { S: { kind: 'Stockpile', terrain: 'sand' } }), 'Enclave'), [{ x: 1, y: 0 }]);
  reset();
});
