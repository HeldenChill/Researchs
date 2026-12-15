import test from 'node:test';
import assert from 'node:assert/strict';
import { tilesInRange, adjacent8, orth4, inRange } from '../src/geometry.js';

test('range tile counts are 4,20,36,60,96,136,176,220 for r=1..8', () => {
  const want = [4, 20, 36, 60, 96, 136, 176, 220];
  const got = [1, 2, 3, 4, 5, 6, 7, 8].map((r) => tilesInRange(20, 20, r, 41, 41).length);
  assert.deepEqual(got, want);
});

test('inRange excludes the centre', () => assert.equal(inRange(0, 0, 3), false));

test('corner cell adjacent8 has 3 cells', () => assert.equal(adjacent8(0, 0, 5, 5).length, 3));

test('orth4 of centre has 4', () => assert.equal(orth4(2, 2, 5, 5).length, 4));
