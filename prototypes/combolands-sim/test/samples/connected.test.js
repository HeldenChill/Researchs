import test from 'node:test';
import assert from 'node:assert/strict';
import { playWeek } from '../../src/week.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('reach connected (P3-f, CL-15): Town Hall +50 per Residence orthogonally connected to it', () => {
  // Source: Town Hall "When built, +50 for each connected Residence"; connections use up, down, left, right only.
  // Expected-value reasoning: Town Hall placed at (0,0). Lodging Houses (Residence) at (1,0), (2,0) and (2,1) form an
  // orthogonal chain from it: 3. (4,0) is cut off by the empty (3,0); (1,1) touches (0,0) only diagonally but is
  // orth-linked to (1,0) and (2,1): it is in the chain too. 4 x 50 = 200.
  withRows();
  const s = fromAscii(['.LL.L', '.LL..'], { L: 'Lodging House' });
  assert.equal(playWeek(s, { kind: 'Town Hall', x: 0, y: 0 }).score, 200);
  reset();
});
