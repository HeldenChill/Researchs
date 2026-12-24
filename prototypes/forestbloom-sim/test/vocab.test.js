import test from 'node:test';
import assert from 'node:assert/strict';
import { WORDS, validateSentence, genomeToSentences, ruleToSentence, WORLD_SENTENCES, PLAYER_SENTENCES, LAWS } from '../src/vocab.js';
import { PRESETS, REACTION_PRESETS, GROUP_PRESETS, HAZEL } from '../src/presets.js';
import { breed } from '../src/breed.js';
import { makeRng } from '../src/rng.js';
import { CONFIG } from '../src/config.js';

test('24 words, mature merged out', () => {
  assert.equal(WORDS.length, 24);
  assert.ok(!WORDS.some((w) => w.word.startsWith('mature')));
  assert.ok(!WORDS.some((w) => ['neighbor planted', 'deadwood'].includes(w.word)));
  assert.equal(new Set(WORDS.map((w) => w.id)).size, 24);
});
test('new words FBW-19 to FBW-25, pick widened', () => {
  const st = (id) => WORDS.find((w) => w.id === id).status;
  for (const id of ['FBW-19', 'FBW-20', 'FBW-21', 'FBW-22', 'FBW-23', 'FBW-24', 'FBW-25']) assert.equal(st(id), 'new', id);
  assert.equal(st('FBW-11'), 'widened');
});
const oak = { actor: 'tree', when: { every: 2 }, reach: { range: 1 }, kind: 'trees',
  filter: { tags: ['broadleaf'] }, do: [{ verb: 'add', amount: 10 }] };
test('valid Oak sentence', () => assert.deepEqual(validateSentence(oak), { ok: true, errors: [] }));
test('unknown keys and values rejected', () => {
  assert.equal(validateSentence({ ...oak, evry: 2 }).ok, false);
  assert.equal(validateSentence({ ...oak, do: [{ verb: 'grow' }] }).ok, false);
  assert.equal(validateSentence({ ...oak, when: { on: 'neighbor planted' } }).ok, false);
  assert.equal(validateSentence({ ...oak, do: [{ verb: 'change' }] }).ok, false);
  assert.equal(validateSentence({ ...oak, do: [{ verb: 'modify', what: 'colour' }] }).ok, false);
});
test('then only in world sentences', () => {
  const t = { reach: { range: 1 }, kind: 'trees' };
  assert.equal(validateSentence({ ...oak, then: t }).ok, false);
  assert.equal(validateSentence({ ...oak, actor: 'world', reach: { in: ['board'] }, then: t }).ok, true);
});
test('every N at least 1', () => {
  assert.equal(validateSentence({ ...oak, when: { every: 0 } }).ok, false);
  assert.equal(validateSentence({ ...oak, when: { every: -1 } }).ok, false);
});
test('player end season has no step', () => {
  assert.equal(validateSentence({ actor: 'player', when: { on: 'choose' }, reach: { range: 0 }, do: [] }).ok, true);
  assert.equal(validateSentence({ ...oak, do: [] }).ok, false);
});

