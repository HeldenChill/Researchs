import test from 'node:test';
import assert from 'node:assert/strict';
import { multOf } from '../../src/words.js';
import { castVote, equip, pieceAt } from '../../src/state.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('neighbours tags and terrain (P5-e, CL-17): Ranger vote 4 pairs; Harpoon by Ocean', () => {
  // Source: Ranger "When Husbandry and Fishing are adjacent, both get +1.5 Mult"; Harpoon "+1 Mult to Martial
  // buildings adjacent to Ocean". Expected-value reasoning: 4 Ranger votes give targets +0.5. Ranch (Husbandry) beside
  // Fish Farm (Fishing): 1 + 0.5 + 1.5 = 3 each. A lone Ranch: 1.5. Board 2: Harpoon equipped; Academy (Martial) beside
  // Ocean: 2; Academy away from Ocean: 1.
  withRows();
  const s = fromAscii(['RF..R'], { R: 'Ranch', F: { kind: 'Fish Farm', terrain: 'ocean' } });
  for (let i = 0; i < 4; i++) castVote(s, 'Ranger');
  assert.equal(multOf(s, pieceAt(s, 0, 0)), 3);
  assert.equal(multOf(s, pieceAt(s, 1, 0)), 3);
  assert.equal(multOf(s, pieceAt(s, 4, 0)), 1.5);
  const b = fromAscii(['~A..A'], { A: 'Academy' });
  equip(b, 'Harpoon');
  assert.equal(multOf(b, pieceAt(b, 1, 0)), 2);
  assert.equal(multOf(b, pieceAt(b, 4, 0)), 1);
  reset();
});
