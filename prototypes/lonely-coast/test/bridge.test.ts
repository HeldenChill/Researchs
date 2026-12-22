import { expect, test } from 'vitest';
import { ruinBridge, wholeBridge, type Bridge } from '../src/world/bridge.ts';
import { createTerrain, type Terrain } from '../src/world/terrain.ts';
import { createWorld } from '../src/world/world.ts';

const all: { seed: number; t: Terrain; whole: Bridge; ruin: Bridge }[] = [];
function bridges() {
  if (all.length) return all;
  for (let seed = 1; seed <= 50; seed++) {
    const t = createTerrain(seed);
    for (let c = -6; c <= 6; c++) {
      const g = t.giant(c);
      if (!g) continue;
      const whole = wholeBridge(g, t);
      all.push({ seed, t, whole, ruin: ruinBridge(seed, whole) });
    }
  }
  return all;
}

test('whole bridge has no holes', () => {
  for (const { whole: b } of bridges()) {
    expect(b.spans[0]!.xa).toBeCloseTo(b.giant.x0, 6);
    expect(b.spans.at(-1)!.xb).toBeCloseTo(b.giant.x1, 6);
    expect(b.piers.length).toBe(b.spans.length - 1);
    b.spans.forEach((s, i) => {
      expect(s.present).toBe(true);
      expect(s.xb - s.xa).toBeGreaterThan(70);
      expect(s.xb - s.xa).toBeLessThan(90);
      if (i) expect(s.xa).toBeCloseTo(b.spans[i - 1]!.xb, 6);
    });
    expect(b.piers.every((p) => p.standing)).toBe(true);
  }
});

test('every pier starts below ground', () => {
  for (const { t, ruin } of bridges()) {
    for (const p of ruin.piers) expect(p.baseY).toBeLessThanOrEqual(t.height(p.x, ruin.giant.z) - 5);
  }
});

test('standing piers reach the deck and broken ones do not', () => {
  for (const { ruin } of bridges()) {
    const under = ruin.giant.deckY - 6;
    for (const p of ruin.piers) {
      if (p.standing) expect(p.topY).toBeCloseTo(under, 6);
      else {
        expect(p.topY).toBeLessThan(under);
        expect(p.topY).toBeGreaterThan(p.baseY);
      }
    }
  }
});

test('no span floats', () => {
  for (const { ruin } of bridges()) {
    ruin.spans.forEach((s, i) => {
      if (!s.present) return;
      if (i > 0) expect(ruin.piers[i - 1]!.standing).toBe(true);
      if (i < ruin.spans.length - 1) expect(ruin.piers[i]!.standing).toBe(true);
    });
  }
});

test('first two and last two spans survive', () => {
  for (const { ruin } of bridges()) {
    for (const i of [0, 1, -2, -1]) expect(ruin.spans.at(i)!.present).toBe(true);
  }
});

test('some bridges can be crossed and some cannot', () => {
  const share = bridges().filter(({ ruin }) => ruin.spans.every((s) => s.present)).length / bridges().length;
  expect(share).toBeGreaterThan(0.5);
  expect(share).toBeLessThan(0.7);
});

test('ruin repeats exactly and leaves its input alone', () => {
  for (const { seed, whole, ruin } of bridges()) {
    const before = structuredClone(whole);
    expect(ruinBridge(seed, whole)).toEqual(ruin);
    expect(whole).toEqual(before);
  }
});

test('world hands out the ruined bridge', () => {
  const { seed, ruin } = bridges()[0]!;
  const w = createWorld(seed);
  expect(w.bridge(ruin.giant.cell)).toEqual(ruin);
  expect(w.bridge(ruin.giant.cell)).toBe(w.bridge(ruin.giant.cell));
});
