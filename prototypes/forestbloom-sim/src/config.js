// Start values (plan Global Constraints). The sweep overrides them.
export const CONFIG = {
  // FBG-13: no fire cap, no seedling cap (Infinity), 80 seasons on 12 x 12, targets off until set from the curve.
  fireCap: Infinity, seedlingCap: Infinity, keepPicks: 1, mutationChance: 0.1, shapeMutation: false, handSize: 3, boardSize: 12,
  seasonsPerYear: 4, years: 20, targets: [], soilBonus: 0.25, oldAgeMargin: 2,
  // Breeding experiment (08): hand | graft | sprout | grove | bank. drawMode fresh = 3 new presets each season (option 3).
  // Reaction triggers (2026-12-17 T1 to T9): queue = old engine, waves = snapshot waves.
  chainMode: 'queue', waveCap: 200, presetSet: 'classic',
  // Breeding, by set unless given here (src/groups.js): breedRule is 'merge' in the group set (src/merge.js), 'coins' in the others, 'age' is a failed test.
  //   breedCost, share of its whole life a birth costs each parent: 0.1 with merge, else 0 (src/season.js).
  //   recipes: abilities that may join a body that clears the dead, 'wake' is recipe 1, 'birth' recipe 2 (src/merge.js). ['birth'] with merge (owner, 2026-12-25), [] for none.
  // For tests only: breedShape 'square' and breedRest 3 (src/groups.js), recipe 'timed birth' (src/merge.js): breeding before 2026-12-26.
  // hubWakes: a woken hub breeds one ready pair of its region at once, with 'only' its region does not breed at the year's end (src/boardbreed.js). mergeMax, other upper limits for merged numbers. bestSeeds: bots plant the strongest seed (src/bots.js).
  breedMode: 'hand', drawMode: 'fresh', graftBonus: 0.5, sproutMature: 2, groveLevels: 3, hazelTimes: 0.2,
  // Multi-placement economy (design 2026-12-17): single = runSeason, multi = src/economy.js. Yield per converted seed.
  seasonMode: 'single', energyYield: 1,
  // Snag rot: seasons a snag lasts before it clears by itself. Infinity = off.
  snagRot: Infinity,
  // What a kill by a tree leaves (src/season.js), by set unless given here:
  //   killPoison: poison when the victim was young. Old sets yes, group set no (W3, W4). killSoil: soil per year it lived. Old sets 0, group set 1 (W14).
  // Lifespan scale (owner pick C, 2026-12-17): a tree lives genome lifespan x lifeScale seasons.
  lifeScale: 1,
  // Soil Language v1 (design 2026-12-19): scalar = one uncapped number per cell, v1 = src/soil.js. v1 needs waves and scoring d.
  // Every number here is an experimental starting value, not an owner decision.
  soilModel: 'scalar', soilK: 0.25, soilDelta: 0.25, soilLegacy: 4, soilEarlyYield: 0.5,
  soilChargeCaptured: true, // v1 spends only Mc available when the tree fired
  soilMap: { type: 'regions', m0: [0.5, 1.5], p: [0, 8], scale: 4 },
};
