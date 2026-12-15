import test from 'node:test';
import assert from 'node:assert/strict';
import { targetsOf } from '../../src/words.js';
import { pieceAt } from '../../src/state.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('direction random (P4-b, CL-16): Ballista faces one random direction each time', () => {
  // Source: Ballista "turns to a random direction and triggers the 1 tile it faces".
  // Expected-value reasoning: Ballista at the centre of an empty 3x3 board. Each call gives exactly 1 tile, one of the
  // 4 orthogonal neighbours; over 200 calls with the seeded rng all 4 appear (chance one is missing: 4 x 0.75^200, about 0).
  withRows();
  const s = fromAscii(['...', '.B.', '...'], { B: 'Ballista' });
  const sel = { reach: 'direction', direction: 'random', filter: { tileEmpty: true } };
  const seen = new Set();
  for (let i = 0; i < 200; i++) {
    const t = targetsOf(s, pieceAt(s, 1, 1), sel);
    assert.equal(t.length, 1);
    seen.add(`${t[0].x},${t[0].y}`);
  }
  assert.deepEqual([...seen].sort(), ['0,1', '1,0', '1,2', '2,1']);
  reset();
});
