import test from 'node:test';
import assert from 'node:assert/strict';
import { rangeOf, multOf } from '../../src/words.js';
import { castVote, equip, pieceAt } from '../../src/state.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('perAround (P5-f, CL-17): Warrior vote 2 gives Training range +1 per 3 adjacent Nature; Harvest Basket per adjacent Stall', () => {
  // Source: Warrior "For every 3 adjacent Nature, Training range +1"; Harvest Basket "Each Stall gets +0.5 Mult per
  // other Stall adjacent to it". Expected-value reasoning: Barracks (Training, range 2) with 3 adjacent Forests: 2 + 1 = 3;
  // a Barracks with 2 adjacent Forests: 2 + floor(2/3) = 2. Board 2: Deli Stall between 2 Stalls: 1 + 2 x 0.5 = 2.
  withRows();
  const s = fromAscii(['FFF...', '.B..FF', '....B.'], { F: 'Forest', B: 'Barracks' });
  castVote(s, 'Warrior'); castVote(s, 'Warrior');
  assert.equal(rangeOf(s, pieceAt(s, 1, 1), 2), 3);
  assert.equal(rangeOf(s, pieceAt(s, 4, 2), 2), 2);
  const b = fromAscii(['GDS'], { G: "Grocer's Stall", D: 'Deli Stall', S: 'Supplies Stall' });
  equip(b, 'Harvest Basket');
  assert.equal(multOf(b, pieceAt(b, 1, 0)), 2);
  reset();
});
