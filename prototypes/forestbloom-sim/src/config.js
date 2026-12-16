// Start values (plan Global Constraints). The sweep overrides them.
export const CONFIG = {
  // FBG-13: no fire cap, no seedling cap (Infinity), 80 seasons on 12 x 12, targets off until set from the curve.
  fireCap: Infinity, seedlingCap: Infinity, keepPicks: 1, mutationChance: 0.1, handSize: 3, boardSize: 12,
  seasonsPerYear: 4, years: 20, targets: [], soilBonus: 0.25, oldAgeMargin: 2,
};
