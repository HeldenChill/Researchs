// Vocabulary authority (doc 12, design 2026-12-17-forest-bloom-vocabulary-grammar).
// Sentence shape: ACTOR | WHEN | CONDITION | REACH | KIND | FILTER | SELECT | DO (AMOUNT, TO).
// Values (numbers, tags, events, counters, places, kinds) are not words.

import { distributions, eligibility } from './distribution.js';

export const WORDS = [
  { id: 'FBW-6', word: 'every N', slot: 'WHEN', status: 'kept', meaning: 'fires once each N seasons, at season end' },
  { id: 'FBW-7', word: 'always', slot: 'WHEN', status: 'kept', meaning: 'an aura: holds while the source lives, never fires as an event' },
  { id: 'FBW-18', word: 'on E', slot: 'WHEN', status: 'widened', meaning: 'fires when event E happens in reach' },
  { id: 'FBW-19', word: 'reaches C L', slot: 'CONDITION', status: 'new', meaning: 'passes only if counter C is at least L; not flips it' },
  { id: 'FBW-8', word: 'range r', slot: 'REACH', status: 'widened', meaning: 'cells within distance r, in shape square (default), cross or diagonal; a reach may list up to 3 range parts (L13)' },
  { id: 'FBW-9', word: 'roots', slot: 'REACH', status: 'kept', meaning: 'living trees joined to the source by touching living trees' },
  { id: 'FBW-20', word: 'in P', slot: 'REACH', status: 'new', meaning: 'things in place P: board, hand, store, pool' },
  { id: 'FBW-21', word: 'event', slot: 'REACH', status: 'new', meaning: 'the source and the affected thing of the event that fired this sentence' },
  { id: 'FBW-22', word: 'of K', slot: 'KIND', status: 'new', meaning: 'targets are of kind K: trees, snags, cells, cards' },
  { id: 'FBW-10', word: 'tags T', slot: 'FILTER', status: 'widened', meaning: 'keeps targets with any of tags T; mine = the source tags' },
  { id: 'FBW-11', word: 'pick N by W', slot: 'SELECT', status: 'widened', meaning: 'keeps N targets chosen by random, oldest or player' },
  { id: 'FBW-25', word: 'one per group', slot: 'SELECT', status: 'new', meaning: 'keeps one target from each group, the oldest' },
  { id: 'FBW-1', word: 'add', slot: 'DO', status: 'kept', meaning: 'adds AMOUNT to counter TO of each target (vitality by default, scaled by the multiplier)' },
  { id: 'FBW-2', word: 'boost', slot: 'DO', status: 'kept', meaning: 'aura: adds AMOUNT to the target multiplier' },
  { id: 'FBW-3', word: 'change', slot: 'DO', status: 'kept', meaning: 'changes what a target is; needs a setting' },
  { id: 'FBW-13', word: 'remove', slot: 'DO', status: 'kept', meaning: 'target leaves: a tree becomes a snag, a snag or card disappears' },
  { id: 'FBW-12', word: 'create child', slot: 'DO', status: 'kept', meaning: 'a new card bred from source and target, sent TO a place' },
  { id: 'FBW-23', word: 'create copy', slot: 'DO', status: 'new', meaning: 'a new card copied from the target card, sent TO a place' },
  { id: 'FBW-4', word: 'activate', slot: 'DO', status: 'kept', meaning: 'target fires its every rules now and its on activate rules' },
  { id: 'FBW-5', word: 'modify', slot: 'DO', status: 'kept', meaning: 'changes a setting of the target; needs a setting' },
  { id: 'FBW-14', word: 'timer', slot: 'DO', status: 'kept', meaning: 'target every N changes by AMOUNT (minimum 1)' },
  { id: 'FBW-24', word: 'tags (modify)', slot: 'DO', status: 'new', meaning: 'target gains tags AMOUNT (values or mine)' },
  { id: 'FBW-15', word: 'read V × k', slot: 'AMOUNT', status: 'widened', meaning: 'amount is value V times k' },
  { id: 'FBW-17', word: 'to C', slot: 'TO', status: 'widened', meaning: 'the counter or place that receives the step' },
];

