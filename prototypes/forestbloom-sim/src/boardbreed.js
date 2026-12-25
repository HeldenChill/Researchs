// FBG-14 board breeding: any two trees that meet, both past their own breedAge and off cooldown.
import { breedShapeOf } from './groups.js';
import { isHub } from './merge.js';
import { reaches } from './reach.js';
import { auras } from './rules.js';
import { breedTrees } from './breed.js';
import { emit } from './waves.js';
import { mayBreed, payBirth } from './season.js';

const ready = (state, t) => t.alive && t.age > t.genome.breedAge && (t.cooldown ?? 0) <= 0 && mayBreed(state, t);

export function startCooldown(t) { t.cooldown = t.genome.breedCooldown; }

// Where two trees stand, not their age or rest: beside each other, at the two ends of a Burrow, or both in the region of one hub.
const hubsOf = (state, t) => [...auras(state, t)].filter(({ step }) => step.op === 'create child').map(({ src }) => src).concat(t.genome.rules.some(isHub) ? t : []);
export function canMeet(state, a, b) {
  if (reaches(state, { range: 1, shape: breedShapeOf(state.cfg) === 'plus' ? 'cross' : 'square' }, a, b)) return true;
  const hubs = hubsOf(state, a);
  return hubs.length > 0 && hubsOf(state, b).some((h) => hubs.includes(h));
}

// Each tree breeds at most once per pass. Higher age sum first; ties by lower orders.
export function boardBreed(state) {
  const list = state.trees.filter((t) => ready(state, t)), pairs = [];
  list.forEach((a, i) => { for (const b of list.slice(i + 1)) if (canMeet(state, a, b)) pairs.push([a, b]); });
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
