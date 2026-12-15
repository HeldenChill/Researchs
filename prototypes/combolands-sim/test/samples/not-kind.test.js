import test from 'node:test';
import assert from 'node:assert/strict';
import { rowOf, targetsOf } from '../../src/words.js';
import { pieceAt } from '../../src/state.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('notKind (P2-j, CL-14): Fish Trap activates Fishing in range 5, excluding other Fish Traps', () => {
  // Source: Fish Trap "activates all Fishing in range 5 (excluding other Fish Traps)".
  // Expected-value reasoning: T at x=0 is the source; F (Fish Farm, Fishing) at x=2 and the other Fish Trap at x=4
  // are both Fishing and in range. Only the Fish Farm is a target: 1 target at x=2.
  withRows();
  const s = fromAscii(['T~F~U'], { T: { kind: 'Fish Trap', terrain: 'ocean' }, F: { kind: 'Fish Farm', terrain: 'ocean' }, U: { kind: 'Fish Trap', terrain: 'ocean' } });
  const trap = pieceAt(s, 0, 0);
  const xs = targetsOf(s, trap, rowOf('Fish Trap').rules[0].select).map((t) => t.x);
  assert.deepEqual(xs, [2]);
  reset();
});