// Soil Language v1 (design 2026-12-19), experimental. Deposit needs no word: it is add (FBW-1) with to C (FBW-17), C = potential.
export const SOIL_WORDS = [
  { id: 'SV1-1', word: 'transfer', slot: 'DO', status: 'experiment', meaning: 'moves up to AMOUNT Potential: in = target to source cell, out = source to target cell' },
  { id: 'SV1-2', word: 'convert', slot: 'DO', status: 'experiment', meaning: 'spends up to AMOUNT Potential of the target cell and adds k times that to its cultivated Mult' },
];

export const VALUES = {
  actors: ['tree', 'world', 'player'],
  events: ['planted', 'death', 'remove', 'activate', 'birth', 'choose'],
  places: ['board', 'hand', 'store', 'pool'],
  kinds: ['trees', 'snags', 'cells', 'cards'],
  counters: ['vitality', 'soil', 'potential', 'energy', 'age', 'lifespan', 'cooldown', 'placements'],
  choosers: ['random', 'oldest', 'player'],
  shapes: ['square', 'cross', 'diagonal'],
};

const VERBS = ['add', 'boost', 'change', 'activate', 'modify', 'transfer', 'convert'];
const CHANGE_OPS = ['remove', 'create child', 'create copy'];
const MODIFY_WHAT = ['timer', 'tags'];
const SLOT_KEYS = ['actor', 'when', 'condition', 'reach', 'kind', 'filter', 'select', 'then', 'do'];
const META_KEYS = ['id', 'name', 'replaces', 'onlyFrom'];
const RANGES = [0, 1, 2, 3, 'all'];

const isNum = (x) => typeof x === 'number' && Number.isFinite(x);
const keysOnly = (o, allowed, slot, errors) => {
  for (const k of Object.keys(o)) if (!allowed.includes(k)) errors.push(`${slot}: unknown key "${k}"`);
};

// A read value: { read: 'who.counter' | 'seeds' | ..., times?: number|configName, plus?: number }.
function checkRead(v, slot, errors) {
  if (typeof v !== 'object' || v === null || typeof v.read !== 'string') { errors.push(`${slot}: bad read value`); return; }
  keysOnly(v, ['read', 'times', 'plus'], slot, errors);
  if (v.times !== undefined && !isNum(v.times) && typeof v.times !== 'string') errors.push(`${slot}: bad times`);
  if (v.plus !== undefined && !isNum(v.plus)) errors.push(`${slot}: bad plus`);
}
const checkNumOrRead = (v, slot, errors) => (isNum(v) ? null : checkRead(v, slot, errors));

function checkWhen(w, errors) {
  if (typeof w !== 'object' || w === null) { errors.push('WHEN: required'); return; }
  const forms = ['every', 'always', 'on'].filter((k) => k in w);
  if (forms.length !== 1) { errors.push('WHEN: exactly one of every, always, on'); }
  keysOnly(w, ['every', 'always', 'on'], 'WHEN', errors);
  if ('every' in w && !(Number.isInteger(w.every) && w.every >= 1)) errors.push(`WHEN: every N needs N at least 1 (law L9), got ${w.every}`);
  if ('always' in w && w.always !== true) errors.push('WHEN: always must be true');
  if ('on' in w && !VALUES.events.includes(w.on)) errors.push(`WHEN: unknown event "${w.on}"`);
}

function checkCondition(c, errors) {
  if (!Array.isArray(c)) { errors.push('CONDITION: must be a list'); return; }
  for (const g of c) {
    keysOnly(g, ['of', 'counter', 'reaches', 'not'], 'CONDITION', errors);
    if (!['self', 'target'].includes(g.of)) errors.push(`CONDITION: of must be self or target, got "${g.of}"`);
    if (!VALUES.counters.includes(g.counter)) errors.push(`CONDITION: unknown counter "${g.counter}"`);
    checkNumOrRead(g.reaches, 'CONDITION', errors);
    if (g.not !== undefined && g.not !== true) errors.push('CONDITION: not must be true');
  }
}

