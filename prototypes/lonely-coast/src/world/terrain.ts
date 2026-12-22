import { CONFIG } from '../config.ts';
import { giantAt, type Giant } from './giants.ts';
import { mix, noise2, smooth } from './random.ts';

/** The coast: sea toward +z, meadow, then a ridge toward -z. Sea level is 0. */
export interface Terrain {
  giant(cell: number): Giant | null;
  shore(x: number): number;
  ridgeWidth(x: number): number;
  height(x: number, z: number): number;
  slopeDeg(x: number, z: number): number;
}

export function createTerrain(seed: number): Terrain {
  // ponytail: never evicted; one small object per 3 km walked
  const cache = new Map<number, Giant | null>();
  const giant = (cell: number): Giant | null => {
    let g = cache.get(cell);
    if (g === undefined) {
      g = giantAt(seed, cell);
      cache.set(cell, g);
    }
    return g;
  };
  const at = (x: number) => giant(Math.floor(x / CONFIG.cell));
  const { headland, meadow } = CONFIG;

  const shore = (x: number): number => {
    const open = 60 * noise2(seed, 2, x / 900, 0);
    const g = at(x);
    if (!g) return open;
    const near = smooth(g.x0 - 600, g.x0 - 300, x) * (1 - smooth(g.x1 + 300, g.x1 + 600, x));
    const bay = smooth(g.x0 + 20, g.x0 + 250, x) * (1 - smooth(g.x1 - 250, g.x1 - 20, x));
    return mix(open, g.z + headland.overhang, near) - g.bayDepth * bay;
  };

  const ridgeWidth = (x: number): number => meadow.ridgeMid + meadow.ridgeVary * noise2(seed, 3, x / 1100, 0);

  const height = (x: number, z: number): number => {
    const inland = shore(x) - z;
    if (inland <= 0) return -CONFIG.seaDepth * smooth(0, 150, -inland);
    const width = ridgeWidth(x);
    const bumps = 10 * noise2(seed, 4, x / 500, z / 500) + 2 * noise2(seed, 5, x / 90, z / 90);
    const rolling = 4 + 22 * smooth(0, width, inland) + bumps * smooth(20, 150, inland);
    // Soft floor at 2.5 m: hollows stay rounded and dry instead of turning into flat plates.
    let h = 2.5 + 2 * Math.log(1 + Math.exp((rolling - 2.5) / 2));
    const g = at(x);
    if (g) {
      const r = Math.min(Math.hypot(x - g.x0, z - g.z), Math.hypot(x - g.x1, z - g.z));
      h = mix(h, g.deckY, 1 - smooth(headland.plateau, headland.radius, r));
    }
    if (inland > width) {
      const crest = 1 + 0.32 * noise2(seed, 6, x / 420, 0) + 0.06 * noise2(seed, 7, x / 70, 0);
      h += meadow.ridgeRise * crest * smooth(0, meadow.ridgeRun, inland - width);
    }
    return h * smooth(0, 30, inland);
  };

  const slopeDeg = (x: number, z: number): number =>
    (Math.atan(
      Math.hypot(height(x + 0.5, z) - height(x - 0.5, z), height(x, z + 0.5) - height(x, z - 0.5)),
    ) * 180) / Math.PI;

  return { giant, shore, ridgeWidth, height, slopeDeg };
}
