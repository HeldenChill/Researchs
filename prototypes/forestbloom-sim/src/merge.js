// Merged breeding, switch breedRule 'merge' (design 2026-12-25-forest-bloom-merging-abilities). No luck in here: breed.js draws the coin.
// A tree has up to two abilities, the main one first. Sizes are first values, to be tested.
import { canAct, groupOf } from './groups.js';

const SLOTS = 2, MAX_RANGE = 3, MAX_LIFE = 12; // 12: no drawn tree lives longer

export function abilityOf(d) {
  if (d.verb === 'activate') return 'wake';
  if (d.verb === 'boost') return 'boost';
  if (d.verb === 'change') return d.op === 'create child' ? 'birth' : 'clear';
  return d.to === 'lifespan' ? 'life' : d.to === 'soil' ? 'soil' : 'points';
}
const has = (list, name) => list.some((d) => abilityOf(d) === name);
const timedWake = (rule) => !!rule.when.every && has(rule.do, 'wake');

// Waking on a timer costs the woken tree years (L16, L18). Years written after the waking are that price, not an ability.
export function abilitiesOf(rule) {
  const wake = timedWake(rule) ? rule.do.findIndex((d) => d.verb === 'activate') : Infinity;
  return rule.do.filter((d, i) => !(i > wake && d.to === 'lifespan'));
}

// Can this ability ever do something in this rule? Years in a rule that wakes on a timer would only repeat the price.
export function fits(d, rule) {
  const name = abilityOf(d);
  if ((name === 'boost') !== !!rule.when.always) return false;
  if (name === 'clear' && !rule.filter?.tags?.includes('deadwood')) return false; // it would kill the living
  if (name === 'life' && timedWake(rule)) return false;
  return canAct({ ...rule, do: [d] });
}
export const everyAbilityActs = (rule) => abilitiesOf(rule).every((d) => fits(d, { ...rule, do: [d] }));

const byAge = (d) => typeof d.amount === 'object';
// The other parent's ability starts small, points stay fixed or from age.
function starting(step) {
  const d = structuredClone(step), name = abilityOf(d);
  if (name === 'points') { if (byAge(d)) d.amount.times = 3; else d.amount = 10; }
  if (name === 'soil') d.amount = 1;
  if (name === 'life') d.amount = -1;
  return d;
}
// One step stronger. Waking, breeding and clearing have no number: they reach one cell farther, else the tree lives longer.
// With reach and life both full such an ability is full-grown, and the child may equal its parent.
function grow(tree, d) {
  const name = abilityOf(d), { reach } = tree.rules[0], part = reach.parts?.[0] ?? reach;
  if (name === 'points') { if (byAge(d)) d.amount.times += 2; else d.amount += 10; }
  else if (name === 'soil') d.amount += 1;
  else if (name === 'boost') d.amount += 0.5;
  else if (name === 'life') d.amount -= 1;
  else if (part.range > 0 && part.range < MAX_RANGE) part.range++;
  else tree.lifespan = Math.min(MAX_LIFE, tree.lifespan + 2);
}

export function mergeTrees(body, other) {
  const tree = { tags: [], lifespan: body.lifespan, rules: [structuredClone(body.rules[0])] }, rule = tree.rules[0];
  const mine = abilitiesOf(rule), theirs = abilitiesOf(other.rules[0]), shared = mine.filter((d) => has(theirs, abilityOf(d)));
  let abilities = mine;
  for (const d of shared) grow(tree, d);
  if (mine.length < SLOTS || !shared.length) {
    const keep = mine.slice(0, SLOTS - 1), room = { ...rule, do: keep };
    const joins = theirs.find((d) => !has(mine, abilityOf(d)) && fits(d, room));
    if (joins) abilities = [...keep, starting(joins)];
    else if (!shared.length) grow(tree, mine[0]);
  }
  rule.do = [...abilities];
  if (timedWake(rule) && !has(rule.do, 'life')) rule.do.push({ verb: 'add', amount: -1, to: 'lifespan' });
  tree.tags = [groupOf(rule)];
  return tree;
}
