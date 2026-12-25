// Tree groups (design 2026-12-25-forest-bloom-tree-groups), used when cfg.presetSet === 'groups'.
// Law L14: the group is the job, read from the first "does" step.
import { reachParts } from './reach.js';

export const GROUPS = ['broadleaf', 'conifer', 'flowering', 'pioneer'];
export const grouped = (cfg) => cfg?.presetSet === 'groups';
// Breeding by set (owner, 2026-12-25): the group set merges and both parents pay a tenth of their life. Other sets, and the rules 'coins' and 'age', do neither.
export const breedRuleOf = (cfg) => cfg.breedRule ?? (grouped(cfg) ? 'merge' : 'coins');
export const breedCostOf = (cfg) => cfg.breedCost ?? (breedRuleOf(cfg) === 'merge' ? 0.1 : 0);
// Owner, 2026-12-26: in the group set trees breed in a plus and rest 2 years. cfg.breedShape 'square' gives all 8 cells back.
export const BREED_REST = 2;
export const breedShapeOf = (cfg) => cfg.breedShape ?? (grouped(cfg) ? 'plus' : 'square');

export function groupOf(rule) {
  const d = rule.do[0];
  if (d.verb === 'change' || d.to === 'lifespan') return 'flowering'; // birth and death, also slow death
  if (d.verb !== 'add' || (d.to !== undefined && d.to !== 'vitality')) return 'pioneer'; // helps others
  return typeof d.amount === 'object' ? 'conifer' : 'broadleaf'; // points from age, or from what it counts
}

// Law L15: can this rule ever change anything? Compared with a real board in test/groups-breed.test.js.
export function canAct(rule) {
  const d = rule.do[0], slow = d.to === 'lifespan', tags = rule.filter?.tags, dead = !!tags?.includes('deadwood');
  const self = !rule.reach.roots && reachParts(rule.reach).every((p) => p.range === 0);
  // Dead trees can only be cleared or counted, and roots never hold one.
  if (dead && (self || rule.reach.roots || slow || !(d.verb === 'add' || d.op === 'remove'))) return false;
  if (!self) return true;
  // A tree that only reaches itself cannot wake, breed with or kill itself, and hears only its own cell.
  if (d.verb !== 'add' || slow || ['neighbor planted', 'death', 'remove'].includes(rule.when.on)) return false;
  return !tags || tags.includes(groupOf(rule));
}
