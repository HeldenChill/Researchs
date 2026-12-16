// Season order, death and blight.
import { key } from './board.js';

// age: normal snag. removed: old (age >= lifespan - oldAgeMargin) gives a normal snag, young a blight snag.
export function killTree(state, tree, cause) {
  const old = tree.age >= tree.genome.lifespan - state.cfg.oldAgeMargin;
  const blight = cause === 'removed' && !old;
  const cell = state.cells.get(key(tree.x, tree.y));
  cell.tree = null;
  cell.snag = blight ? { tags: ['deadwood', 'blight', ...tree.genome.tags], blight: true } : { tags: ['deadwood'], blight: false };
  if (blight) state.stats.blightSnags++;
  tree.alive = false;
  state.trees = state.trees.filter((t) => t !== tree);
}

import { canPlace, placeTree, inRange } from './board.js';
import { effectiveN, fire } from './rules.js';

const kinTags = (tags) => tags.filter((t) => t !== 'deadwood' && t !== 'blight');

// One season, order as 04 section 1.
export function runSeason(state, placement) {
  const cfg = state.cfg;
  const start = state.vitality;
  let placed = false;
  if (placement && canPlace(state, placement.x, placement.y)) {
    placeTree(state, placement.genome, placement.x, placement.y);
    state.stats.types.add(placement.genome.name);
    placed = true;
  }
  for (const t of state.trees) { t.fires = 0; t.calledBy = new Set(); }
  const queue = [];
  for (const t of state.trees) t.genome.rules.forEach((r, i) => {
    if (!r.when.every || r.when.mature > t.age) return;
    const n = effectiveN(state, t, i);
    t.countdown[i] = Math.min(t.countdown[i], n) - 1;
    if (t.countdown[i] <= 0) { queue.push({ tree: t, i }); t.countdown[i] = n; }
  });
  let chain = 0;
  while (queue.length) {
    const { tree, i } = queue.shift();
    if (!tree.alive || tree.fires >= cfg.fireCap) continue;
    fire(state, tree, i, queue);
    chain++;
  }
  state.stats.maxChain = Math.max(state.stats.maxChain, chain);
  for (const t of [...state.trees]) { t.age++; if (t.age >= t.genome.lifespan) killTree(state, t, 'age'); }
  // Blight spread: one ring, from the board before this step.
  const blights = [...state.cells.values()].filter((c) => c.snag?.blight);
  const turn = new Set();
  for (const b of blights) for (const c of inRange(state, b.x, b.y, 1)) {
    if (c.tree && c.tree.genome.tags.some((t) => kinTags(b.snag.tags).includes(t))) turn.add(c.tree);
  }
  for (const t of turn) {
    const cell = state.cells.get(key(t.x, t.y));
    cell.tree = null;
    cell.snag = { tags: ['deadwood', 'blight', ...t.genome.tags], blight: true };
    t.alive = false;
    state.stats.blightSnags++;
  }
  state.trees = state.trees.filter((t) => t.alive);
  state.stats.births += state.born.length;
  for (const g of state.born) state.stats.bornKinds.add(JSON.stringify([g.tags, g.lifespan, g.rules]));
  for (const g of state.born.slice(0, cfg.seedlingCap)) state.hand.push(g);
  state.born = [];
  state.season++;
  return { vitalityGained: state.vitality - start, placed };
}
