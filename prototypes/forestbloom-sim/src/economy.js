// Multi-placement economy (design 2026-12-17-forest-bloom-multi-placement-economy). cfg.seasonMode === 'multi'.
// A season: startSeason, any number of play calls, endSeason.
import { placeTree } from './board.js';
import { tickTimers, ageAndBlight } from './season.js';
import { boardBreed } from './boardbreed.js';
import { runWaves, emit } from './waves.js';

// E1: each placement is its own event scope. Purely player-started chain; no timers (E2).
export function placeStep(state, genome, x, y) {
  const start = state.vitality;
  const tree = placeTree(state, genome, x, y);
  state.stats.types.add(genome.name);
  state.stats.placements++;
  state.answered = new Set();
  emit(state, 'neighbor planted', tree, tree, tree, 'player');
  const { waves } = runWaves(state, []);
  state.stats.maxChain = Math.max(state.stats.maxChain, waves);
  return state.vitality - start;
}

// E2 + E6: timers, aging, blight, board breeding and the end run, all in one season-end scope.
export function endSeason(state) {
  const start = state.vitality;
  const queue = tickTimers(state);
  state.answered = new Set();
  const { waves } = runWaves(state, queue);
  state.stats.maxChain = Math.max(state.stats.maxChain, waves);
  const deaths = ageAndBlight(state);
  boardBreed(state);
  for (const t of deaths) emit(state, 'death', t, null, t);
  runWaves(state, []);
  state.stats.births += state.born.length;
  for (const b of state.born) {
    state.stats.bornKinds.add(JSON.stringify([b.child.tags, b.child.lifespan, b.child.rules]));
    state.store.push({ id: state.nextStoreId++, genome: b.child, bornSeason: state.season });
  }
  state.stats.storeMax = Math.max(state.stats.storeMax, state.store.length);
  state.born = [];
  state.season++;
  state.energy = 0;
  return { gainAuto: state.vitality - start };
}

// Fixed hand of fresh pool cards; unused ones from last season are gone.
export function startSeason(state) {
  const cfg = state.cfg;
  if (cfg.seasonMode !== 'multi' || cfg.chainMode !== 'waves') throw new Error('multi mode needs chainMode waves');
  state.hand = [];
  for (let i = 0; i < cfg.handSize; i++) state.hand.push(structuredClone(state.rng.pick(state.pool)));
  state.placementsThisSeason = 0;
  state.energy = 0;
}
