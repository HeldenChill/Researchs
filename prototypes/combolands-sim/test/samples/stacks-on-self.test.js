import test from 'node:test';
import assert from 'node:assert/strict';
import { legalCells, multOf } from '../../src/words.js';
import { playWeek } from '../../src/week.js';
import { allPieces, pieceAt } from '../../src/state.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('stacksOnSelf and boost per level (P3-g, CL-15): an Obelisk built on an Obelisk gives another +0.5 Mult', () => {
  // Source: Obelisk "+0.5 Mult to adjacent buildings. Building it on top of another Obelisk gives adjacent buildings another +0.5 Mult".
  // Expected-value reasoning: Obelisk at (0,0), Church at (1,0): Church Mult 1.5. The Obelisk tile is a legal place for
  // another Obelisk; building there makes level 1, still one piece, and the Church Mult becomes 1 + 0.5 x 2 = 2.
  withRows();
  const s = fromAscii(['OC'], { O: 'Obelisk', C: 'Church' });
  assert.equal(multOf(s, pieceAt(s, 1, 0)), 1.5);
  assert.ok(legalCells(s, 'Obelisk').some((c) => c.x === 0 && c.y === 0));
  playWeek(s, { kind: 'Obelisk', x: 0, y: 0 });
  assert.equal(allPieces(s).filter((p) => p.kind === 'Obelisk').length, 1);
  assert.equal(multOf(s, pieceAt(s, 1, 0)), 2);
  reset();
});
