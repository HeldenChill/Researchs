import test from 'node:test';
import assert from 'node:assert/strict';
import { playWeek } from '../../src/week.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

const listener = { name: 'Source Listener', guild: null, tier: 'standard', tags: [], note: 'test only',
  rules: [{ when: { kind: 'signal', event: 'changed', reach: 'adjacent', cause: 'source' }, do: [{ word: 'add', value: 1, to: 'gold' }] }] };
const maker = (name, direction) => ({ name, guild: null, tier: 'standard', tags: [], note: 'test only: creates a Forest beside it.',
  rules: [{ when: { kind: 'placed' }, select: { reach: 'direction', direction, filter: { tileEmpty: true } }, do: [{ word: 'change', op: 'create', kind: 'Forest' }] }] });

test('bySource (P3-d, CL-15): the signal is heard when the building causing the change is adjacent', () => {
  // Source: Fountain "Each time an adjacent building causes a change". Expected-value reasoning:
  // board 1: listener x=0, Left Maker placed at x=2 creates a Forest at x=1. The change is adjacent, its cause is not: 0 gold.
  // board 2: listener x=1, Right Maker placed at x=2 creates a Forest at x=3. The cause is adjacent: 1 gold. The Maker's
  // own placement has no causing building (a move), so it adds nothing.
  withRows([listener, maker('Left Maker', 'left'), maker('Right Maker', 'right')]);
  const a = fromAscii(['L...'], { L: 'Source Listener' });
  playWeek(a, { kind: 'Left Maker', x: 2, y: 0 });
  assert.equal(a.gold, 0);
  const b = fromAscii(['.L..'], { L: 'Source Listener' });
  playWeek(b, { kind: 'Right Maker', x: 2, y: 0 });
  assert.equal(b.gold, 1);
  reset();
});
