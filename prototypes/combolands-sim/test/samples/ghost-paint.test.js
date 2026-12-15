import test from 'node:test';
import assert from 'node:assert/strict';
import { rowOf, targetsOf, tagsOf } from '../../src/words.js';
import { paintPiece, pieceAt } from '../../src/state.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('Ghost Paint (P5-k, CL-17): the painted building searches for another category; its own does not change', () => {
  // Source: Ghost Paint "Changes the category the painted building searches for to any category that is on the map.
  // The painted building's own category doesn't change". Expected-value reasoning: Church counts Sacred in range 5.
  // Statue (Sacred) at x=2, Forest (Nature) at x=4. Unpainted: targets [x=2]. Painted Sacred to Nature: [x=4], and the
  // Church is still Sacred.
  withRows();
  const s = fromAscii(['C.T.F'], { C: 'Church', T: 'Statue', F: 'Forest' });
  const church = pieceAt(s, 0, 0);
  const sel = rowOf('Church').rules[0].select;
  assert.deepEqual(targetsOf(s, church, sel).map((t) => t.x), [2]);
  paintPiece(s, church, 'Ghost Paint', { from: 'Sacred', to: 'Nature' });
  assert.deepEqual(targetsOf(s, church, sel).map((t) => t.x), [4]);
  assert.ok(tagsOf(s, church).includes('Sacred'));
  reset();
});
