import test from 'node:test';
import assert from 'node:assert/strict';
import { playWeek } from '../../src/week.js';
import { pieceAt } from '../../src/state.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('grown signal (P2-b, CL-14): Windmill scores when an adjacent Crop grows on its own', () => {
  // Source: Windmill "Each time an adjacent Crop grows and changes on its own, +40 per Residence or Training in range 4".
  // Expected-value reasoning: Wheat Field (x=0) grows in the 4th playWeek (every 3 counts 3,2,1,0, as in the
  // Wagon trace). Windmill (x=1) hears it and scores 40 x 1 Residence (Picker's Hut, x=2) = 40, Mult 1.
  // Picker's Hut has no Berry Bush, so it adds 0. Total over 4 weeks: 40.
  withRows();
  const s = fromAscii(['WMP'], { W: 'Wheat Field', M: 'Windmill', P: "Picker's Hut" });
  let total = 0;
  for (let i = 0; i < 4; i++) total += playWeek(s, null).score;
  assert.equal(pieceAt(s, 0, 0).kind, 'Wheat Field (grown)');
  assert.equal(total, 40);
  reset();
});
