import { expect, test } from 'vitest';
import { bridgeGeometry } from '../src/render/bridges.ts';
import type { Bridge } from '../src/world/bridge.ts';
import { createWorld } from '../src/world/world.ts';

const samples: Bridge[] = [];
for (let s = 1; s <= 15; s++) samples.push(createWorld(s).bridge(0)!);
const built = new Map(samples.map((b) => [b, bridgeGeometry(b)]));

test('some samples are broken', () => {
  expect(samples.some((b) => b.spans.some((s) => !s.present))).toBe(true);
});

test('nothing is drawn where a span is missing', () => {
  for (const b of samples) {
    let drawnInGap = 0;
    const p = built.get(b)!.getAttribute('position').array;
    for (let t = 0; t < p.length; t += 9) {
      const x = (p[t]! + p[t + 3]! + p[t + 6]!) / 3 + b.giant.x0;
      const y = (p[t + 1]! + p[t + 4]! + p[t + 7]!) / 3;
      if (y < b.giant.deckY - 5.9) continue;
      const span = b.spans.find((s) => x > s.xa && x < s.xb);
      if (span && !span.present) drawnInGap++;
    }
    expect(drawnInGap).toBe(0);
  }
});

test('mesh stays within the bridge and has no NaN', () => {
  for (const b of samples) {
    const g = built.get(b)!;
    expect(g.getAttribute('position').array.every(Number.isFinite)).toBe(true);
    expect(g.getAttribute('normal').array.every(Number.isFinite)).toBe(true);
    g.computeBoundingBox();
    const box = g.boundingBox!;
    expect(box.min.x).toBeGreaterThanOrEqual(-0.001);
    expect(box.max.x).toBeLessThanOrEqual(b.giant.x1 - b.giant.x0 + 0.001);
    expect(box.max.z - box.min.z).toBeLessThanOrEqual(28.001);
    expect(box.max.y).toBeCloseTo(b.giant.deckY + 1.4, 3);
  }
});

test('deck surface faces up at walking height', () => {
  const b = samples[0]!;
  const g = built.get(b)!;
  const p = g.getAttribute('position').array;
  const n = g.getAttribute('normal').array;
  let up = 0;
  for (let i = 0; i < p.length; i += 3) if (Math.abs(p[i + 1]! - b.giant.deckY) < 1e-3 && n[i + 1]! > 0.99) up++;
  expect(up).toBeGreaterThan(100);
});
