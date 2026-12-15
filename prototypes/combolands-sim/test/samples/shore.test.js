import test from 'node:test';
import assert from 'node:assert/strict';
import { legalCells } from '../../src/words.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('shore (P2-i, CL-14): Seaweed Farm goes only on an Ocean tile next to land', () => {
  // Source: Seaweed Farm "Placed on: Shoreline"; owner: Shoreline = an Ocean tile next to land.
  // Expected-value reasoning: row '.~~' : x=0 ground (not ocean), x=1 ocean touching ground (shore), x=2 ocean
  // touching only ocean (open water). Only (1,0) is legal.
  withRows();
  assert.deepEqual(legalCells(fromAscii(['.~~']), 'Seaweed Farm'), [{ x: 1, y: 0 }]);
  reset();
});
