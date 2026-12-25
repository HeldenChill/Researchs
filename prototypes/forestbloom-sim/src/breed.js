// Breeding (04 section 3): each part from one parent, repair, mutation by one step in a list.
import { BREED_REST, breedRuleOf, grouped, groupOf, canAct } from './groups.js';
import { driftStats, mergeTrees, everyAbilityActs, reachFits } from './merge.js';

export const MUTATION_LISTS = {
  tags: ['broadleaf', 'conifer', 'flowering'],
  lifespan: [4, 6, 8, 10, 12],
  every: [1, 2, 3, 4],
  reach: ['range 1', 'range 2', 'range 3', 'roots'],
  pick: [1, 2, 'all'],
  add: [5, 10, 20],
  boost: [0.5, 1],
  breedAge: [1, 2, 3, 4, 5, 6],
  breedCooldown: [2, 3, 4, 5],
  on: ['neighbor planted', 'activate', 'death', 'birth', 'remove'],
  shape: ['square', 'cross', 'diagonal'],
};

export const TRIGGERS = MUTATION_LISTS.on;

// Reach mutation steps the range of the first part (or the single range); shape and other parts are kept.
const first = (r) => (r.parts ? r.parts[0] : r);
const reachKey = (r) => (r.roots ? 'roots' : `range ${first(r).range}`);
function reachOf(k, old) {
  if (k === 'roots') return { roots: true };
  const range = Number(k.split(' ')[1]);
  if (old.roots) return { range };
  const next = structuredClone(old);
  first(next).range = range;
  return next;
}
const MAX_PARTS = 3;

// One step to a neighbour in the list; at an end, the only neighbour.
function step(list, value, rng) {
  const i = list.indexOf(value);
  if (i < 0) return value;
  if (i === 0) return list[1];
  if (i === list.length - 1) return list[i - 1];
  return list[i + (rng.next() < 0.5 ? -1 : 1)];
}

export function mutate(genome, rng, cfg = {}) {
  const g = structuredClone(genome);
  const r = g.rules[0];
  // Group set: the group follows the job, so it cannot mutate (L14), and its trees score 20 or 30.
  const own = grouped(cfg), lists = own ? { ...MUTATION_LISTS, add: [10, 20, 30] } : MUTATION_LISTS;
  const parts = own ? ['lifespan', 'reach'] : ['tags', 'lifespan', 'reach'];
  if (typeof g.breedAge === 'number') parts.push('breedAge');
  if (typeof g.breedCooldown === 'number') parts.push('breedCooldown');
  if (r.when.every) parts.push('every');
  if (r.when.on) parts.push('on');
  if (typeof r.pick === 'number' || r.pick === 'all') parts.push('pick');
  if (cfg.shapeMutation && !r.reach.roots) parts.push('shape', 'parts'); // off: no new parts, same RNG draws
  r.do.forEach((s, i) => {
    if (s.verb === 'add' && typeof s.amount === 'number' && !['soil', 'potential', 'lifespan'].includes(s.to)) parts.push(`add:${i}`);
    if (s.verb === 'boost') parts.push(`boost:${i}`);
  });
  const part = rng.pick(parts);
  if (part === 'tags') g.tags = [...new Set(g.tags.map((t) => step(MUTATION_LISTS.tags, t, rng)))];
  else if (part === 'lifespan') g.lifespan = step(MUTATION_LISTS.lifespan, g.lifespan, rng);
  else if (part === 'on') r.when.on = step(MUTATION_LISTS.on, r.when.on, rng);
  else if (part === 'every') r.when.every = step(MUTATION_LISTS.every, r.when.every, rng);
  else if (part === 'reach') r.reach = reachOf(step(MUTATION_LISTS.reach, reachKey(r.reach), rng), r.reach);
  else if (part === 'shape') {
    const ps = r.reach.parts ?? [r.reach];
    const q = ps[ps.length > 1 ? Math.floor(rng.next() * ps.length) : 0];
    q.shape = step(MUTATION_LISTS.shape, q.shape ?? 'square', rng);
  } else if (part === 'parts') {
    const ps = r.reach.parts ?? [{ ...r.reach }];
    if (ps.length < MAX_PARTS && (ps.length === 1 || rng.next() < 0.5)) {
      const last = ps[ps.length - 1]; // new part: last part with its shape one step on, so it adds cells
      ps.push({ range: last.range, shape: step(MUTATION_LISTS.shape, last.shape ?? 'square', rng) });
    }
    else ps.pop();
    r.reach = ps.length === 1 ? ps[0] : { parts: ps };
  }
  else if (part === 'breedAge' || part === 'breedCooldown') g[part] = step(MUTATION_LISTS[part], g[part], rng);
  else if (part === 'pick') r.pick = step(MUTATION_LISTS.pick, r.pick, rng);
  else {
    const [kind, i] = part.split(':');
    r.do[i].amount = step(lists[kind], r.do[i].amount, rng);
  }
  return g;
}

