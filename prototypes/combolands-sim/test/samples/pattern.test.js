import test from 'node:test';
import assert from 'node:assert/strict';
import { playWeek } from '../../src/week.js';
import { pieceAt } from '../../src/state.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

const remover = { name: 'Test Remover', guild: null, tier: 'standard', tags: [], note: 'test only: removes all adjacent pieces when built.',
  rules: [{ when: { kind: 'placed' }, select: { reach: 'adjacent', pick: 'all' }, do: [{ word: 'change', op: 'remove' }] }] };

test('pattern, heirlooms, unremovable (P3-j, CL-15): 4 Temple Wings in a square give 1 heirloom and cannot be removed', () => {
  // Source: Temple Wing "Build all 4 adjacent to each other in the correct positions to gain a special Legendary
  // heirloom. Built wings can't be removed". Expected-value reasoning: NW (0,0), NE (1,0), SW (0,1) stand; placing
  // SE at (1,1) completes the square: heirlooms 0 to 1. A second board with SE placed at the wrong corner, (2,1): 0.
  // Then a Test Remover at (2,0) touches NE and SE: neither is removed.
  withRows([remover]);
  const legend = { A: 'Temple North-West Wing', B: 'Temple North-East Wing', C: 'Temple South-West Wing' };
  const s = fromAscii(['AB..', 'C...'], legend);
  assert.equal(s.heirlooms, 0);
  playWeek(s, { kind: 'Temple South-East Wing', x: 1, y: 1 });
  assert.equal(s.heirlooms, 1);
  playWeek(s, { kind: 'Test Remover', x: 2, y: 0 });
  assert.equal(pieceAt(s, 1, 0).kind, 'Temple North-East Wing');
  assert.equal(pieceAt(s, 1, 1).kind, 'Temple South-East Wing');
  const w = fromAscii(['AB..', 'C...'], legend);
  playWeek(w, { kind: 'Temple South-East Wing', x: 2, y: 1 });
  assert.equal(w.heirlooms, 0);
  reset();
});
