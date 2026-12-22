import { CONFIG } from '../config.ts';
import { hash, mix, noise2 } from './random.ts';
import type { World } from './world.ts';

export type Kind = 'grass' | 'flower' | 'tree' | 'rock';

/** scale is the height in metres; tint is 0..1. */
export interface Item {
  x: number;
  y: number;
  z: number;
  scale: number;
  turn: number;
  tint: number;
}

interface Rule {
  tile: number;
  tries: number;
  range: number;
  low: number;
  high: number;
  maxSlope: number;
  /** Grows only where a slow noise field is above this value. */
  patch: number;
  patchSize: number;
  salt: number;
}

export const KINDS: Record<Kind, Rule> = {
  grass: { tile: 20, tries: 800, range: 80, low: 0.3, high: 0.6, maxSlope: 30, patch: -1, patchSize: 1, salt: 101 },
  flower: { tile: 20, tries: 240, range: 80, low: 0.2, high: 0.4, maxSlope: 30, patch: 0.2, patchSize: 35, salt: 202 },
  tree: { tile: 200, tries: 12, range: 1500, low: 8, high: 16, maxSlope: 30, patch: 0, patchSize: 260, salt: 303 },
  rock: { tile: 100, tries: 6, range: 600, low: 0.4, high: 2.5, maxSlope: 40, patch: -1, patchSize: 1, salt: 404 },
};

export function scatterTile(world: World, kind: Kind, tx: number, tz: number): Item[] {
  const rule = KINDS[kind];
  const items: Item[] = [];
  for (let k = 0; k < rule.tries; k++) {
    const r = (channel: number) => hash(world.seed + rule.salt, tx, tz, k * 8 + channel);
    const x = (tx + r(0)) * rule.tile;
    const z = (tz + r(1)) * rule.tile;
    if (rule.patch > -1 && noise2(world.seed + rule.salt, 40, x / rule.patchSize, z / rule.patchSize) <= rule.patch) continue;
    const y = world.height(x, z);
    if (y <= 2.5) continue;
    const g = world.giant(Math.floor(x / CONFIG.cell));
    if (g) {
      const clear = kind === 'tree' ? 30 : CONFIG.bridge.width / 2 + 1;
      if (x > g.x0 - 1 && x < g.x1 + 1 && Math.abs(z - g.z) < clear) continue;
      if (kind === 'tree' && Math.min(Math.hypot(x - g.x0, z - g.z), Math.hypot(x - g.x1, z - g.z)) < 60) continue;
    }
    if (world.slopeDeg(x, z) >= rule.maxSlope) continue;
    // Squared, so small rocks and short plants are the common ones.
    items.push({ x, y, z, scale: mix(rule.low, rule.high, r(2) ** 2), turn: r(3) * Math.PI * 2, tint: r(4) });
  }
  return items;
}
