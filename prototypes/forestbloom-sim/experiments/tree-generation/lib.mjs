// Tree candidate generator (handoff 2026-12-18). Isolated: reads src, never changes it.
// Two separate gates:
//   1. grammar  : the doc 12 sentence passes validateSentence (src/vocab.js).
//   2. engine   : compileTree turns it into an engine genome rule that the waves engine runs with the
//                 meaning the sentence states (no silent drop, no different meaning).
// A third label, `inert`, marks engine-supported sentences that can never change the game.
import { validateSentence, genomeToSentences } from '../../src/vocab.js';
import { REACTION_PRESETS } from '../../src/presets.js';
import { makeRng } from '../../src/rng.js';

// ---- Explored bounds (one rule per tree, as every preset and as breed/mutate assume) ----
export const BOUNDS = {
  when: [{ every: 1 }, { every: 2 }, { every: 3 }, { every: 4 }, { always: true },
    { on: 'planted' }, { on: 'death' }, { on: 'remove' }, { on: 'activate' }, { on: 'birth' }],
  condition: [undefined, [{ of: 'self', counter: 'age', reaches: 2 }], [{ of: 'self', counter: 'age', reaches: 4 }]],
  reach: [{ range: 1 }, { range: 1, shape: 'cross' }, { range: 1, shape: 'diagonal' },
    { range: 2 }, { range: 2, shape: 'cross' }, { range: 2, shape: 'diagonal' }, { roots: true }],
  target: [{ kind: 'trees' }, { kind: 'trees', filter: { tags: ['broadleaf'] } }, { kind: 'trees', filter: { tags: ['conifer'] } },
    { kind: 'trees', filter: { tags: ['flowering'] } }, { kind: 'snags' }, { kind: 'cells' }],
  select: [undefined, { pick: 1, by: 'random' }, { pick: 1, by: 'oldest' }],
  do: [
    [{ verb: 'add', amount: 5 }], [{ verb: 'add', amount: 10 }], [{ verb: 'add', amount: 15 }], [{ verb: 'add', amount: 20 }],
    [{ verb: 'add', amount: { read: 'target.age', times: 10 } }], [{ verb: 'add', amount: 1, to: 'soil' }],
    [{ verb: 'boost', amount: 0.5 }], [{ verb: 'boost', amount: 1 }], [{ verb: 'modify', what: 'timer', amount: -1 }],
    [{ verb: 'activate' }], [{ verb: 'change', op: 'remove' }],
    [{ verb: 'change', op: 'remove' }, { verb: 'add', amount: 20 }],
    [{ verb: 'change', op: 'remove' }, { verb: 'add', amount: { read: 'target.age', times: 10 } }],
    [{ verb: 'change', op: 'create child', to: 'store' }],
  ],
};
// Values outside the sentence: one genome wrapper for every candidate, so trees differ only by sentence.
export const GENOME_DEFAULTS = { tags: ['broadleaf'], lifespan: 10, breedAge: 5, breedCooldown: 3 };

// Fixed slot order so equal sentences give equal keys (duplicate handling).
export function keyOf(s) {
  const o = {};
  for (const k of ['actor', 'when', 'condition', 'reach', 'kind', 'filter', 'select', 'do']) if (s[k] !== undefined) o[k] = s[k];
  return JSON.stringify(o);
}

export function* enumerate() {
  for (const when of BOUNDS.when) for (const condition of BOUNDS.condition) for (const reach of BOUNDS.reach)
    for (const target of BOUNDS.target) for (const select of BOUNDS.select) for (const steps of BOUNDS.do) {
      const s = { actor: 'tree', when, reach, kind: target.kind, do: steps };
      if (condition) s.condition = condition;
      if (target.filter) s.filter = target.filter;
      if (select) s.select = select;
      yield structuredClone(s);
    }
}

// ---- Gate 2: compile to the engine rule format, or say why the engine cannot run it as written ----
const EVENT = { planted: 'neighbor planted' };
const isAura = (d) => d.verb === 'boost' || d.verb === 'modify';

