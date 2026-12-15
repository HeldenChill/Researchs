import test from 'node:test';
import assert from 'node:assert/strict';
import { playWeek } from '../../src/week.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test("counter potions (P1-b): Wizard's Tower, when built, gains 1 Potion", () => {
  // Expected-value reasoning: source "When built, gain 1 random Potion": potions goes 0 to 1, score unchanged.
  withRows();
  const s = fromAscii(['...']);
  assert.equal(s.potions, 0);
  const r = playWeek(s, { kind: "Wizard's Tower", x: 1, y: 0 });
  assert.equal(s.potions, 1);
  assert.equal(r.score, 0);
  reset();
});
