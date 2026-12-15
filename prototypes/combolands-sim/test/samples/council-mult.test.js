import test from 'node:test';
import assert from 'node:assert/strict';
import { multOf } from '../../src/words.js';
import { castVote, pieceAt } from '../../src/state.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('councilMult (P5-d, CL-17): Mult to target categories by the vote table; natural objects get none', () => {
  // Source: "1 vote +0.25, 2 votes +0.25, 3 votes +0.5, 4 +0.5, 5 +0.75, then +0.25 per vote"; natural objects get no
  // councillor Mult. Expected-value reasoning: Druid targets Nature and Sacred. Church (Sacred): 1 vote 1.25,
  // 3 votes 1.5, 6 votes 0.75 + 0.25 = 1 more, so 2. Forest (natural object, not a building) stays 1.
  withRows();
  const s = fromAscii(['C.F'], { C: 'Church', F: 'Forest' });
  castVote(s, 'Druid');
  assert.equal(multOf(s, pieceAt(s, 0, 0)), 1.25);
  castVote(s, 'Druid'); castVote(s, 'Druid');
  assert.equal(multOf(s, pieceAt(s, 0, 0)), 1.5);
  castVote(s, 'Druid'); castVote(s, 'Druid'); castVote(s, 'Druid');
  assert.equal(multOf(s, pieceAt(s, 0, 0)), 2);
  assert.equal(multOf(s, pieceAt(s, 2, 0)), 1);
  reset();
});
