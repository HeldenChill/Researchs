import test from 'node:test';
import assert from 'node:assert/strict';
import { legalCells } from '../../src/words.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('needs range allTerrain (P2-l, CL-14): Trawler only where all of range 2 is Ocean', () => {
  // Source: Trawler "Built on a tile where all of range 2 around it is Ocean or Shoreline" (Shoreline is an Ocean tile, CL-14).
  // Expected-value reasoning: row '.~~~~~': ground at x=0. x=1 and x=2 have it within range 2, so refused;
  // x=3, x=4, x=5 see only Ocean. Ground x=0 is not Ocean (placedOn), refused.
  withRows();
  assert.deepEqual(legalCells(fromAscii(['.~~~~~']), 'Trawler').map((c) => c.x), [3, 4, 5]);
  reset();
});
