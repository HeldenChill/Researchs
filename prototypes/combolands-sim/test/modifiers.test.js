import test from 'node:test';
import assert from 'node:assert/strict';
import { registerRows, rowOf, targetsOf, pickTargets } from '../src/words.js';
import { allRows, fullRows } from '../src/rows/index.js';
import { modifierRows } from '../src/rows/modifiers.js';
import { equip, pieceAt } from '../src/state.js';
import { fromAscii } from './helpers.js';

test('Lumber Axe: Woodcutter takes 1 more target (passive modify targets)', () => {
  // Source: Lumber Axe "Woodcutter and Forester each take 1 more target". Expected-value reasoning: Woodcutter picks
  // 1 Forest in range 2; with 3 Forests in range and Lumber Axe equipped it picks 2.
  registerRows([...fullRows, ...modifierRows]);
  const s = fromAscii(['FWFF'], { F: 'Forest', W: 'Woodcutter' });
  const w = pieceAt(s, 1, 0);
  const sel = rowOf('Woodcutter').rules[0].select;
  assert.equal(pickTargets(s, w, targetsOf(s, w, sel), sel).length, 1);
  equip(s, 'Lumber Axe');
  assert.equal(pickTargets(s, w, targetsOf(s, w, sel), sel).length, 2);
  registerRows(allRows);
});
