import test from 'node:test';
import assert from 'node:assert/strict';
import { matchFilter } from '../../src/words.js';
import { pieceAt } from '../../src/state.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test("filter coveredBy (P5-h, CL-17): a building in a Provisioner's range", () => {
  // Source: Inventor "Each time a building in a Provisioner's range triggers". Expected-value reasoning: Kitchen
  // (Provisioner, range 4) at x=0. Ranch at x=3 (9 < 20): covered. Ranch at x=6 (36, not < 20; not adjacent): not.
  withRows();
  const s = fromAscii(['K..R..R'], { K: 'Kitchen', R: 'Ranch' });
  const f = { neighbours: { reach: 'coveredBy', tags: ['Provisioner'] } }; // CL-24 (was coveredBy filter)
  assert.equal(matchFilter(s, { x: 3, y: 0, piece: pieceAt(s, 3, 0) }, f), true);
  assert.equal(matchFilter(s, { x: 6, y: 0, piece: pieceAt(s, 6, 0) }, f), false);
  reset();
});
