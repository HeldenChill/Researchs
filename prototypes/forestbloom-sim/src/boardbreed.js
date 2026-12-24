// FBG-14 board breeding: any two adjacent trees, both past their own breedAge and off cooldown.
import { inRange } from './board.js';
import { breedTrees } from './breed.js';
import { emit } from './waves.js';
import { mayBreed, payBirth } from './season.js';

const ready = (state, t) => t.alive && t.age > t.genome.breedAge && (t.cooldown ?? 0) <= 0 && mayBreed(state, t);

export function startCooldown(t) { t.cooldown = t.genome.breedCooldown; }

// Each tree breeds at most once per pass. Higher age sum first; ties by lower orders.
export function boardBreed(state) {
  const pairs = [];
  for (const a of state.trees) {
    if (!ready(state, a)) continue;
    for (const c of inRange(state, a.x, a.y, 1)) {
      const b = c.tree;
      if (b && b.id > a.id && ready(state, b)) pairs.push([a, b]);
    }
  }
  const lo = ([a, b]) => Math.min(a.order, b.order), hi = ([a, b]) => Math.max(a.order, b.order);
  pairs.sort((p, q) => (q[0].age + q[1].age) - (p[0].age + p[1].age) || lo(p) - lo(q) || hi(p) - hi(q));
  const used = new Set();
  let n = 0;
  for (const [a, b] of pairs) {
    if (used.has(a) || used.has(b)) continue;
    used.add(a); used.add(b);
    const [parent, partner] = a.age > b.age || (a.age === b.age && a.order < b.order) ? [a, b] : [b, a];
    state.born.push({ child: breedTrees(state, parent, partner), parent, partner });
    for (const t of [a, b]) { payBirth(state, t, false); startCooldown(t); }
    if (state.cfg.chainMode === 'waves') emit(state, 'birth', parent, partner, parent);
    n++;
  }
  return n;
}