// Task 3: engine genome to sentence translator
test('all presets translate and validate', () => {
  for (const g of [...PRESETS, ...REACTION_PRESETS, HAZEL])
    for (const s of genomeToSentences(g)) assert.deepEqual(validateSentence(s).errors, [], g.name);
});
test('design section 5 spot checks', () => {
  const by = (n) => genomeToSentences(REACTION_PRESETS.find((g) => g.name === n))[0];
  assert.deepEqual(by('Aspen').when, { on: 'planted' });
  assert.equal(by('Rowan').kind, 'snags');
  assert.equal(by('Rowan').filter, undefined);
  assert.deepEqual(by('Linden').select, { pick: 1, by: 'oldest' });
  assert.ok(!by('Linden').do.some((d) => d.to === 'lifespan'));
  assert.deepEqual(by('Strangler Fig').select, { pick: 1, by: 'random' });
  assert.deepEqual(by('Yew').condition, [{ of: 'self', counter: 'age', reaches: 4 }]);
  assert.equal(by('Alder').kind, 'cells');
});
test('only a tree that gives nothing but soil looks at cells', () => {
  const kind = (...steps) => ruleToSentence({ when: { every: 2 }, reach: { range: 1 }, do: steps }).kind;
  const soil = { verb: 'add', amount: 1, to: 'soil' }, points = { verb: 'add', amount: 20 };
  assert.deepEqual([kind(soil), kind(points, soil), kind(soil, points)], ['cells', 'trees', 'trees']);
});
test('translator does not mutate input', () => {
  const g = structuredClone(REACTION_PRESETS);
  for (const x of g) genomeToSentences(x);
  assert.deepEqual(g, REACTION_PRESETS);
});
test('every bred child validates', () => {
  const rng = makeRng(7);
  const pool = REACTION_PRESETS;
  for (let i = 0; i < 2000; i++) {
    const a = pool[i % pool.length], b = pool[(i * 7 + 3) % pool.length];
    const c = breed(a, b, rng, { ...CONFIG, mutationChance: 1 });
    for (const s of genomeToSentences(c)) assert.deepEqual(validateSentence(s).errors, [], JSON.stringify(c.rules));
  }
});

// Task 4: world and player sentences as data
test('14 world, 3 player, 19 laws, all valid', () => {
  assert.deepEqual(WORLD_SENTENCES.map((s) => s.id), Array.from({ length: 14 }, (_, i) => `W${i + 1}`));
  assert.deepEqual(PLAYER_SENTENCES.map((s) => s.id), ['P1', 'P2', 'P3']);
  assert.deepEqual(LAWS.map((l) => l.id), Array.from({ length: 19 }, (_, i) => `L${i + 1}`));
  for (const s of [...WORLD_SENTENCES, ...PLAYER_SENTENCES]) assert.deepEqual(validateSentence(s).errors, [], s.id);
});
test('only W4 uses then', () => {
  assert.deepEqual(WORLD_SENTENCES.filter((s) => s.then).map((s) => s.id), ['W4']);
});
test('only W7, and Walnut and Fig of the group set, take years of life', () => {
  const trees = [...REACTION_PRESETS.map((g) => [g, 'old']), ...GROUP_PRESETS.map((g) => [g, 'group'])].flatMap(([g, set]) => genomeToSentences(g).map((s) => ({ ...s, id: `${set} ${g.name}` })));
  const all = [...WORLD_SENTENCES, ...PLAYER_SENTENCES, ...trees];
  const hits = all.filter((s) => s.do.some((d) => d.to === 'lifespan')).map((s) => s.id);
  assert.deepEqual(hits, ['W7', 'group Walnut', 'group Strangler Fig']);
});
test('every sentence names the code it replaces', () => {
  for (const s of [...WORLD_SENTENCES, ...PLAYER_SENTENCES]) assert.match(s.replaces, /src\/\w+\.js/, s.id);
});
test('every word is used by at least one sentence', () => {
  const all = [...WORLD_SENTENCES, ...PLAYER_SENTENCES, ...[...REACTION_PRESETS, ...GROUP_PRESETS].flatMap(genomeToSentences)];
  const steps = all.flatMap((s) => s.do);
  const reaches = all.flatMap((s) => [s.reach, s.then?.reach].filter(Boolean));
  const isRead = (a) => a && typeof a === 'object' && !Array.isArray(a) && 'read' in a;
  const used = {
    'FBW-6': all.some((s) => 'every' in s.when), 'FBW-7': all.some((s) => s.when.always),
    'FBW-18': all.some((s) => 'on' in s.when), 'FBW-19': all.some((s) => s.condition?.length),
    'FBW-8': reaches.some((r) => 'range' in r), 'FBW-9': reaches.some((r) => r.roots),
    'FBW-20': reaches.some((r) => r.in), 'FBW-21': reaches.some((r) => r.event),
    'FBW-22': all.some((s) => s.kind), 'FBW-10': all.some((s) => s.filter || s.then?.filter),
    'FBW-11': all.some((s) => s.select?.pick), 'FBW-25': all.some((s) => s.select?.onePer),
    'FBW-1': steps.some((d) => d.verb === 'add'), 'FBW-2': steps.some((d) => d.verb === 'boost'),
    'FBW-3': steps.some((d) => d.verb === 'change'), 'FBW-13': steps.some((d) => d.op === 'remove'),
    'FBW-12': steps.some((d) => d.op === 'create child'), 'FBW-23': steps.some((d) => d.op === 'create copy'),
    'FBW-4': steps.some((d) => d.verb === 'activate'), 'FBW-5': steps.some((d) => d.verb === 'modify'),
    'FBW-14': steps.some((d) => d.what === 'timer'), 'FBW-24': steps.some((d) => d.what === 'tags'),
    'FBW-15': steps.some((d) => isRead(d.amount)) || all.some((s) => s.condition?.some((c) => isRead(c.reaches))),
    'FBW-17': steps.some((d) => d.to),
  };
  assert.deepEqual(WORDS.filter((w) => !used[w.id]).map((w) => w.id), []);
});

