// Merged breeding, breedRule 'merge', in the group set (design 2026-12-25-forest-bloom-merging-abilities). breed.js draws the coin for the body.
// A tree has up to two abilities, the main one first. Sizes are first values, to be tested.
import { canAct, groupOf } from './groups.js';

const SLOTS = 2;
// Breeding is no sure gain (owner, 2026-12-25): each number of a child rolls once, rarely a step up, rarely a step down, else it stays.
// An ability both parents have rises twice as often.
const RISE = 0.1, FALL = 0.1;
// [step, lowest, highest]. Life and range end at the best drawn tree, ability numbers two steps past it. cfg.mergeMax moves the highest.
// times: points from age. years: taken from another tree.
const STATS = { life: [2, 4, 12], range: [1, 1, 2], points: [10, 10, 50], times: [2, 3, 14], soil: [1, 1, 3], boost: [0.5, 0.5, 1.5], years: [1, 1, 4] };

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

const forDead = (rule) => !!rule.filter?.tags?.includes('deadwood');
const clears = (rule) => forDead(rule) && has(rule.do, 'clear');
// Recipe 1 (design 2026-12-25-forest-bloom-recipe-clear-and-wake, L20): in a body that clears the dead, waking takes the living around it.
export const clearsAndWakes = (rule) => clears(rule) && has(rule.do, 'wake');
// Recipe 2 (design 2026-12-25-forest-bloom-recipe-clear-and-birth, L21): in such a body birth takes no partner, a dead tree gives its own seed.
export const clearsAndBears = (rule) => clears(rule) && has(rule.do, 'birth');
// Linden since 2026-12-26: birth that holds all the time makes no child itself, it lets the trees in its reach breed with each other (src/boardbreed.js).
export const isHub = (rule) => !!rule.when.always && has(rule.do, 'birth');

// A switch for tests, among the recipes: birth happens at a moment, as with the Linden before the hub.
export const TIMED = 'timed birth';

// Can this ability ever do something in this rule? Years in a rule that wakes on a timer would only repeat the price.
// recipes: abilities that may join a clearing body, though they do nothing to the dead.
export function fits(d, rule, recipes = []) {
  const name = abilityOf(d), clear = rule.do.find((x) => abilityOf(x) === 'clear');
  if (recipes.includes(name) && forDead(rule) && clear) return canAct({ ...rule, do: [clear] });
  if ((name === 'boost' || (name === 'birth' && !recipes.includes(TIMED))) !== !!rule.when.always) return false; // both hold all the time
  if (name === 'clear' && !forDead(rule)) return false; // it would kill the living
  if (name === 'life' && timedWake(rule)) return false;
  return canAct({ ...rule, do: [d] });
}
const RECIPES = ['wake', 'birth'];
export const everyAbilityActs = (rule, recipes = []) => abilitiesOf(rule).every((d) => (clears(rule) ? fits(d, rule, RECIPES) : fits(d, { ...rule, do: [d] }, recipes.filter((r) => r === TIMED))));

const byAge = (d) => typeof d.amount === 'object';
// The other parent's ability starts small, points stay fixed or from age.
function starting(step) {
  const d = structuredClone(step), name = abilityOf(d);
  if (name === 'points') { if (byAge(d)) d.amount.times = 3; else d.amount = 10; }
  if (name === 'soil') d.amount = 1;
  if (name === 'life') d.amount = -1;
  return d;
}
// The body with the other parent's ability in it. No luck in here.
export function mergeTrees(body, other, recipes) {
  const tree = { tags: [], lifespan: body.lifespan, rules: [structuredClone(body.rules[0])] }, rule = tree.rules[0];
  const mine = abilitiesOf(rule), theirs = abilitiesOf(other.rules[0]);
  let abilities = mine;
  if (mine.length < SLOTS || !mine.some((d) => has(theirs, abilityOf(d)))) {
    const keep = mine.slice(0, SLOTS - 1), room = { ...rule, do: keep };
    const joins = theirs.find((d) => !has(mine, abilityOf(d)) && fits(d, room, recipes));
    if (joins) abilities = [...keep, starting(joins)];
  }
  rule.do = [...abilities];
  if (timedWake(rule) && !has(rule.do, 'life')) rule.do.push({ verb: 'add', amount: -1, to: 'lifespan' });
  tree.tags = [groupOf(rule)];
  return tree;
}

const partOf = (rule) => rule.reach.parts?.[0] ?? rule.reach;
// A mutation may not pass the highest range either. Its other lists end inside the limits.
export const reachFits = (rule, max) => !(partOf(rule).range > (max?.range ?? STATS.range[2]));

export function driftStats(child, body, other, rng, max) {
  const tree = structuredClone(child), rule = tree.rules[0], part = partOf(rule);
  const [mine, theirs] = [body, other].map((p) => abilitiesOf(p.rules[0])), shared = (name) => has(mine, name) && has(theirs, name);
  const roll = (stat, value, twice) => {
    const [step, low, high] = STATS[stat], r = rng.next();
    if (r < FALL) return Math.max(low, value - step);
    return r >= 1 - (twice ? 2 : 1) * RISE ? Math.min(max?.[stat] ?? high, value + step) : value;
  };
  tree.lifespan = roll('life', tree.lifespan);
  if (part.range > 0) part.range = roll('range', part.range, ['wake', 'birth', 'clear'].some(shared)); // these have no number, their reach is their size
  for (const d of abilitiesOf(rule)) {
    const name = abilityOf(d), twice = shared(name);
    if (name === 'points' && byAge(d)) d.amount.times = roll('times', d.amount.times, twice);
    else if (name === 'life') d.amount = -roll('years', -d.amount, twice);
    else if (typeof d.amount === 'number') d.amount = roll(name, d.amount, twice);
  }
  return tree;
}

// How strong a kind of tree is, for bots that keep the best seeds: one per ability, one per step above the lowest number.
export function strength({ lifespan, rules: [rule] }) {
  const steps = (stat, value) => (value - STATS[stat][1]) / STATS[stat][0], reach = partOf(rule).range;
  return steps('life', lifespan) + (reach > 0 ? steps('range', reach) : 0) + abilitiesOf(rule).reduce((sum, d) => {
    const name = abilityOf(d);
    return sum + 1 + (name === 'points' && byAge(d) ? steps('times', d.amount.times) : name === 'life' ? steps('years', -d.amount) : typeof d.amount === 'number' ? steps(name, d.amount) : 0);
  }, 0);
}
