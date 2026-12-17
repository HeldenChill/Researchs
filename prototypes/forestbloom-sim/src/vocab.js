// Vocabulary authority (doc 12, design 2026-12-17-forest-bloom-vocabulary-grammar).
// Sentence shape: ACTOR | WHEN | CONDITION | REACH | KIND | FILTER | SELECT | DO (AMOUNT, TO).
// Values (numbers, tags, events, counters, places, kinds) are not words.

export const WORDS = [
  { id: 'FBW-6', word: 'every N', slot: 'WHEN', status: 'kept', meaning: 'fires once each N seasons, at season end' },
  { id: 'FBW-7', word: 'always', slot: 'WHEN', status: 'kept', meaning: 'an aura: holds while the source lives, never fires as an event' },
  { id: 'FBW-18', word: 'on E', slot: 'WHEN', status: 'widened', meaning: 'fires when event E happens in reach' },
  { id: 'FBW-19', word: 'reaches C L', slot: 'CONDITION', status: 'new', meaning: 'passes only if counter C is at least L; not flips it' },
  { id: 'FBW-8', word: 'range r', slot: 'REACH', status: 'widened', meaning: 'cells within distance r (0, 1, 2, 3, all)' },
  { id: 'FBW-9', word: 'roots', slot: 'REACH', status: 'kept', meaning: 'living trees joined to the source by touching living trees' },
  { id: 'FBW-20', word: 'in P', slot: 'REACH', status: 'new', meaning: 'things in place P: board, hand, store, pool' },
  { id: 'FBW-21', word: 'event', slot: 'REACH', status: 'new', meaning: 'the source and the affected thing of the event that fired this sentence' },
  { id: 'FBW-22', word: 'of K', slot: 'KIND', status: 'new', meaning: 'targets are of kind K: trees, snags, cells, cards' },
  { id: 'FBW-10', word: 'tags T', slot: 'FILTER', status: 'widened', meaning: 'keeps targets with any of tags T; mine = the source tags' },
  { id: 'FBW-11', word: 'pick N by W', slot: 'SELECT', status: 'widened', meaning: 'keeps N targets chosen by random, oldest or player' },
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

export const VALUES = {
  actors: ['tree', 'world', 'player'],
  events: ['planted', 'death', 'remove', 'activate', 'birth', 'choose'],
  places: ['board', 'hand', 'store', 'pool'],
  kinds: ['trees', 'snags', 'cells', 'cards'],
  counters: ['vitality', 'soil', 'energy', 'age', 'lifespan', 'cooldown', 'placements'],
  choosers: ['random', 'oldest', 'player'],
};

const VERBS = ['add', 'boost', 'change', 'activate', 'modify'];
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

function checkReach(r, slot, errors) {
  if (typeof r !== 'object' || r === null) { errors.push(`${slot}: required`); return; }
  const forms = ['range', 'roots', 'in', 'event'].filter((k) => k in r);
  if (forms.length !== 1) errors.push(`${slot}: exactly one of range, roots, in, event`);
  keysOnly(r, ['range', 'roots', 'in', 'event'], slot, errors);
  if ('range' in r && !RANGES.includes(r.range)) errors.push(`${slot}: bad range ${r.range}`);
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
  keysOnly(s, ['pick', 'by'], 'SELECT', errors);
  if (!((Number.isInteger(s.pick) && s.pick >= 1) || s.pick === 'handSize')) errors.push(`SELECT: bad pick ${s.pick}`);
  if (!VALUES.choosers.includes(s.by)) errors.push(`SELECT: unknown chooser "${s.by}"`);
}

function checkStep(d, errors) {
  keysOnly(d, ['verb', 'op', 'what', 'amount', 'to'], 'DO', errors);
  if (!VERBS.includes(d.verb)) { errors.push(`DO: unknown verb "${d.verb}"`); return; }
  if (d.verb === 'change' ? !CHANGE_OPS.includes(d.op) : d.op !== undefined) errors.push(`DO: change needs op ${CHANGE_OPS.join(', ')}; got "${d.op}"`);
  if (d.verb === 'modify' ? !MODIFY_WHAT.includes(d.what) : d.what !== undefined) errors.push(`DO: modify needs what ${MODIFY_WHAT.join(', ')}; got "${d.what}"`);
  if (d.amount !== undefined) {
    if (d.verb === 'modify' && d.what === 'tags') {
      if (!(Array.isArray(d.amount) && d.amount.every((t) => typeof t === 'string'))) errors.push('DO: modify tags needs a list of tags');
    } else checkNumOrRead(d.amount, 'AMOUNT', errors);
  }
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

function amountOf(a) {
  if (a === undefined || typeof a !== 'object' || a === null || Array.isArray(a)) return a;
  const out = { read: READ_ALIAS[a.read] ?? a.read };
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
  s.reach = r.reach?.roots ? { roots: true } : { range: r.reach?.range ?? 1 };
  const tags = r.filter?.tags;
  const steps = r.do ?? [];
  if (tags?.includes('deadwood')) s.kind = 'snags';
  else if (steps.some((d) => d.to === 'soil')) s.kind = 'cells';
  else s.kind = 'trees';
  const kept = tags?.filter((t) => t !== 'deadwood');
  if (kept?.length) s.filter = { tags: kept };
  if (typeof r.pick === 'number') {
    const forced = steps.some((d) => d.verb === 'change' && d.op === 'create child');
    s.select = { pick: r.pick, by: forced ? 'oldest' : 'random' };
  }
  s.do = steps.map((d) => {
    const o = { verb: d.verb };
    if (d.op !== undefined) o.op = d.op;
    if (d.verb === 'modify') { o.what = d.what; if (d.by !== undefined) o.amount = d.by; }
    else if (d.amount !== undefined) o.amount = amountOf(d.amount);
    if (d.to !== undefined) o.to = d.to;
    return o;
  });
  return s;
}

export const genomeToSentences = (genome) => (genome.rules ?? []).map(ruleToSentence);
