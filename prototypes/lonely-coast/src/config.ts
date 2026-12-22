/** Every tuning number. Metres, seconds, degrees. */
export const CONFIG = {
  cell: 3000,
  giantChance: 0.7,
  bridge: {
    minLength: 900, maxLength: 1600, minDeck: 90, maxDeck: 140, width: 24, thickness: 6,
    spanTarget: 80, pierLength: 14, pierSink: 5, parapetHeight: 1.4, parapetThick: 0.8,
    gapChance: 0.4, parapetMissing: 0.35, archMissing: 0.15,
  },
  bay: { minDepth: 300, maxDepth: 400 },
  headland: { plateau: 50, radius: 500, overhang: 40 },
  meadow: { ridgeMid: 550, ridgeVary: 150, ridgeRun: 250, ridgeRise: 300 },
  seaDepth: 25,
  player: { eye: 1.7, walk: 3, run: 7, fast: 40, maxSlopeDeg: 40, stepUp: 0.5, gravity: 20 },
  view: { distance: 5000 },
  light: {
    /** Direction to the sun: over the land, a little along the shore, so piers keep a shaded side. */
    toSun: [0.4, 0.62, -0.72],
    sun: 8, sky: 1.35, bounce: 0.7, exposure: 1.05, shadowRange: 1400,
  },
  /** Haze thickens with distance and thins with height. Metres. */
  air: { reach: 3400, wall: 3900, height: 500 },
};
