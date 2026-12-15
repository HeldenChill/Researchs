import test from 'node:test';
import assert from 'node:assert/strict';
import { playWeek } from '../../src/week.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

const remover = { name: 'SampleRemover', tags: [], tier: 'standard', rules: [{ when: { kind: 'every', n: 1 }, select: { reach: 'adjacent', filter: { kind: 'Treasure Chest' }, pick: 1 }, do: [{ word: 'change', op: 'remove' }] }] };

test('removed self (P1-e): Treasure Chest gives 5 gold when removed', () => {
  // Expected-value reasoning: source "5 gold when removed". The remover (every 1, wait 1) removes the chest in
  // week 2; the chest hears its own removal once, so gold goes 0 to 5 and no chest is left.
  withRows([remover]);
  const s = fromAscii(['RT'], { R: 'SampleRemover', T: { kind: 'Treasure Chest', terrain: 'sand' } });
  playWeek(s, null); playWeek(s, null);
  assert.equal(s.gold, 5);
  reset();
});
