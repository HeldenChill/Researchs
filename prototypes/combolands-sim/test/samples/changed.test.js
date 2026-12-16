import test from 'node:test';
import assert from 'node:assert/strict';
import { playWeek } from '../../src/week.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

const listener = { name: 'Change Listener', guild: null, tier: 'standard', tags: [], note: 'test only: 1 gold per change in range 3.',
  rules: [{ when: { kind: 'signal', event: 'changed', range: 3, filter: { op: ['create', 'remove', 'transform'] } }, do: [{ word: 'add', value: 1, to: 'gold' }] }] };

test('changed signal (P3-k, CL-15): heard for a create, a remove and a transform', () => {
  // Source: Brewery "Each time a building changes in range 2". Expected-value reasoning: week 1, a Stockpile is
  // created at (1,0): 1 gold. Weeks 2 to 4: the Wheat Field at (2,0) grows in the 4th playWeek (transform): 1 more.
  // Removal goes through the same match (op create, remove, transform; CL-23: grow is filtered out, as Brewery); removed-self is kept separate (P1-e).
  withRows([listener]);
  const s = fromAscii(['L.W..'], { L: 'Change Listener', W: 'Wheat Field' });
  playWeek(s, { kind: 'Stockpile', x: 1, y: 0 });
  assert.equal(s.gold, 1);
  for (let i = 0; i < 3; i++) playWeek(s, null);
  assert.equal(s.gold, 2);
  reset();
});