// cfg.breedRule 'age' (owner 2026-12-25, a switch), two trees of one group: one number one step better.
// Points first, then a shorter wait, then a longer life. First values, to be tested.
const GROW = { add: [10, 20, 30], times: [3, 5, 10], boost: [0.5, 1], every: [4, 3, 2, 1] };
function grow(g) {
  const r = g.rules[0], next = (list, v) => (list.includes(v) ? list[list.indexOf(v) + 1] : undefined);
  for (const d of r.do) {
    const aged = d.verb === 'add' && typeof d.amount === 'object', up = aged ? next(GROW.times, d.amount.times) : next(GROW[d.verb] ?? [], d.amount);
    if (up !== undefined) { if (aged) d.amount.times = up; else d.amount = up; return; }
  }
  const sooner = next(GROW.every, r.when.every);
  if (sooner) r.when.every = sooner;
  else g.lifespan = next(MUTATION_LISTS.lifespan, g.lifespan) ?? g.lifespan;
}

// Two trees on the board. The age rule needs the older one first, equal age the one planted first.
export function breedTrees(state, t, partner) {
  const swap = breedRuleOf(state.cfg) === 'age' && (partner.age > t.age || (partner.age === t.age && partner.order < t.order));
  return swap ? breed(partner.genome, t.genome, state.rng, state.cfg) : breed(t.genome, partner.genome, state.rng, state.cfg);
}

// 'merge' (owner 2026-12-25, in the group set): one coin picks whose body, src/merge.js does the rest.
const kindOfName = (name) => name.split(' x ')[0];
function breedMerged(a, b, rng, cfg) {
  if (!grouped(cfg)) throw new Error("breedRule 'merge' needs presetSet 'groups'");
  const [body, other] = rng.next() < 0.5 ? [a, b] : [b, a];
  const gen = Math.max(a.lineage?.gen ?? 0, b.lineage?.gen ?? 0) + 1;
  let child = driftStats(mergeTrees(body, other, cfg.recipes ?? ['birth']), body, other, rng, cfg.mergeMax);
  if (rng.next() < cfg.mutationChance) {
    const changed = mutate(child, rng, cfg);
    if (everyAbilityActs(changed.rules[0], cfg.recipes) && reachFits(changed.rules[0], cfg.mergeMax)) child = changed;
  }
  // Breeding age and rest are no parts of their own: they follow life, also after a mutation of it.
  return { name: `${kindOfName(body.name)} x ${kindOfName(other.name)} g${gen}`, ...child,
    breedAge: Math.max(1, Math.round(child.lifespan / 2)), breedCooldown: cfg.breedRest ?? BREED_REST, lineage: { parents: [a.name, b.name], gen } };
}

// 'coins', the rule of the older sets: each part from one parent by a coin. Age rule: job and body from a, the older; when, whom and reach from b.
export function breed(a, b, rng, cfg) {
  const kind = breedRuleOf(cfg);
  if (kind === 'merge') return breedMerged(a, b, rng, cfg);
  const byAge = kind === 'age', kin = byAge && a.tags[0] === b.tags[0];
  const coin = () => (byAge ? a : rng.next() < 0.5 ? a : b), rest = () => (!byAge ? coin() : kin ? a : b);
  const ra = a.rules[0], rb = b.rules[0];
  const ruleOf = (p) => (p === a ? ra : rb);
  const doP = coin();
  const sel = ruleOf(rest());
  let when = structuredClone(ruleOf(rest()).when);
  const doSteps = structuredClone(ruleOf(doP).do);
  if (!!ruleOf(doP).when.always !== !!when.always) when = structuredClone(ruleOf(doP).when); // repair: what holds all the time stays so, nothing else starts to
  let rule = { when, reach: structuredClone(ruleOf(rest()).reach) };
  if (sel.filter) rule.filter = structuredClone(sel.filter);
  if (sel.pick !== undefined) rule.pick = sel.pick;
  if (sel.by) rule.by = sel.by; // the chooser belongs to the pick
  if (ruleOf(doP).kind) rule.kind = ruleOf(doP).kind; // soil v1: cell targeting belongs to the steps
  rule.do = doSteps;
  const own = grouped(cfg);
  if (own && !canAct(rule)) rule = structuredClone(ruleOf(doP)); // L15: a useless mix becomes the job parent's rule
  const gen = Math.max(a.lineage?.gen ?? 0, b.lineage?.gen ?? 0) + 1;
  let child = { name: '', tags: own ? [groupOf(rule)] : [...coin().tags], lifespan: coin().lifespan, rules: [rule], lineage: { parents: [a.name, b.name], gen } };
  child.breedAge = coin().breedAge ?? Math.max(1, Math.round(child.lifespan / 2));
  if (doP.legacy !== undefined) child.legacy = doP.legacy; // soil v1: no extra RNG draw
  if (doP.sacrifice !== undefined) child.sacrifice = structuredClone(doP.sacrifice);
  child.breedCooldown = coin().breedCooldown ?? 3;
  if (kin) grow(child);
  if (rng.next() < cfg.mutationChance) {
    const changed = mutate(child, rng, cfg);
    if (!own || canAct(changed.rules[0])) child = changed; // L15 holds after a mutation too
  }
  child.name = `${a.name} x ${b.name} g${gen}`;
  return child;
}
