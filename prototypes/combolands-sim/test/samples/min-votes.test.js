import test from 'node:test';
import assert from 'node:assert/strict';
import { tagsOf } from '../../src/words.js';
import { castVote, pieceAt } from '../../src/state.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('minVotes (P5-c, CL-17): Druid from vote 4 makes Nature count as Sacred', () => {
  // Source: Druid "Vote 4: Nature also counts as Sacred". Expected-value reasoning: Forest (Nature). With 3 Druid
  // votes it is not Sacred; with the 4th it is, and it stays so.
  withRows();
  const s = fromAscii(['F'], { F: 'Forest' });
  for (let i = 0; i < 3; i++) castVote(s, 'Druid');
  assert.equal(tagsOf(s, pieceAt(s, 0, 0)).includes('Sacred'), false);
  castVote(s, 'Druid');
  assert.equal(tagsOf(s, pieceAt(s, 0, 0)).includes('Sacred'), true);
  reset();
});
