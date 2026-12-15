import test from 'node:test';
import assert from 'node:assert/strict';
import { playWeek } from '../../src/week.js';
import { pieceAt } from '../../src/state.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('reach coveredBy and row key range (P3-b, CL-15): a Plot within a Fountain\'s range 2 becomes a Hut', () => {
  // Source: Plot "if it's within range of or adjacent to an Irrigator ... +80 and it turns into a Hut";
  // Fountain "Its range as an Irrigator is 2". Expected-value reasoning: range 2 holds (dx,dy) with dx*dx+dy*dy < 6.
  // Plot placed 2 tiles from the Fountain (4 < 6): covered, +80 at week end, now a Hut. On a second board 3 tiles
  // away (9, not < 6) and not adjacent: no change, 0.
  withRows();
  const a = fromAscii(['F...'], { F: 'Fountain' });
  assert.equal(playWeek(a, { kind: 'Plot', x: 2, y: 0 }).score, 80);
  assert.equal(pieceAt(a, 2, 0).kind, 'Hut');
  const b = fromAscii(['F...'], { F: 'Fountain' });
  assert.equal(playWeek(b, { kind: 'Plot', x: 3, y: 0 }).score, 0);
  assert.equal(pieceAt(b, 3, 0).kind, 'Plot');
  reset();
});
