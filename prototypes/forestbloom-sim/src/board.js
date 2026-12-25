// Board, geometry and placement. Cell key `${x},${y}`: x = column (a = 0), y = row (1 = 0).
import { CONFIG } from './config.js';
import { makeRng } from './rng.js';
import { PRESETS, HAZEL, REACTION_PRESETS, GROUP_PRESETS } from './presets.js';
import { effectiveN } from './rules.js';
import { initSoil } from './soil.js';
import { giveYears, linkOf, standsOn } from './ground.js';

export const key = (x, y) => `${x},${y}`;

export function makeState(seed, cfg = CONFIG) {
  const cells = new Map();
  for (let y = 0; y < cfg.boardSize; y++) for (let x = 0; x < cfg.boardSize; x++) cells.set(key(x, y), { x, y, tree: null, snag: null, soil: 0 });
  const state = { cfg, size: cfg.boardSize, cells, trees: [], vitality: 0, season: 0, hand: [], pool: structuredClone(cfg.breedMode === 'bank' ? [...PRESETS, HAZEL] : cfg.presetSet === 'groups' ? GROUP_PRESETS : cfg.presetSet === 'reaction' ? REACTION_PRESETS : PRESETS), seeds: 0,
    rng: makeRng(seed), nextId: 1, nextOrder: 0, store: [], energy: 0, placementsThisSeason: 0, nextStoreId: 1, born: [], log: [], chainLog: [], events: [], answered: new Set(), stats: { extraPlacements: 0, converted: 0, hybridsPlanted: 0, poolPlanted: 0, storeMax: 0, waveCapHits: 0, maxWaves: 0, gainPlayer: 0, gainAuto: 0, fizzles: 0, placements: 0, births: 0, blightSnags: 0, maxChain: 0, types: new Set(), bornKinds: new Set() } };
  initSoil(state, seed);
  return state;
}

// Cells at Chebyshev distance 1..r, self excluded, in cell order (y then x), then the other end of a Burrow.
export function inRange(state, x, y, r) {
  const out = [];
  for (let yy = y - r; yy <= y + r; yy++) for (let xx = x - r; xx <= x + r; xx++) {
    if (xx === x && yy === y) continue;
    const c = state.cells.get(key(xx, yy));
    if (c) out.push(c);
  }
  const far = linkOf(state, x, y);
  if (far && !out.includes(far)) out.push(far);
  return out;
}

// Living trees joined to `tree` by a chain of touching living trees; snags break chains.
export function rootsOf(state, tree) {
  const seen = new Set([tree.id]);
  const stack = [tree];
  const out = [];
  while (stack.length) {
    const t = stack.pop();
    for (const c of inRange(state, t.x, t.y, 1)) {
      if (c.tree && !seen.has(c.tree.id)) { seen.add(c.tree.id); out.push(c.tree); stack.push(c.tree); }
    }
  }
  return out;
}

export function canPlace(state, x, y) {
  const c = state.cells.get(key(x, y));
  return !!c && !c.tree && !c.snag;
}

export function placeTree(state, genome, x, y, { age, countdown, asleep = false } = {}) {
  const fresh = age === undefined; age ??= 0; // a tree with an age is put back, not planted
  const tree = { id: state.nextId++, genome, x, y, age, countdown: [], fires: 0, calledBy: new Set(), order: state.nextOrder++, alive: true, cooldown: 0, asleep };
  state.cells.get(key(x, y)).tree = tree;
  state.trees.push(tree);
  if (fresh && standsOn(state, tree, 'clay')) giveYears(tree);
  tree.countdown = genome.rules.map((r, i) => (countdown ? countdown[i] : r.when.every ? effectiveN(state, tree, i) : 0));
  return tree;
}
