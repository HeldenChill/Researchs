import { describe, expect, test } from 'vitest';
import { mix, smooth } from '../src/world/random.ts';
import { createTerrain, type Terrain } from '../src/world/terrain.ts';
import type { Giant } from '../src/world/giants.ts';

const SEEDS = Array.from({ length: 20 }, (_, i) => i + 1);
const CELLS = Array.from({ length: 13 }, (_, i) => i - 6);

function eachGiant(run: (t: Terrain, g: Giant) => void) {
  for (const s of SEEDS) {
    const t = createTerrain(s);
    for (const c of CELLS) {
      const g = t.giant(c);
      if (g) run(t, g);
    }
  }
}

function steepestRoute(t: Terrain, cell: number): number {
  let worst = 0;
  for (let x = cell * 3000; x < (cell + 1) * 3000; x += 5) worst = Math.max(worst, t.slopeDeg(x, t.shore(x) - 120));
  return worst;
}

describe('sense checks', () => {
  test('bridge ends meet land', () => {
    eachGiant((t, g) => {
      expect(Math.abs(t.height(g.x0, g.z) - g.deckY)).toBeLessThan(1e-6);
      expect(Math.abs(t.height(g.x1, g.z) - g.deckY)).toBeLessThan(1e-6);
    });
  });

  test('shore route is walkable in every cell', () => {
    for (const s of SEEDS) {
      const t = createTerrain(s);
      for (const c of CELLS) expect(steepestRoute(t, c)).toBeLessThan(40);
    }
  });

  test('both headlands can be climbed to the deck', () => {
    eachGiant((t, g) => {
      let worst = 0;
      for (const [end, dir] of [[g.x0, -1], [g.x1, 1]] as const) {
        for (let k = 0; k <= 1; k += 0.005) {
          const x = end + dir * 580 * k;
          worst = Math.max(worst, t.slopeDeg(x, mix(g.z, t.shore(x) - 120, smooth(0, 0.3, k))));
        }
      }
      expect(worst).toBeLessThan(40);
    });
  });

  test('ridge is too steep everywhere', () => {
    for (const s of SEEDS) {
      const t = createTerrain(s);
      for (let x = -18000; x < 21000; x += 100) {
        let steepest = 0;
        for (let d = 0; d <= 250; d += 5) steepest = Math.max(steepest, t.slopeDeg(x, t.shore(x) - t.ridgeWidth(x) - d));
        expect(steepest).toBeGreaterThan(40);
      }
    }
  });

  test('bridge crosses water for most of its length', () => {
    eachGiant((t, g) => {
      let wet = 0;
      let n = 0;
      for (let x = g.x0; x < g.x1; x += 5) {
        n++;
        if (t.height(x, g.z) < 0) wet++;
      }
      expect(wet / n).toBeGreaterThan(0.75);
    });
  });
});

test('no seam at cell borders', () => {
  for (const s of SEEDS) {
    const t = createTerrain(s);
    for (const c of CELLS) {
      for (let z = -1500; z <= 500; z += 10) {
        expect(Math.abs(t.height(c * 3000 - 1e-6, z) - t.height(c * 3000 + 1e-6, z))).toBeLessThan(1e-4);
      }
    }
  }
});

test('visit order is irrelevant', () => {
  const points = Array.from({ length: 500 }, (_, i) => [i * 71 - 17000, -(i % 90) * 10] as const);
  const a = createTerrain(7);
  const forward = points.map(([x, z]) => a.height(x, z));
  const b = createTerrain(7);
  const backward = [...points].reverse().map(([x, z]) => b.height(x, z)).reverse();
  expect(backward).toEqual(forward);
});

test('far positions stay finite and walkable', () => {
  const t = createTerrain(1);
  for (const c of [-1000, 1000]) {
    expect(Number.isFinite(t.height(c * 3000 + 1234, -200))).toBe(true);
    expect(steepestRoute(t, c)).toBeLessThan(40);
  }
});