function checkRangePart(p, slot, errors) {
  keysOnly(p, ['range', 'shape'], slot, errors);
  if (!RANGES.includes(p.range)) errors.push(`${slot}: bad range ${p.range}`);
  if (p.shape !== undefined) {
    if (!VALUES.shapes.includes(p.shape)) errors.push(`${slot}: unknown shape "${p.shape}"`);
    else if (p.range === 0 || p.range === 'all') errors.push(`${slot}: range ${p.range} takes no shape`);
  }
}

function checkReach(r, slot, errors) {
  if (typeof r !== 'object' || r === null) { errors.push(`${slot}: required`); return; }
  const forms = ['range', 'parts', 'roots', 'in', 'event'].filter((k) => k in r);
  if (forms.length !== 1) errors.push(`${slot}: exactly one of range, parts, roots, in, event`);
  if ('range' in r) checkRangePart(r, slot, errors);
  else keysOnly(r, ['parts', 'roots', 'in', 'event'], slot, errors);
  if ('parts' in r) {
    if (!(Array.isArray(r.parts) && r.parts.length >= 1 && r.parts.length <= 3)) errors.push(`${slot}: parts needs 1 to 3 range parts`);
    else for (const p of r.parts) checkRangePart(p, slot, errors);
  }
  if ('roots' in r && r.roots !== true) errors.push(`${slot}: roots must be true`);
  if ('event' in r && r.event !== true) errors.push(`${slot}: event must be true`);
  if ('in' in r && !(Array.isArray(r.in) && r.in.length && r.in.every((p) => VALUES.places.includes(p))))
    errors.push(`${slot}: in needs places from ${VALUES.places.join(', ')}`);
}

function checkKind(k, slot, errors) {
  if (k !== undefined && !VALUES.kinds.includes(k)) errors.push(`${slot}: unknown kind "${k}"`);
}
function checkFilter(f, slot, errors) {
  if (f === undefined) return;
  keysOnly(f, ['tags'], slot, errors);
  if (!(Array.isArray(f.tags) && f.tags.length && f.tags.every((t) => typeof t === 'string'))) errors.push(`${slot}: tags need a list of names`);
}

function checkSelect(s, errors) {
  if (s === undefined) return;
  keysOnly(s, ['pick', 'onePer', 'by'], 'SELECT', errors);
  if (s.onePer !== undefined) {
    if (s.onePer !== 'group' || s.pick !== undefined) errors.push('SELECT: one per takes only group, without pick');
  } else if (!((Number.isInteger(s.pick) && s.pick >= 1) || s.pick === 'handSize')) errors.push(`SELECT: bad pick ${s.pick}`);
  if (!VALUES.choosers.includes(s.by)) errors.push(`SELECT: unknown chooser "${s.by}"`);
}

