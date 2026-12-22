import { expect, test } from 'vitest';
import { spawn, stepWalker, surfaceAt, type Move, type Walker } from '../src/player/walker.ts';
import type { Bridge, Span } from '../src/world/bridge.ts';
import { mix } from '../src/world/random.ts';
import { createWorld, type World } from '../src/world/world.ts';

const TO_SEA = Math.PI; // yaw facing +z
const TO_RIDGE = 0; // yaw facing -z
const ALONG = -Math.PI / 2; // yaw facing +x
const move = (yaw: number, speed: number, forward = 1, right = 0): Move => ({ forward, right, yaw, speed });

function put(world: World, x: number, z: number, y = surfaceAt(world, x, z, 1e9)): Walker {
  return { x, y, z, vy: 0, grounded: true, safe: { x, y, z } };
}

function run(world: World, w: Walker, m: Move, seconds: number, each?: (w: Walker) => void): Walker {
  for (let i = 0; i < seconds * 60; i++) {
    w = stepWalker(world, w, m, 1 / 60);
    each?.(w);
  }
  return w;
}

function find(accept: (b: Bridge) => boolean): { world: World; b: Bridge } {
  for (let s = 1; s < 200; s++) {
    const world = createWorld(s);
    const b = world.bridge(0)!;
    if (accept(b)) return { world, b };
  }
  throw new Error('no such bridge');
}
const crossable = (b: Bridge) => b.spans.every((s) => s.present);
const middle = (s: Span) => (s.xa + s.xb) / 2;

test('spawn sees most of the bridge', () => {
  for (let s = 1; s <= 40; s++) {
    const world = createWorld(s);
    const g = world.giant(0)!;
    const p = spawn(world);
    let clear = 0;
    for (let k = 0; k <= 20; k++) {
      const x = mix(g.x0, g.x1, k / 20);
      let open = true;
      for (let q = 0.01; q < 0.99 && open; q += 0.01) {
        open = world.height(mix(p.x, x, q), mix(p.z, g.z, q)) < mix(p.y + 1.7, g.deckY + 1, q);
      }
      if (open) clear++;
    }
    expect(clear / 21).toBeGreaterThanOrEqual(0.8);
  }
});

test('walking speed is real and diagonals are not faster', () => {
  const { world, b } = find(crossable);
  const start = put(world, middle(b.spans[5]!), b.giant.z);
  for (const m of [move(ALONG, 3), move(ALONG, 3, 1, 1)]) {
    const end = run(world, start, m, 1);
    expect(Math.hypot(end.x - start.x, end.z - start.z)).toBeCloseTo(3, 1);
  }
});

test('can cross a whole bridge', () => {
  const { world, b } = find(crossable);
  const g = b.giant;
  let offDeck = 0;
  const end = run(world, put(world, g.x0 - 10, g.z), move(ALONG, 40), 60, (w) => {
    if (w.x > g.x0 && w.x < g.x1) offDeck = Math.max(offDeck, Math.abs(w.y - g.deckY));
  });
  expect(end.x).toBeGreaterThan(g.x1 + 10);
  expect(offDeck).toBeLessThan(0.5);
});

test('land under the deck is still land', () => {
  const { world, b } = find(crossable);
  const x = middle(b.spans[5]!);
  expect(surfaceAt(world, x, b.giant.z, 0)).toBe(world.height(x, b.giant.z));
  expect(surfaceAt(world, x, b.giant.z, b.giant.deckY)).toBe(b.giant.deckY);
});

test('walking off a broken span returns to safe ground', () => {
  const { world, b } = find((c) => !crossable(c));
  const edge = b.spans.find((s) => !s.present)!.xa;
  let w = put(world, edge - 10, b.giant.z);
  let fell = false;
  for (let i = 0; i < 15 * 60; i++) {
    const before = w.y;
    w = stepWalker(world, w, fell ? move(ALONG, 0) : move(ALONG, 3), 1 / 60);
    if (w.y < b.giant.deckY - 20) fell = true;
    if (fell && w.y > before + 1) break;
  }
  expect(fell).toBe(true);
  expect(w.grounded).toBe(true);
  expect(w.y).toBeCloseTo(b.giant.deckY, 3);
  expect(edge - w.x).toBeGreaterThanOrEqual(2.5);
});

test('ridge stops the player', () => {
  for (let s = 1; s <= 5; s++) {
    const world = createWorld(s);
    const p = spawn(world);
    const limit = world.shore(p.x) - world.ridgeWidth(p.x) - 250;
    const end = run(world, p, move(TO_RIDGE, 7), 300);
    expect(end.z).toBeGreaterThan(world.shore(end.x) - world.ridgeWidth(end.x) - 250);
    expect(end.z).toBeGreaterThan(limit);
  }
});

test('one long frame cannot throw the player', () => {
  const world = createWorld(3);
  const p = spawn(world);
  const w = stepWalker(world, p, move(TO_SEA, 7), 30);
  expect(Math.hypot(w.x - p.x, w.z - p.z)).toBeLessThanOrEqual(7 * 0.05 + 1e-9);
  expect(w.y).toBeGreaterThanOrEqual(surfaceAt(world, w.x, w.z, w.y) - 1e-9);
});

test('a standing parapet blocks and a missing one does not', () => {
  for (const standing of [true, false]) {
    const wanted = (s: Span) => s.present && s.parapetSea === standing;
    const { world, b } = find((c) => c.spans.slice(4, -4).some(wanted));
    const span = b.spans.slice(4, -4).find(wanted)!;
    const end = run(world, put(world, middle(span), b.giant.z), move(TO_SEA, 3), 5);
    if (standing) {
      expect(end.y).toBeCloseTo(b.giant.deckY, 6);
      expect(end.z - b.giant.z).toBeLessThan(11.2);
    } else {
      expect(end.y).toBeLessThan(b.giant.deckY - 1);
    }
  }
});

test('walks far from the origin', () => {
  const world = createWorld(1);
  const x = -3_000_000 + 1500;
  const start = put(world, x, world.shore(x) - 200);
  const end = run(world, start, move(ALONG, 3), 10);
  expect(end.x - start.x).toBeGreaterThan(25);
  expect(end.y).toBeCloseTo(world.height(end.x, end.z), 6);
});

test('can start at any giant', () => {
  const world = createWorld(1);
  let cell = 1;
  while (!world.giant(cell)) cell++;
  const g = world.giant(cell)!;
  const p = spawn(world, cell);
  expect(p.x).toBeGreaterThan(g.x0);
  expect(p.x).toBeLessThan(g.x1);
  expect(p.y).toBe(world.height(p.x, p.z));
});
