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
