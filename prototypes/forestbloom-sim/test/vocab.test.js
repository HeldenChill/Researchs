import test from 'node:test';
import assert from 'node:assert/strict';
import { WORDS, validateSentence } from '../src/vocab.js';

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
