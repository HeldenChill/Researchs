import { expect, test } from 'vitest';
import { hash } from '../src/world/random.ts';
import { giantAt } from '../src/world/giants.ts';

test('hash is pinned', () => {
  expect(hash(1, 2, 3, 4)).toBeCloseTo(0.3568090305, 9);
});

test('start cell always has a giant', () => {
  for (let s = 1; s <= 200; s++) expect(giantAt(s, 0)).not.toBeNull();
});

test('about 70 percent of other cells have one', () => {
  let n = 0;
  for (let s = 1; s <= 200; s++) for (let i = 1; i <= 50; i++) if (giantAt(s, i)) n++;
  expect(n / 10000).toBeGreaterThan(0.68);
  expect(n / 10000).toBeLessThan(0.72);
});

test('giant and its headlands stay inside the cell', () => {
  for (let s = 1; s <= 100; s++) {
    for (let i = -10; i <= 10; i++) {
      const g = giantAt(s, i);
      if (!g) continue;
      expect(g.x0 - 600).toBeGreaterThanOrEqual(i * 3000);
      expect(g.x1 + 600).toBeLessThanOrEqual((i + 1) * 3000);
      expect(g.x1 - g.x0).toBeGreaterThanOrEqual(900);
      expect(g.x1 - g.x0).toBeLessThanOrEqual(1600);
      expect(g.deckY).toBeGreaterThanOrEqual(90);
      expect(g.deckY).toBeLessThanOrEqual(140);
    }
  }
});