export function compileTree(s) {
  const no = (reason) => ({ ok: false, reason });
  if (s.actor !== 'tree') return no('engine runs only tree sentences from data');
  const rule = { when: {} };
  if (s.when.every) rule.when.every = s.when.every;
  else if (s.when.always) rule.when.always = true;
  else if (EVENT[s.when.on] || ['death', 'remove', 'activate', 'birth'].includes(s.when.on)) rule.when.on = EVENT[s.when.on] ?? s.when.on;
  else return no(`event ${s.when.on} has no tree listener in the engine`);
  for (const c of s.condition ?? []) {
    if (c.of !== 'self' || c.counter !== 'age' || c.not || typeof c.reaches !== 'number') return no('engine condition is self age only (when.mature)');
    if (s.when.always) return no('auras ignore when.mature: always + reaches would be dropped');
    rule.when.mature = c.reaches;
  }
  if (s.reach.in || s.reach.event) return no('in P and event reaches exist only for world and player sentences');
  if (s.reach.roots && s.when.always) return no('roots aura runs as range 1 (rules.js auras), not roots');
  rule.reach = structuredClone(s.reach);
  const steps = s.do;
  const aura = steps.some(isAura);
  if (aura && !steps.every(isAura)) return no('aura steps cannot mix with fired steps');
  if (aura !== !!s.when.always) return no(aura ? 'boost and modify run only as always auras (waves.js skips them when fired)' : 'always rules never fire, so fired steps never run');
  if (s.kind === 'cells') {
    if (!steps.every((d) => d.verb === 'add' && d.to === 'soil')) return no('cells kind: engine only knows add to soil');
  } else if (steps.some((d) => d.to === 'soil')) return no('add to soil needs kind cells');
  if (s.kind === 'snags') {
    if (s.filter) return no('engine snag filter is any-tag with deadwood: extra tags are ignored');
    if (s.when.always) return no('auras reach living trees only');
    rule.filter = { tags: ['deadwood'] };
  } else if (s.filter) rule.filter = structuredClone(s.filter);
  if (s.select) {
    const forced = steps.some((d) => d.op === 'create child');
    if (s.select.by !== (forced ? 'oldest' : 'random')) return no(`engine picks ${forced ? 'oldest for create child' : 'at random for every other step'}`);
    if (s.when.always) return no('auras ignore pick');
    rule.pick = s.select.pick;
  }
  rule.do = steps.map((d) => {
    const o = { verb: d.verb };
    if (d.op) o.op = d.op;
    if (d.verb === 'modify') { o.what = d.what; o.by = d.amount; }
    else if (d.amount !== undefined) o.amount = typeof d.amount === 'object' ? { read: d.amount.read === 'target.age' ? 'target age' : d.amount.read, times: d.amount.times } : d.amount;
    if (d.to === 'soil') o.to = 'soil';
    return o;
  });
  if (steps.some((d) => d.verb === 'change' && !['remove', 'create child'].includes(d.op))) return no(`change ${steps.find((d) => d.verb === 'change').op} is not built for trees`);
  if (steps.some((d) => d.verb === 'modify' && d.what !== 'timer')) return no('modify tags is world only');
  return { ok: true, rule };
}

// ---- Inert: runs, but can never change vitality, soil, the board or another tree ----
export function inertReason(s) {
  const steps = s.do;
  if (s.kind === 'snags' && steps.every((d) => d.verb !== 'change' || d.op !== 'remove')) {
    if (steps.every((d) => d.verb === 'add' && typeof d.amount === 'object')) return 'read target age of a snag is 0';
    if (steps.some((d) => d.verb === 'activate' || d.op === 'create child')) return 'snags cannot be activated or bred';
  }
  if (s.kind === 'snags' && s.reach.roots) return 'roots holds living trees only, never snags';
  if (s.when.always && steps.some((d) => d.verb === 'modify') && s.condition) return 'aura condition dropped';
  return null;
}

