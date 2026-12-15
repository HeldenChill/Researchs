import test from 'node:test';
import assert from 'node:assert/strict';
import { targetsOf } from '../../src/words.js';
import { pieceAt } from '../../src/state.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

const ranger = { name: 'Test Ranger', guild: 'Test', tier: 'standard', tags: [], note: 'test only: range-1 select.',
  rules: [{ when: { kind: 'every', n: 3 }, select: { reach: 'range', range: 1, filter: { kind: 'Forest' }, pick: 'all' }, do: [{ word: 'add', value: 1 }] }] };

test('modify reach whenInRange false (P4-c, CL-16): a Stable gives an adjacent ranged building its range-4 circle', () => {
  // Source: Stable "An adjacent building that has a range gains a range-4 circle centered on the Stable".
  // Expected-value reasoning: Test Ranger (range 1) at (0,0); Stable at (1,1) is adjacent but diagonal, so outside
  // range 1 (1+1 = 2, not < 2): the Crane rule would add nothing. Forest at (4,1): 3 from the Stable (9 < 20, in range 4),
  // out of the Ranger's own range. With P4-c the Ranger's targets are [(4,1)].
  withRows([ranger]);
  const s = fromAscii(['R....', '.S..F'], { R: 'Test Ranger', S: 'Stable', F: 'Forest' });
  const t = targetsOf(s, pieceAt(s, 0, 0), ranger.rules[0].select).map((q) => `${q.x},${q.y}`);
  assert.deepEqual(t, ['4,1']);
  reset();
});