function checkStep(d, errors) {
  keysOnly(d, ['verb', 'op', 'what', 'amount', 'to', 'dir', 'condition', 'distribution', 'among'], 'DO', errors);
  if (d.distribution !== undefined && (d.verb !== 'transfer' || d.dir !== 'out' ||
    !distributions.includes(d.distribution) || !Number.isFinite(d.amount))) {
    errors.push('DO: distribution requires a known mode and a fixed outward transfer amount');
  }
  if (d.among !== undefined && (d.distribution === undefined || !eligibility.includes(d.among))) errors.push('DO: among limits a shared transfer to covered cells');
  if (d.condition !== undefined) checkCondition(d.condition, errors);
  if (!VERBS.includes(d.verb)) { errors.push(`DO: unknown verb "${d.verb}"`); return; }
  if (d.verb === 'change' ? !CHANGE_OPS.includes(d.op) : d.op !== undefined) errors.push(`DO: change needs op ${CHANGE_OPS.join(', ')}; got "${d.op}"`);
  if (d.verb === 'modify' ? !MODIFY_WHAT.includes(d.what) : d.what !== undefined) errors.push(`DO: modify needs what ${MODIFY_WHAT.join(', ')}; got "${d.what}"`);
  if (d.amount !== undefined) {
    if (d.verb === 'modify' && d.what === 'tags') {
      if (!(Array.isArray(d.amount) && d.amount.every((t) => typeof t === 'string'))) errors.push('DO: modify tags needs a list of tags');
    } else checkNumOrRead(d.amount, 'AMOUNT', errors);
  }
  const moves = d.verb === 'transfer' || d.verb === 'convert';
  if (d.verb === 'transfer' ? !['in', 'out'].includes(d.dir) : d.dir !== undefined) errors.push(`DO: only transfer takes dir, in or out; got "${d.dir}"`);
  if (moves && d.to !== undefined) errors.push(`TO: ${d.verb} takes no to`);
  if (moves && d.amount === undefined) errors.push(`AMOUNT: ${d.verb} needs an amount`);
  if ((moves || d.to === 'potential') && d.amount < 0) errors.push('AMOUNT: Potential amounts are 0 or more');
  if (d.to !== undefined && ![...VALUES.counters, ...VALUES.places].includes(d.to)) errors.push(`TO: unknown counter or place "${d.to}"`);
}

export function validateSentence(s) {
  const errors = [];
  if (typeof s !== 'object' || s === null) return { ok: false, errors: ['sentence must be an object'] };
  keysOnly(s, [...SLOT_KEYS, ...META_KEYS], 'SENTENCE', errors);
  if (!VALUES.actors.includes(s.actor)) errors.push(`ACTOR: unknown actor "${s.actor}"`);
  checkWhen(s.when, errors);
  if (s.condition !== undefined) checkCondition(s.condition, errors);
  checkReach(s.reach, 'REACH', errors);
  checkKind(s.kind, 'KIND', errors);
  checkFilter(s.filter, 'FILTER', errors);
  checkSelect(s.select, errors);
  if (s.then !== undefined) {
    if (s.actor !== 'world') errors.push('THEN: only world sentences may carry a then clause (O1)');
    keysOnly(s.then, ['reach', 'kind', 'filter'], 'THEN', errors);
    checkReach(s.then.reach, 'THEN', errors);
    checkKind(s.then.kind, 'THEN', errors);
    checkFilter(s.then.filter, 'THEN', errors);
  }
  if (!Array.isArray(s.do)) errors.push('DO: required list');
  else {
    if (s.do.length === 0 && s.actor !== 'player') errors.push('DO: needs at least one step (only player end season may be empty)');
    for (const d of s.do) checkStep(d, errors);
  }
  return { ok: errors.length === 0, errors };
}

// ---- Engine genome to sentence (read-only view; the engine keeps its own format) ----
const EVENT_ALIAS = { 'neighbor planted': 'planted' };
const READ_ALIAS = { 'target age': 'target.age' };

function amountOf(a, kind) {
  if (a === undefined || typeof a !== 'object' || a === null || Array.isArray(a)) return a;
  const out = { read: kind === 'snags' && a.read === 'target age' ? 'target.lived' : READ_ALIAS[a.read] ?? a.read }; // a dead tree has years lived, not an age
  if (a.times !== undefined) out.times = a.times;
  if (a.plus !== undefined) out.plus = a.plus;
  return out;
}

