import test from 'node:test';
import assert from 'node:assert/strict';
import { playWeek } from '../../src/week.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('add per distinctKind (P2-p, CL-14): Trading Post +10 per differently named building in range 5, itself included', () => {
  // Source: Trading Post "+10 for each differently named building in range 5 (including natural objects and itself)".
  // Expected-value reasoning: every 5 fires in the 6th playWeek. In range: 2 Forests (one name), 1 Windmill, and the
  // Trading Post itself: 3 names, 30 at Mult 1. Windmill scores nothing here (no Crop grows). Total 30.
  withRows();
  const s = fromAscii(['FFTW'], { F: 'Forest', T: 'Trading Post', W: 'Windmill' });
  let total = 0;
  for (let i = 0; i < 6; i++) total += playWeek(s, null).score;
  assert.equal(total, 30);
  reset();
});
