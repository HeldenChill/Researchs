import { expect, test } from 'vitest';
import { landGrid } from '../src/render/land.ts';
import { createWorld } from '../src/world/world.ts';

test('vertices sit on the land', () => {
  const world = createWorld(3);
  const g = landGrid(world, 1000, 500, 25);
  for (let i = 0; i < g.surfaceCount; i += 7) {
    const [x, y, z] = [0, 1, 2].map((k) => g.positions[i * 3 + k]!) as [number, number, number];
    expect(Math.abs(y - world.height(1000 + x, z))).toBeLessThan(0.02);
  }
});

test('neighbouring columns share their edge, also far away', () => {
  const world = createWorld(3);
  for (const x0 of [1000, -3000000]) {
    const a = landGrid(world, x0, 500, 25);
    const b = landGrid(world, x0 + 500, 500, 25);
    const rows = a.rows;
    const lastColumn = a.surfaceCount - rows;
    for (let r = 0; r < rows; r++) {
      for (const k of [1, 2]) {
        expect(a.positions[(lastColumn + r) * 3 + k]).toBeCloseTo(b.positions[r * 3 + k]!, 4);
      }
      for (const k of [0, 1, 2]) {
        expect(a.normals[(lastColumn + r) * 3 + k]).toBeCloseTo(b.normals[r * 3 + k]!, 4);
      }
    }
  }
});

test('land faces up', () => {
  const g = landGrid(createWorld(1), 0, 500, 25);
  const p = (i: number) => [0, 1, 2].map((k) => g.positions[g.indices[i]! * 3 + k]!);
  const [a, b, c] = [p(0), p(1), p(2)];
  const up = (b[2]! - a[2]!) * (c[0]! - a[0]!) - (b[0]! - a[0]!) * (c[2]! - a[2]!);
  expect(up).toBeGreaterThan(0);
});
