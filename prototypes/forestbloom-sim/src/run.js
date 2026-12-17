// A full game: draws, agent placements, keep picks, yearly targets.
import { CONFIG } from './config.js';
import { makeState } from './board.js';
import { runSeason } from './season.js';
import { greedyAgent } from './agent.js';

export function drawHand(state) {
  if (state.cfg.drawMode === 'fresh') { // option 3: 3 new presets every season; bred seedlings stay on top
    state.hand = state.hand.filter((g) => g.lineage);
    for (let i = 0; i < state.cfg.handSize; i++) state.hand.push(structuredClone(state.rng.pick(state.pool)));
    return;
  }
  while (state.hand.length < state.cfg.handSize) state.hand.push(structuredClone(state.rng.pick(state.pool)));
}

export function runGame(seed, cfg = CONFIG, agent = greedyAgent) {
  const s = makeState(seed, cfg);
  const vitalityByYear = [];
  let yearsPassed = 0;
  for (let year = 0; year < cfg.years; year++) {
    const bredPlaced = [];
    for (let q = 0; q < cfg.seasonsPerYear; q++) {
      drawHand(s);
      const choice = agent(s);
      if (choice) {
        const [genome] = s.hand.splice(choice.handIndex, 1);
        runSeason(s, { genome, x: choice.x, y: choice.y });
        if (genome.lineage) bredPlaced.push(genome);
      } else runSeason(s, null);
    }
    const kept = new Set();
    for (const g of bredPlaced) {
      if (kept.size >= cfg.keepPicks) break;
      if (!kept.has(g.name)) { kept.add(g.name); s.pool.push(structuredClone(g)); }
    }
    vitalityByYear.push(s.vitality);
    if (cfg.targets[year] !== undefined && s.vitality < cfg.targets[year]) break;
    yearsPassed = year + 1;
  }
  const counts = {};
  for (const t of s.trees) counts[t.genome.name] = (counts[t.genome.name] ?? 0) + 1;
  const [topLine, topCount] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0] ?? ['none', 0];
  return { seed, vitalityByYear, yearsPassed, won: yearsPassed === cfg.years, births: s.stats.births,
    distinctTypes: s.stats.bornKinds.size, topLine, topLineShare: s.trees.length ? topCount / s.trees.length : 0,
    blightSnags: s.stats.blightSnags, maxChain: s.stats.maxChain,
    groves: s.stats.groves ?? 0, seeds: s.seeds, maxLevel: Math.max(0, ...s.trees.map((t) => t.level ?? 0)), treesAtEnd: s.trees.length, snagsAtEnd: [...s.cells.values()].filter((c) => c.snag).length,
    gainPlayer: s.stats.gainPlayer, gainAuto: s.stats.gainAuto, fizzles: s.stats.fizzles, waveCapHits: s.stats.waveCapHits, maxWaves: s.stats.maxWaves, finalVitality: s.vitality };
}
