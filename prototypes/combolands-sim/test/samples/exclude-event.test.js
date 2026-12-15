import test from 'node:test';
import assert from 'node:assert/strict';
import { rowOf, targetsOf } from '../../src/words.js';
import { pieceAt } from '../../src/state.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('excludeEvent (P2-d, CL-14): Harvester leaves out the created building that set it off', () => {
  // Source: Harvester "activates 1 random adjacent building (excluding the building that set it off)".
  // Expected-value reasoning: Ranch at x=0 is the just-created building (event at 0,0); Ranch at x=2 is not.
  // Both are adjacent and activatable; only x=2 is a target.
  withRows();
  const s = fromAscii(['RHQ'], { R: 'Ranch', H: 'Harvester', Q: 'Ranch' });
  const ev = { type: 'created', kind: 'Ranch', x: 0, y: 0, sourceId: 999 };
  const xs = targetsOf(s, pieceAt(s, 1, 0), rowOf('Harvester').rules[0].select, { event: ev, sourceId: ev.sourceId }).map((t) => t.x);
  assert.deepEqual(xs, [2]);
  reset();
});