export function ruleToSentence(rule) {
  const r = structuredClone(rule);
  const s = { actor: 'tree' };
  const w = r.when ?? {};
  if ('on' in w) s.when = { on: EVENT_ALIAS[w.on] ?? w.on };
  else if (w.always) s.when = { always: true };
  else s.when = { every: w.every };
  if (w.mature !== undefined) s.condition = [{ of: 'self', counter: 'age', reaches: w.mature }];
  s.reach = r.reach?.roots ? { roots: true } : r.reach?.parts ? structuredClone(r.reach) : { range: r.reach?.range ?? 1, ...(r.reach?.shape ? { shape: r.reach.shape } : {}) };
  const tags = r.filter?.tags;
  const steps = r.do ?? [];
  if (tags?.includes('deadwood')) s.kind = 'snags';
  else if (r.kind === 'cells' || (steps.length && steps.every((d) => d.to === 'soil'))) s.kind = 'cells';
  else s.kind = 'trees';
  const kept = tags?.filter((t) => t !== 'deadwood');
  if (kept?.length) s.filter = { tags: kept };
  if (r.pick === 'per group') s.select = { onePer: 'group', by: 'oldest' };
  if (typeof r.pick === 'number') {
    const forced = steps.some((d) => d.verb === 'change' && d.op === 'create child');
    s.select = { pick: r.pick, by: forced ? 'oldest' : r.by ?? 'random' };
  }
  s.do = steps.map((d) => {
    const o = { verb: d.verb };
    if (d.op !== undefined) o.op = d.op;
    if (d.op === 'create child' && s.kind === 'snags') { o.op = 'create copy'; o.to = 'store'; } // L21
    if (d.verb === 'modify') { o.what = d.what; if (d.by !== undefined) o.amount = d.by; }
    else if (d.amount !== undefined) o.amount = amountOf(d.amount, s.kind);
    if (d.to !== undefined) o.to = d.to;
    if (d.dir !== undefined) o.dir = d.dir;
    if (d.distribution !== undefined) o.distribution = d.distribution;
    if (d.among !== undefined) o.among = d.among;
    return o;
  });
  return s;
}

export const genomeToSentences = (genome) => (genome.rules ?? []).map(ruleToSentence);

// ---- World and player sentences (doc 12 section 4), data only: the engine still runs its own code ----
const r = (read, extra = {}) => ({ read, ...extra });
const ALL_TREES = { reach: { in: ['board'] }, kind: 'trees' };

