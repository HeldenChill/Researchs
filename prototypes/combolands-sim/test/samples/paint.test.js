import test from 'node:test';
import assert from 'node:assert/strict';
import { matchFilter, multOf } from '../../src/words.js';
import { equip, paintPiece, pieceAt } from '../../src/state.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('paint, Wild, painted (P5-j, CL-17): Rainbow Paint makes a building match every category; Ingots -3 to painted', () => {
  // Source: Rainbow Paint "Matches every category"; Ingots "-3 to the multiplier of a building with paint applied ...
  // 1-3 = -2". Expected-value reasoning: Ranch painted Rainbow matches tags Stall and guild Civic; Church unpainted
  // does not match Stall. Ingots equipped: Ranch Mult 1 - 3 = -2; Church 1.
  withRows();
  const s = fromAscii(['R.C'], { R: 'Ranch', C: 'Church' });
  paintPiece(s, pieceAt(s, 0, 0), 'Rainbow Paint');
  const r = { x: 0, y: 0, piece: pieceAt(s, 0, 0) };
  assert.equal(matchFilter(s, r, { tags: ['Stall'] }), true);
  assert.equal(matchFilter(s, r, { guild: 'Civic' }), true);
  assert.equal(matchFilter(s, { x: 2, y: 0, piece: pieceAt(s, 2, 0) }, { tags: ['Stall'] }), false);
  equip(s, 'Ingots');
  assert.equal(multOf(s, pieceAt(s, 0, 0)), -2);
  assert.equal(multOf(s, pieceAt(s, 2, 0)), 1);
  reset();
});
