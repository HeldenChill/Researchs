import test from 'node:test';
import assert from 'node:assert/strict';
import { playWeek } from '../../src/week.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('scored signal (P1-f): Hideout, when an adjacent building scores positive, -100 and 1 gold', () => {
  // Expected-value reasoning: Stockpile placed at (1,0) next to Hideout at (0,0). Empty Sand or Ground in range 2:
  // (2,0),(3,0) = 2 tiles, +20 raw, positive. Hideout runs once: -100 and 1 gold. Week score 20 - 100 = -80.
  withRows();
  const s = fromAscii(['H...'], { H: 'Hideout' });
  const r = playWeek(s, { kind: 'Stockpile', x: 1, y: 0 });
  assert.equal(s.gold, 1);
  assert.equal(r.score, -80);
  reset();
});