export const WORLD_SENTENCES = [
  { id: 'W1', actor: 'world', when: { every: 1 }, ...ALL_TREES, do: [{ verb: 'add', amount: 1, to: 'age' }],
    replaces: 'tree age++ in ageAndBlight, src/season.js' },
  { id: 'W2', actor: 'world', when: { every: 1 }, condition: [{ of: 'target', counter: 'age', reaches: r('target.lifespan', { times: 'lifeScale' }) }],
    ...ALL_TREES, do: [{ verb: 'change', op: 'remove' }], replaces: 'lifespan death in ageAndBlight, src/season.js' },
  { id: 'W3', actor: 'world', when: { on: 'death' }, condition: [{ of: 'target', counter: 'age', reaches: r('target.lifespan', { plus: -2 }), not: true }],
    reach: { event: true }, kind: 'snags', do: [{ verb: 'modify', what: 'tags', amount: ['blight', 'mine'] }],
    replaces: 'clean or blight snag in killTree, src/season.js (not in the group set)' },
  { id: 'W4', actor: 'world', when: { every: 1 }, reach: { in: ['board'] }, kind: 'snags', filter: { tags: ['blight'] },
    then: { reach: { range: 1 }, kind: 'trees', filter: { tags: ['mine'] } },
    do: [{ verb: 'change', op: 'remove' }, { verb: 'modify', what: 'tags', amount: ['blight', 'mine'] }],
    replaces: 'blight spread in ageAndBlight, src/season.js (O1 two-reach form, not in the group set)' },
  { id: 'W5', actor: 'world', when: { always: true }, ...ALL_TREES, do: [{ verb: 'boost', amount: r('cell.soil', { times: 'soilBonus' }) }],
    replaces: 'soil term in multiplier, src/rules.js' },
  { id: 'W6', actor: 'world', when: { every: 1 },
    condition: [{ of: 'self', counter: 'age', reaches: r('self.breedAge') }, { of: 'self', counter: 'cooldown', reaches: 1, not: true }],
    ...ALL_TREES, select: { pick: 1, by: 'oldest' },
    do: [{ verb: 'change', op: 'create child', to: 'store' }, { verb: 'add', amount: r('self.breedCooldown'), to: 'cooldown' }],
    replaces: 'boardBreed, src/boardbreed.js (pair order is law L11, O3)' },
  { id: 'W7', actor: 'world', when: { on: 'birth' }, reach: { event: true }, kind: 'trees', onlyFrom: 'tree sentence',
    do: [{ verb: 'add', amount: -1, to: 'lifespan' }, { verb: 'add', amount: r('target.breedCooldown'), to: 'cooldown' }],
    replaces: 'forced breed cost in fire, src/rules.js and startCooldown, src/boardbreed.js (O2: tree-sentence births only)' },
  { id: 'W8', actor: 'world', when: { every: 1 }, ...ALL_TREES, do: [{ verb: 'add', amount: -1, to: 'cooldown' }],
    replaces: 'cooldown tick in boardBreed, src/boardbreed.js' },
  { id: 'W9', actor: 'world', when: { every: 1 }, reach: { in: ['store'] }, kind: 'cards', do: [{ verb: 'add', amount: 1, to: 'age' }],
    replaces: 'seed availability in availableSeeds, src/economy.js' },
  { id: 'W10', actor: 'world', when: { every: 1 }, reach: { in: ['hand'] }, kind: 'cards', do: [{ verb: 'change', op: 'remove' }],
    replaces: 'hand discard in startSeason, src/economy.js' },
  { id: 'W11', actor: 'world', when: { every: 1 }, reach: { in: ['pool'] }, kind: 'cards', select: { pick: 'handSize', by: 'random' },
    do: [{ verb: 'change', op: 'create copy', to: 'hand' }], replaces: 'fresh hand in startSeason, src/economy.js' },
  { id: 'W12', actor: 'world', when: { every: 1 }, reach: { range: 0 },
    do: [{ verb: 'add', amount: r('self.energy', { times: -1 }), to: 'energy' }, { verb: 'add', amount: r('self.placements', { times: -1 }), to: 'placements' }],
    replaces: 'season resets in startSeason, src/economy.js' },
  { id: 'W13', actor: 'world', when: { every: 1 }, reach: { in: ['board'] }, kind: 'snags',
    do: [{ verb: 'add', amount: 1, to: 'age' }, { verb: 'change', op: 'remove', condition: [{ of: 'target', counter: 'age', reaches: r('snagRot') }] }],
    replaces: 'snag rot in ageAndBlight, src/season.js (off when snagRot is Infinity)' },
  { id: 'W14', actor: 'world', when: { on: 'death' }, reach: { event: true }, kind: 'snags', onlyFrom: 'tree sentence',
    do: [{ verb: 'add', amount: r('target.age'), to: 'soil' }],
    replaces: 'soil under a killed tree in killTree, src/season.js (group set only, not for old age or blight)' },
];

export const PLAYER_SENTENCES = [
  { id: 'P1', name: 'plant', actor: 'player', when: { on: 'choose' },
    condition: [{ of: 'self', counter: 'energy', reaches: r('self.placements') }],
    reach: { in: ['hand', 'store'] }, kind: 'cards', select: { pick: 1, by: 'player' },
    do: [{ verb: 'change', op: 'create copy', to: 'board' }, { verb: 'change', op: 'remove' },
         { verb: 'add', amount: r('self.placements', { times: -1 }), to: 'energy' }, { verb: 'add', amount: 1, to: 'placements' }],
    replaces: 'play, src/economy.js (store cards need age 1: W9 plus availableSeeds)' },
  { id: 'P2', name: 'sacrifice', actor: 'player', when: { on: 'choose' }, condition: [{ of: 'target', counter: 'age', reaches: 1 }],
    reach: { in: ['store'] }, kind: 'cards', select: { pick: 1, by: 'player' },
    do: [{ verb: 'change', op: 'remove' }, { verb: 'add', amount: r('energyYield'), to: 'energy' }],
    replaces: 'pay list in play, src/economy.js' },
  { id: 'P3', name: 'end season', actor: 'player', when: { on: 'choose' }, reach: { range: 0 }, do: [],
    replaces: 'endSeason, src/economy.js (law L1 does the work)' },
];

