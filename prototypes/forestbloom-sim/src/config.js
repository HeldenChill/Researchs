// Start values (plan Global Constraints). The sweep overrides them.
export const CONFIG = {
  // FBG-13: no fire cap, no seedling cap (Infinity), 80 seasons on 12 x 12, targets off until set from the curve.
  fireCap: Infinity, seedlingCap: Infinity, keepPicks: 1, mutationChance: 0.1, shapeMutation: false, handSize: 3, boardSize: 12,
  seasonsPerYear: 4, years: 20, targets: [], soilBonus: 0.25, oldAgeMargin: 2,
  // Breeding experiment (08): hand | graft | sprout | grove | bank. drawMode fresh = 3 new presets each season (option 3).
  // Reaction triggers (2026-12-17 T1 to T9): queue = old engine, waves = snapshot waves.
  chainMode: 'queue', waveCap: 200, presetSet: 'classic',
  breedMode: 'hand', drawMode: 'fresh', graftBonus: 0.5, sproutMature: 2, groveLevels: 3, hazelTimes: 0.2,
  // Multi-placement economy (design 2026-12-17): single = runSeason, multi = src/economy.js. Yield per converted seed.
  seasonMode: 'single', energyYield: 1,
  // Snag rot: seasons a snag lasts before it clears by itself. Infinity = off.
  snagRot: Infinity,
  // Lifespan scale (owner pick C, 2026-12-17): a tree lives genome lifespan x lifeScale seasons.
  lifeScale: 1,
};
