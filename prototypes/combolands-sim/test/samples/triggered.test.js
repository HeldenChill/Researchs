import test from 'node:test';
import assert from 'node:assert/strict';
import { multOf, validateRow, rowOf } from '../../src/words.js';
import { playWeek } from '../../src/week.js';
import { pieceAt } from '../../src/state.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

const trigger = { name: 'Test Trigger', guild: null, tier: 'standard', tags: [], note: 'test only: when built, activates adjacent Field Hospitals.',
  rules: [{ when: { kind: 'placed' }, select: { reach: 'adjacent', filter: { kind: 'Field Hospital' }, pick: 'all' }, do: [{ word: 'activate' }] }] };

test('when triggered (P4-a, CL-16): Field Hospital boosts only when another building triggers it', () => {
  // Source: Field Hospital "When it triggers, +0.2 Mult to every Healing and Training in range 3".
  // Expected-value reasoning: Academy (Healing) at (0,0). Week 1: Field Hospital built at (2,0): building is not a
  // trigger, Academy Mult stays 1. Week 2: Test Trigger built at (3,0) activates it: Academy 1.2.
  // The run path already worked before P4-a (activation runs every non-passive rule); the word was missing from
  // the validator, so the row could not count as covered.
  withRows([trigger]);
  assert.deepEqual(validateRow(rowOf('Field Hospital')), []);
  const s = fromAscii(['A....'], { A: 'Academy' });
  playWeek(s, { kind: 'Field Hospital', x: 2, y: 0 });
  assert.equal(multOf(s, pieceAt(s, 0, 0)), 1);
  playWeek(s, { kind: 'Test Trigger', x: 3, y: 0 });
  assert.equal(Math.round(multOf(s, pieceAt(s, 0, 0)) * 10) / 10, 1.2);
  reset();
});
