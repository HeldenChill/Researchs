import test from 'node:test';
import assert from 'node:assert/strict';
import { playWeek } from '../../src/week.js';
import { castVote } from '../../src/state.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

const maker = { name: 'Test Maker', guild: null, tier: 'standard', tags: [], note: 'test only: creates a Woodcutter to its right.',
  rules: [{ when: { kind: 'placed' }, select: { reach: 'direction', direction: 'right', filter: { tileEmpty: true } }, do: [{ word: 'change', op: 'create', kind: 'Woodcutter' }] }] };

test('byMove (P5-g, CL-17): Warrior vote 4 gives 1 Remove only when you build Woodworking, not when an effect creates it', () => {
  // Source: Warrior "Each time you build Woodworking, get 1 Remove". Expected-value reasoning: 4 Warrior votes.
  // Week 1: you build a Woodcutter: removes 0 to 1. Week 2: you build Test Maker, whose effect creates a Woodcutter:
  // removes stays 1.
  withRows([maker]);
  const s = fromAscii(['.....']);
  for (let i = 0; i < 4; i++) castVote(s, 'Warrior');
  playWeek(s, { kind: 'Woodcutter', x: 0, y: 0 });
  assert.equal(s.removes, 1);
  playWeek(s, { kind: 'Test Maker', x: 2, y: 0 });
  assert.equal(s.removes, 1);
  reset();
});
