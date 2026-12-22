import { describe, expect, test } from 'vitest';
import { KINDS, scatterTile, type Item, type Kind } from '../src/world/scatter.ts';
import { createWorld } from '../src/world/world.ts';

const HEIGHTS = { grass: [0.3, 0.6], flower: [0.2, 0.4], tree: [8, 16], rock: [0.4, 2.5] } as const;
const names = Object.keys(KINDS) as Kind[];

/** Tiles around the start cell's bridge, where every rule matters. */
function sample(kind: Kind, seed: number): { item: Item; tx: number; tz: number }[] {
  const world = createWorld(seed);
  const g = world.giant(0)!;
  const { tile } = KINDS[kind];
  const out: { item: Item; tx: number; tz: number }[] = [];
  const step = Math.max(1, Math.round(100 / tile));
  for (let tx = Math.floor((g.x0 - 600) / tile); tx * tile < g.x1 + 600; tx += step) {
    for (let tz = Math.floor(-1000 / tile); tz * tile < 100; tz += step) {
      for (const item of scatterTile(world, kind, tx, tz)) out.push({ item, tx, tz });
    }
  }
  return out;
}

describe.each(names)('%s', (kind) => {
  const items = sample(kind, 2);

  test('stands inside its tile, on dry gentle land, at a real size', () => {
    const world = createWorld(2);
    const { tile } = KINDS[kind];
    expect(items.length).toBeGreaterThan(20);
    const [low, high] = HEIGHTS[kind];
    let bad = 0;
    for (const { item: i, tx, tz } of items) {
      const inside = i.x >= tx * tile && i.x < (tx + 1) * tile && i.z >= tz * tile && i.z < (tz + 1) * tile;
      const onLand = Math.abs(i.y - world.height(i.x, i.z)) < 1e-6 && i.y > 2.5;
      const gentle = world.slopeDeg(i.x, i.z) < (kind === 'rock' ? 40 : 30);
      if (!inside || !onLand || !gentle || i.scale < low || i.scale > high) bad++;
    }
    expect(bad).toBe(0);
  });

  test('repeats exactly', () => {
    expect(JSON.stringify(sample(kind, 2)) === JSON.stringify(items)).toBe(true);
  });

  test('nothing grows through the deck', () => {
    const g = createWorld(2).giant(0)!;
    const hit = items.filter(({ item: i }) => i.x > g.x0 && i.x < g.x1 && Math.abs(i.z - g.z) < 12 && i.y + i.scale > g.deckY - 6);
    expect(hit).toEqual([]);
  });
});

test('trees keep clear of bridges', () => {
  for (let seed = 1; seed <= 10; seed++) {
    const g = createWorld(seed).giant(0)!;
    for (const { item: i } of sample('tree', seed)) {
      const nearLine = i.x >= g.x0 && i.x <= g.x1 && Math.abs(i.z - g.z) < 30;
      const nearEnd = Math.min(Math.hypot(i.x - g.x0, i.z - g.z), Math.hypot(i.x - g.x1, i.z - g.z)) < 60;
      expect(nearLine || nearEnd).toBe(false);
    }
  }
});

test('low meadow is not bare', () => {
  const world = createWorld(1);
  for (let x = 4410; x < 5700; x += 100) {
    const z = world.shore(x) - 120;
    expect(scatterTile(world, 'grass', Math.floor(x / 20), Math.floor(z / 20)).length).toBeGreaterThan(400);
  }
});
