import test from 'node:test';
import assert from 'node:assert/strict';
import { playWeek } from '../../src/week.js';
import { fromAscii } from '../helpers.js';
import { withRows, reset } from './_setup.js';

test('add perEach (P2-n, CL-14): Clipper gains 1 gold for every 3 Trader, Manufacturer or Luxury, rounded down', () => {
  // Source: Clipper "1 gold for every 3 Trader, Manufacturer or Luxury in range 4 (remainder rounded down)".
  // Expected-value reasoning: every 5 fires in the 6th playWeek. In range: 6 Windmills (Manufacturer). The
  // Clipper itself would make 7, but range leaves out its own tile (seen: 6 gold before perEach); floor(6 / 3) = 2 gold.
  withRows();
  const s = fromAscii(['WWWCWWW'], { W: 'Windmill', C: { kind: 'Clipper', terrain: 'ocean' } });
  for (let i = 0; i < 6; i++) playWeek(s, null);
  assert.equal(s.gold, 2);
  reset();
});
