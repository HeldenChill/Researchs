// Multi-placement economy (design 2026-12-17-forest-bloom-multi-placement-economy). cfg.seasonMode === 'multi'.
// A season: startSeason, any number of play calls, endSeason.
import { placeTree, canPlace } from './board.js';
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

// Cost of the next placement this season: first free, then 1, 2, 3...
export const nextCost = (state) => state.placementsThisSeason;

// Store seeds usable this season (born in an earlier season), oldest first.
export function availableSeeds(state) {
  return state.store.filter((it) => it.bornSeason < state.season)
    .sort((a, b) => a.bornSeason - b.bornSeason || a.id - b.id);
}

// One placement. Validates everything before any change; a rejected play leaves state untouched.
export function play(state, { from, index, id, x, y, pay = [] }) {
  const cfg = state.cfg;
  const item = from === 'store' ? state.store.find((it) => it.id === id) : null;
  const genome = from === 'hand' ? state.hand[index] : item?.genome;
  if (!genome) return { ok: false, reason: 'no such card' };
  if (item && !(item.bornSeason < state.season)) return { ok: false, reason: 'seed not available' };
  if (!canPlace(state, x, y)) return { ok: false, reason: 'cell taken' };
  if (item && pay.includes(item.id)) return { ok: false, reason: 'card used as payment' };
  const avail = new Set(availableSeeds(state).map((it) => it.id));
  if (new Set(pay).size !== pay.length || !pay.every((p) => avail.has(p))) return { ok: false, reason: 'bad payment' };
  const cost = nextCost(state);
  const energy = state.energy + pay.length * cfg.energyYield;
  if (energy < cost) return { ok: false, reason: 'not enough energy' };
  const paid = new Set(pay);
  state.store = state.store.filter((it) => !paid.has(it.id) && it !== item);
  state.stats.converted += pay.length;
  state.energy = energy - cost;
  if (item) state.stats.hybridsPlanted++;
  else { state.hand.splice(index, 1); state.stats.poolPlanted++; }
  if (cost > 0) state.stats.extraPlacements++;
  state.placementsThisSeason++;
  return { ok: true, gained: placeStep(state, genome, x, y), cost };
}
