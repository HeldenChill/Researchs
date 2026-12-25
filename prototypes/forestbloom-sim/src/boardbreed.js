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
  if (state.cfg.hubWakes === 'only') return false; // then pairs that only a hub joins wait until it is woken
  const hubs = hubsOf(state, a);
  return hubs.length > 0 && hubsOf(state, b).some((h) => hubs.includes(h));
}

// Pairs of trees that are ready and meet. Higher age sum first; ties by lower orders. The older of two is the first.
function pairsOf(state, among, meet) {
  const list = state.trees.filter((t) => ready(state, t) && among(t)), pairs = [];
  list.forEach((a, i) => { for (const b of list.slice(i + 1)) if (meet(a, b)) pairs.push([a, b]); });
  const lo = ([a, b]) => Math.min(a.order, b.order), hi = ([a, b]) => Math.max(a.order, b.order);
  pairs.sort((p, q) => (q[0].age + q[1].age) - (p[0].age + p[1].age) || lo(p) - lo(q) || hi(p) - hi(q));
  return pairs.map(([a, b]) => (a.age > b.age || (a.age === b.age && a.order < b.order) ? [a, b] : [b, a]));
}
// The switch hubWakes: the pair a woken hub breeds, from its region with itself. undefined = nobody is ready.
export const hubPair = (state, hub) => pairsOf(state, (t) => hubsOf(state, t).includes(hub), () => true)[0];

// Each tree breeds at most once per pass.
export function boardBreed(state) {
  const used = new Set();
  let n = 0;
  for (const [parent, partner] of pairsOf(state, () => true, (a, b) => canMeet(state, a, b))) {
    if (used.has(parent) || used.has(partner)) continue;
    used.add(parent); used.add(partner);
    state.born.push({ child: breedTrees(state, parent, partner), parent, partner });
    for (const t of [parent, partner]) { payBirth(state, t, false); startCooldown(t); }
    if (state.cfg.chainMode === 'waves') emit(state, 'birth', parent, partner, parent);
    n++;
  }
  return n;
}