export const LAWS = [
  ['L1', 'Season = play phase (player sentences, each placement a chain) then season end (world and tree every sentences, then deaths, then breeding, then the end chain). Player choosing P3 starts season end.'],
  ['L2', 'Chains resolve in waves: collect all fires against an unchanged board, then apply.'],
  ['L3', 'Apply order inside a wave: add, boost, modify, activate, create child, remove (helpful first, removal last).'],
  ['L4', 'Locked targets: a step whose target changed or left during the wave fizzles.'],
  ['L5', 'Once per event: a listener answers each (event type, source, affected) once per chain scope. Scope = one placement chain, or the season-end run (E1).'],
  ['L6', 'A tree never hears its own planted.'],
  ['L7', 'Wave cap 200 per chain.'],
  ['L8', 'Multiplier = 1 + boosts + soil term; it scales only add to Vitality.'],
  ['L9', 'every N countdown clamps to the current N; minimum N is 1.'],
  ['L10', 'create child mixing: each slot from one parent, repair for aura verbs, one-step mutation with mutationChance.'],
  ['L11', 'Breeding pairs per season: each tree at most once; pairs ordered by age sum, then lower order.'],
  ['L12', 'A rejected player sentence changes nothing.'],
  ['L13', 'The parts of a reach add up; a cell counts once.'],
  // Group set only (design 2026-12-25-forest-bloom-tree-groups).
  ['L14', "The group follows the job: it is read from the first step of a tree's sentence, never inherited on its own, never mutated."],
  ['L15', 'Every child can act: a mix whose job, its first step, can never change anything becomes the whole sentence of the parent that gave the job.'],
  ['L16', 'Waking for a price: a tree woken by a sentence that also takes years acts first and pays after. No act, no price.'],
  // Merged breeding, in the set (design 2026-12-25-forest-bloom-merging-abilities). L20 only with recipes ['wake'].
  ['L17', 'Merged breeding, in place of L10 and L15: one coin picks the body, which gives when, where, whom, life and its abilities. Another ability joins at starting size if it can act, two at most. Then each number rolls once: 1 in 10 a step up, 1 in 10 a step down, else it stays. An ability both parents have rises twice as often. Life ends at 12 years, reach at 2 cells, ability numbers two steps past the strongest drawn tree.'],
  ['L18', 'A birth takes one partner, the oldest target, and waking on a timer costs each woken tree one year after it acted, or the years the tree takes anyway.'],
  ['L19', 'A birth costs both parents a tenth of their whole life, a forced birth too. A tree that would die of it cannot breed. In place of the cost in W7.'],
  ['L20', 'A tree that clears and wakes: the waking takes the living trees in its reach, after it cleared a dead one. Nothing cleared, nobody woken.'],
  ['L21', 'A tree that clears and gives birth takes no partner: of the dead trees it cleared, the one that lived longest goes to the store as an exact copy. It pays for this as for a birth. Too old to pay, it only clears.'],
  ['L22', "Birth that holds all the time makes no child itself: it lets the living trees in its reach, itself too, breed with each other at the year's end. Both stand in the reach of the same tree. Birth and boost join only a tree whose sentence holds all the time."],
  ['L23', 'Two trees breed when they touch in a plus, one step up, down, left or right, or by L22. After a child both rest 2 years, whatever their kind.'],
].map(([id, text]) => ({ id, text }));
