import test from 'node:test';
import assert from 'node:assert/strict';
import { playWeek } from '../../src/week.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('counter blueprints (P2-e, CL-14): Reservoir, when built, gains an Irrigation Blueprint', () => {
  // Source: Reservoir "When built, gain an Irrigation Blueprint". Count only (like potions): blueprints 0 to 1, score unchanged.
  withRows();
  const s = fromAscii(['...']);
  assert.equal(s.blueprints, 0);
  const r = playWeek(s, { kind: 'Reservoir', x: 1, y: 0 });
  assert.equal(s.blueprints, 1);
  assert.equal(r.score, 0);
  reset();
});
