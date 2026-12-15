import test from 'node:test';
import assert from 'node:assert/strict';
import { playWeek } from '../../src/week.js';
import { equip } from '../../src/state.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('modify sign (P5-l, CL-17): Fawkes Mask flips the sign of Rogues scores', () => {
  // Source: "Fawkes Mask is the heirloom that flips the signs of the 3 Rogues buildings". Expected-value reasoning:
  // the scored sample board: Stockpile placed beside Hideout scores +20, Hideout -100: week -80. With Fawkes Mask
  // equipped, Hideout gives +100: week 20 + 100 = 120.
  withRows();
  const s = fromAscii(['H...'], { H: 'Hideout' });
  equip(s, 'Fawkes Mask');
  assert.equal(playWeek(s, { kind: 'Stockpile', x: 1, y: 0 }).score, 120);
  reset();
});
