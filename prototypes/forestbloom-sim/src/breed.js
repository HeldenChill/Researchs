// Breeding (04 section 3): each part from one parent, repair, mutation by one step in a list.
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
};

export const TRIGGERS = MUTATION_LISTS.on;

const reachKey = (r) => (r.roots ? 'roots' : `range ${r.range}`);
const reachOf = (k) => (k === 'roots' ? { roots: true } : { range: Number(k.split(' ')[1]) });

// One step to a neighbour in the list; at an end, the only neighbour.
function step(list, value, rng) {
  const i = list.indexOf(value);
  if (i < 0) return value;
  if (i === 0) return list[1];
  if (i === list.length - 1) return list[i - 1];
  return list[i + (rng.next() < 0.5 ? -1 : 1)];
}

export function mutate(genome, rng) {
  const g = structuredClone(genome);
  const r = g.rules[0];
  const parts = ['tags', 'lifespan', 'reach'];
  if (typeof g.breedAge === 'number') parts.push('breedAge');
  if (typeof g.breedCooldown === 'number') parts.push('breedCooldown');
  if (r.when.every) parts.push('every');
  if (r.when.on) parts.push('on');
  if (typeof r.pick === 'number' || r.pick === 'all') parts.push('pick');
  r.do.forEach((s, i) => {
    if (s.verb === 'add' && typeof s.amount === 'number' && s.to !== 'soil') parts.push(`add:${i}`);
    if (s.verb === 'boost') parts.push(`boost:${i}`);
  });
  const part = rng.pick(parts);
  if (part === 'tags') g.tags = [...new Set(g.tags.map((t) => step(MUTATION_LISTS.tags, t, rng)))];
  else if (part === 'lifespan') g.lifespan = step(MUTATION_LISTS.lifespan, g.lifespan, rng);
  else if (part === 'on') r.when.on = step(MUTATION_LISTS.on, r.when.on, rng);
  else if (part === 'every') r.when.every = step(MUTATION_LISTS.every, r.when.every, rng);
  else if (part === 'reach') r.reach = reachOf(step(MUTATION_LISTS.reach, reachKey(r.reach), rng));
  else if (part === 'breedAge' || part === 'breedCooldown') g[part] = step(MUTATION_LISTS[part], g[part], rng);
  else if (part === 'pick') r.pick = step(MUTATION_LISTS.pick, r.pick, rng);
  else {
    const [kind, i] = part.split(':');
    r.do[i].amount = step(MUTATION_LISTS[kind], r.do[i].amount, rng);
  }
  return g;
}

export function breed(a, b, rng, cfg) {
  const coin = () => (rng.next() < 0.5 ? a : b);
  const ra = a.rules[0], rb = b.rules[0];
  const ruleOf = (p) => (p === a ? ra : rb);
  const doP = coin();
  const sel = ruleOf(coin());
  let when = structuredClone(ruleOf(coin()).when);
  const doSteps = structuredClone(ruleOf(doP).do);
  const needsAlways = ['boost', 'modify'].includes(doSteps[0].verb);
  if (needsAlways !== !!when.always) when = structuredClone(ruleOf(doP).when); // repair
  const rule = { when, reach: structuredClone(ruleOf(coin()).reach) };
  if (sel.filter) rule.filter = structuredClone(sel.filter);
  if (sel.pick !== undefined) rule.pick = sel.pick;
  rule.do = doSteps;
  const gen = Math.max(a.lineage?.gen ?? 0, b.lineage?.gen ?? 0) + 1;
  let child = { name: '', tags: [...coin().tags], lifespan: coin().lifespan, rules: [rule], lineage: { parents: [a.name, b.name], gen } };
  child.breedAge = coin().breedAge ?? Math.max(1, Math.round(child.lifespan / 2));
  child.breedCooldown = coin().breedCooldown ?? 3;
  if (rng.next() < cfg.mutationChance) child = mutate(child, rng);
  child.name = `${a.name} x ${b.name} g${gen}`;
  return child;
}
