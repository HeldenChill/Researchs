// Rule pieces: timers, multiplier, targets, fire.
import { inRange } from './board.js';

// `every` plus all `modify timer` from living `always` trees whose range holds this tree; minimum 1.
export function effectiveN(state, tree, i) {
  let n = tree.genome.rules[i].when.every;
  for (const { src, step } of auras(state, tree)) if (step.verb === 'modify' && step.what === 'timer') n += step.by;
  return Math.max(1, n);
}

// Always-rule steps that reach `tree` (range only; always rules with roots reach do not occur in presets).
function* auras(state, tree) {
  for (const src of state.trees) {
    if (src === tree) continue;
    for (const r of src.genome.rules) {
      if (!r.when.always) continue;
      const reach = r.reach.range ?? 1;
      if (Math.max(Math.abs(src.x - tree.x), Math.abs(src.y - tree.y)) > reach) continue;
      if (r.filter && !r.filter.tags.some((t) => tree.genome.tags.includes(t))) continue;
      for (const step of r.do) yield { src, step };
    }
  }
}
export { auras };