// ---- What a candidate makes and hears (static map; a match is not a reachable chain) ----
export function roles(s) {
  const emits = new Set(), outputs = new Set();
  const snag = s.kind === 'snags';
  for (const d of s.do) {
    if (d.verb === 'add') outputs.add(d.to === 'soil' ? 'soil' : 'vitality');
    if (d.verb === 'boost') outputs.add('multiplier');
    if (d.verb === 'modify') outputs.add('timer');
    if (d.verb === 'activate') emits.add('activate');
    if (d.op === 'remove') { emits.add(snag ? 'remove' : 'death'); outputs.add(snag ? 'free cell' : 'snag'); }
    if (d.op === 'create child') { emits.add('birth'); outputs.add('store card'); outputs.add('lifespan cost'); }
  }
  const hears = s.when.on ? [s.when.on] : s.when.every ? ['timer', 'activate'] : [];
  return { hears, emits: [...emits], outputs: [...outputs] };
}

// TG-1 (owner 2026-12-18): four compatibility statuses.
//   invalid     : breaks doc 12 grammar.
//   unsupported : grammatical, but the engine cannot run it as written (compileTree reason).
//   inert       : runs, but can never change vitality, soil, the board or another tree.
//   valid       : runs and can change the game.
export const STATUSES = ['invalid', 'unsupported', 'inert', 'valid'];
export function classify(s) {
  const g = validateSentence(s);
  if (!g.ok) return { key: keyOf(s), sentence: s, grammar: false, engine: false, status: 'invalid', reason: g.errors.join('; ') };
  const c = compileTree(s);
  if (!c.ok) return { key: keyOf(s), sentence: s, grammar: true, engine: false, status: 'unsupported', reason: c.reason };
  const inert = inertReason(s);
  return { key: keyOf(s), sentence: s, grammar: true, engine: true, inert: !!inert, status: inert ? 'inert' : 'valid', reason: inert, rule: c.rule, ...roles(s) };
}

export function generate() {
  const seen = new Set(), out = [];
  let duplicates = 0;
  for (const s of enumerate()) {
    const k = keyOf(s);
    if (seen.has(k)) { duplicates++; continue; }
    seen.add(k);
    out.push(classify(s));
  }
  // Engine duplicates: different sentences that compile to the same engine rule.
  const byRule = new Map();
  for (const c of out) if (c.engine) {
    const rk = JSON.stringify(c.rule);
    if (byRule.has(rk)) c.engineTwinOf = byRule.get(rk); else byRule.set(rk, c.key);
  }
  return { candidates: out, duplicates };
}

// Controls: the 11 reaction presets as doc 12 sentences (vocab.js view).
export function controls() {
  return REACTION_PRESETS.map((p) => ({ name: p.name, rule: p.rules[0], sentence: genomeToSentences(p)[0] }));
}

export const genomeOf = (c, name = 'cand') => ({ name, ...structuredClone(GENOME_DEFAULTS), rules: [structuredClone(c.rule)] });

// Seeded sample, stable for a given seed and candidate order.
export function sample(list, n, seed) { return makeRng(seed).shuffle(list).slice(0, n); }

// Short readable form, doc 12 order.
export function show(s) {
  const w = s.when.every ? `every ${s.when.every}` : s.when.always ? 'always' : `on ${s.when.on}`;
  const c = s.condition ? s.condition.map((x) => `${x.of} reaches ${x.counter} ${x.reaches}`).join(' & ') : '—';
  const r = s.reach.roots ? 'roots' : s.reach.in ? `in ${s.reach.in}` : s.reach.event ? 'event'
    : `range ${s.reach.range}${s.reach.shape ? ' ' + s.reach.shape : ''}`;
  const f = s.filter ? `tags ${s.filter.tags.join('+')}` : '—';
  const sel = s.select ? `pick ${s.select.pick} by ${s.select.by}` : 'all';
  const amt = (a) => (typeof a === 'object' && a ? `read ${a.read} × ${a.times}` : a);
  const d = s.do.map((x) => [x.verb, x.op, x.what, x.amount !== undefined ? amt(x.amount) : '', x.to ? `to ${x.to}` : ''].filter((v) => v !== undefined && v !== '').join(' ')).join('; ');
  return `${w} | ${c} | ${r} | ${s.kind ?? 'trees'} | ${f} | ${sel} | ${d}`;
}
