import { ruinBridge, wholeBridge, type Bridge } from './bridge.ts';
import { createTerrain, type Terrain } from './terrain.ts';

export interface World extends Terrain {
  seed: number;
  bridge(cell: number): Bridge | null;
}

export function createWorld(seed: number): World {
  const terrain = createTerrain(seed);
  const cache = new Map<number, Bridge | null>();
  return {
    ...terrain,
    seed,
    bridge(cell) {
      let b = cache.get(cell);
      if (b === undefined) {
        const g = terrain.giant(cell);
        b = g ? ruinBridge(seed, wholeBridge(g, terrain)) : null;
        cache.set(cell, b);
      }
      return b;
    },
  };
}