// Reach shapes (design 2026-12-17-forest-bloom-reach-shapes)
test('shape limits', () => {
  const s = (reach) => validateSentence({ ...oak, reach }).ok;
  assert.equal(s({ range: 2, shape: 'cross' }), true);
  assert.equal(s({ parts: [{ range: 2, shape: 'cross' }, { range: 1, shape: 'diagonal' }] }), true);
  assert.equal(s({ range: 0, shape: 'cross' }), false);
  assert.equal(s({ range: 'all', shape: 'square' }), false);
  assert.equal(s({ range: 1, shape: 'star' }), false);
  assert.equal(s({ parts: [] }), false);
  assert.equal(s({ parts: [{ range: 1 }, { range: 1 }, { range: 1 }, { range: 1 }] }), false);
  assert.equal(s({ roots: true, shape: 'cross' }), false);
});
test('L13 joins reach parts', () => {
  assert.equal(LAWS[12].text, 'The parts of a reach add up; a cell counts once.');
});
test('shaped bred children validate', () => {
  const rng = makeRng(9);
  for (let i = 0; i < 2000; i++) {
    const a = REACTION_PRESETS[i % 11], b = REACTION_PRESETS[(i * 3 + 1) % 11];
    const c = breed(a, b, rng, { ...CONFIG, mutationChance: 1, shapeMutation: true });
    const d = breed(c, c, rng, { ...CONFIG, mutationChance: 1, shapeMutation: true });
    for (const s of genomeToSentences(d)) {
      assert.deepEqual(validateSentence(s).errors, [], JSON.stringify(d.rules[0].reach));
      assert.deepEqual(s.reach, d.rules[0].reach); // translator keeps shape and parts
    }
  }
});

// Group set (design 2026-12-25-forest-bloom-tree-groups)
test('group set sentences', () => {
  const by = (n) => genomeToSentences(GROUP_PRESETS.find((g) => g.name === n))[0];
  for (const g of GROUP_PRESETS) assert.deepEqual(validateSentence(genomeToSentences(g)[0]).errors, [], g.name);
  assert.deepEqual(by('Maple').select, { onePer: 'group', by: 'oldest' });
  assert.deepEqual(by('Sequoia').reach, { range: 0 });
  assert.equal(by('Cypress').kind, 'trees');
  assert.deepEqual(by('Cypress').when, { on: 'birth' });
  assert.deepEqual(ruleToSentence({ when: { on: 'death' }, reach: { range: 1 }, filter: { tags: ['deadwood'] }, do: [{ verb: 'add', amount: { read: 'target age', times: 3 } }] }).do[0].amount, { read: 'target.lived', times: 3 });
  assert.deepEqual(by('Yew').do[0].amount, { read: 'target.age', times: 3 });
  assert.equal(validateSentence({ ...oak, select: { onePer: 'tree', by: 'oldest' } }).ok, false);
  assert.equal(validateSentence({ ...oak, select: { onePer: 'group', pick: 1, by: 'oldest' } }).ok, false);
});
