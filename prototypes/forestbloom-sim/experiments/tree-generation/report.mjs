// node report.mjs > report.txt  : counts, controls, representative and rejected sentences.
import { generate, controls, compileTree, sample, show, BOUNDS } from './lib.mjs';
import { validateSentence } from '../../src/vocab.js';

const SEED = 20261218;
const canon = (o) => JSON.stringify(o, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v));
const { candidates, duplicates } = generate();
const grammar = candidates.filter((c) => c.grammar);
const engine = grammar.filter((c) => c.engine);
const live = engine.filter((c) => !c.inert);
const unique = live.filter((c) => !c.engineTwinOf);
const p = (...a) => console.log(...a);

p(`# Tree candidate generator report (seed ${SEED})`);
p(`bounds: when ${BOUNDS.when.length} x condition ${BOUNDS.condition.length} x reach ${BOUNDS.reach.length} x target ${BOUNDS.target.length} x select ${BOUNDS.select.length} x do ${BOUNDS.do.length}`);
p(`enumerated ${candidates.length + duplicates}, duplicate sentences ${duplicates}`);
p(`grammar valid ${grammar.length}, engine supported ${engine.length}, inert ${engine.length - live.length}, live ${live.length}, live with distinct engine rule ${unique.length}`);

const tally = (list, f) => { const m = new Map(); for (const c of list) m.set(f(c), (m.get(f(c)) ?? 0) + 1); return [...m].sort((a, b) => b[1] - a[1]); };
p('\n## Engine rejections by reason');
for (const [r, n] of tally(grammar.filter((c) => !c.engine), (c) => c.reason)) p(`${String(n).padStart(6)}  ${r}`);
p('\n## Inert by reason');
for (const [r, n] of tally(engine.filter((c) => c.inert), (c) => c.reason)) p(`${String(n).padStart(6)}  ${r}`);
p('\n## Live candidates by hears -> emits');
for (const [r, n] of tally(unique, (c) => `${c.hears.join('/') || 'aura'} -> ${c.emits.join('/') || '(none)'}`)) p(`${String(n).padStart(6)}  ${r}`);

p('\n## Controls (11 reaction presets)');
for (const ctl of controls()) {
  const g = validateSentence(ctl.sentence);
  const c = compileTree(ctl.sentence);
  const same = c.ok && canon(c.rule) === canon(ctl.rule);
  const inSet = unique.some((u) => canon(u.rule) === canon(ctl.rule)) || live.some((u) => canon(u.rule) === canon(ctl.rule));
  p(`${ctl.name.padEnd(14)} grammar ${g.ok ? 'ok' : 'NO'}  engine ${c.ok ? 'ok' : 'NO ' + c.reason}  round-trip ${same ? 'same' : 'DIFF'}  in generated set ${inSet ? 'yes' : 'no'}  | ${show(ctl.sentence)}`);
}

p('\n## Representative live sentences (seeded sample of 15)');
for (const c of sample(unique, 15, SEED)) p(`  ${show(c.sentence)}   [hears ${c.hears.join('/') || 'aura'}; emits ${c.emits.join('/') || '-'}; out ${c.outputs.join('/')}]`);
p('\n## Representative engine-rejected sentences (seeded sample of 8)');
for (const c of sample(grammar.filter((x) => !x.engine), 8, SEED)) p(`  ${show(c.sentence)}\n      -> ${c.reason}`);
p('\n## Inert examples (seeded sample of 4)');
for (const c of sample(engine.filter((x) => x.inert), 4, SEED)) p(`  ${show(c.sentence)}\n      -> ${c.reason}`);

p('\n## Grammar-invalid probes (outside bounds on purpose)');
const probes = [
  { actor: 'tree', when: { every: 0 }, reach: { range: 1 }, do: [{ verb: 'add', amount: 5 }] },
  { actor: 'tree', when: { on: 'sunrise' }, reach: { range: 1 }, do: [{ verb: 'activate' }] },
  { actor: 'tree', when: { every: 2 }, reach: { range: 0, shape: 'cross' }, do: [{ verb: 'add', amount: 5 }] },
  { actor: 'tree', when: { every: 2 }, reach: { range: 1 }, then: { reach: { range: 1 } }, do: [{ verb: 'add', amount: 5 }] },
  { actor: 'tree', when: { always: true }, reach: { range: 1 }, do: [{ verb: 'modify', amount: -1 }] },
  { actor: 'tree', when: { every: 2 }, reach: { parts: [{ range: 1 }, { range: 2 }, { range: 1 }, { range: 3 }] }, do: [{ verb: 'add', amount: 5 }] },
];
for (const s of probes) p(`  ${JSON.stringify(s.when)} ${JSON.stringify(s.reach)} -> ${validateSentence(s).errors.join('; ')}`);
