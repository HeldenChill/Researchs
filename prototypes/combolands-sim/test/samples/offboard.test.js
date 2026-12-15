import test from 'node:test';
import assert from 'node:assert/strict';
import { multOf } from '../../src/words.js';
import { equip, castVote, pieceAt } from '../../src/state.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('off-board pieces (P5-a, CL-17): an equipped Tome boosts its guild; a councillor is seated once', () => {
  // Source: Tome "A constant +0.5 Mult on that guild's buildings"; council "Votes are counted per councillor".
  // Expected-value reasoning: Church (Civic) and Ranch (Agricultural). Equip Tome (Civic): Church 1.5, Ranch 1.
  // Two votes for Druid: one off-board piece with 2 votes; the board has no piece for it.
  withRows();
  const s = fromAscii(['C.R'], { C: 'Church', R: 'Ranch' });
  equip(s, 'Tome (Civic)');
  assert.equal(multOf(s, pieceAt(s, 0, 0)), 1.5);
  assert.equal(multOf(s, pieceAt(s, 2, 0)), 1);
  castVote(s, 'Druid');
  castVote(s, 'Druid');
  assert.deepEqual(s.offboard.filter((p) => p.kind === 'Druid').map((p) => p.counters.votes), [2]);
  reset();
});
