import test from 'node:test';
import assert from 'node:assert/strict';
import { playWeek } from '../../src/week.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

const coin = (name, chance) => ({ name, guild: null, tier: 'standard', tags: [], note: 'test only',
  rules: [{ when: { kind: 'placed' }, do: [{ word: 'add', value: 1, to: 'gold', chance }] }] });

test('chance (P3-c, CL-15): a step runs with the given probability from the seeded rng', () => {
  // Source: Fountain "10% chance of 1 gold", Brewery "50% chance to trigger".
  // Expected-value reasoning: chance 0 never pays, chance 1 always pays (1 gold each). Over 400 placements of a
  // chance 0.5 coin on a 20x20 board, gold lands near 200; the band 150 to 250 is over 7 standard deviations (sd 10).
  withRows([coin('Never', 0), coin('Always', 1), coin('Half', 0.5)]);
  const a = fromAscii(['..']);
  playWeek(a, { kind: 'Never', x: 0, y: 0 });
  playWeek(a, { kind: 'Always', x: 1, y: 0 });
  assert.equal(a.gold, 1);
  const b = fromAscii(Array(20).fill('.'.repeat(20)), {}, { seed: 7 });
  for (let i = 0; i < 400; i++) playWeek(b, { kind: 'Half', x: i % 20, y: Math.floor(i / 20) });
  assert.ok(b.gold >= 150 && b.gold <= 250, `gold ${b.gold}`);
  reset();
});
