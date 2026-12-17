import test from 'node:test';
import assert from 'node:assert/strict';
import { WORDS, validateSentence, genomeToSentences } from '../src/vocab.js';
import { PRESETS, REACTION_PRESETS, HAZEL } from '../src/presets.js';
import { breed } from '../src/breed.js';
import { makeRng } from '../src/rng.js';
import { CONFIG } from '../src/config.js';

test('23 words, mature merged out', () => {
  assert.equal(WORDS.length, 23);
  assert.ok(!WORDS.some((w) => w.word.startsWith('mature')));
  assert.ok(!WORDS.some((w) => ['neighbor planted', 'deadwood'].includes(w.word)));
  assert.equal(new Set(WORDS.map((w) => w.id)).size, 23);
});
test('new words FBW-19 to FBW-24, pick widened', () => {
  const st = (id) => WORDS.find((w) => w.id === id).status;
  for (const id of ['FBW-19', 'FBW-20', 'FBW-21', 'FBW-22', 'FBW-23', 'FBW-24']) assert.equal(st(id), 'new', id);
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
