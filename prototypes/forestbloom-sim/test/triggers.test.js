import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { TRIGGERS, breed, mutate } from '../src/breed.js';
import { presetByName } from '../src/presets.js';
import { makeRng } from '../src/rng.js';

const deathTree = () => ({ name: 'D', tags: ['conifer'], lifespan: 12, breedAge: 6, breedCooldown: 3,
  rules: [{ when: { on: 'death' }, reach: { range: 1 }, do: [{ verb: 'add', amount: 10 }] }] });

test('config defaults', () => {
  assert.equal(CONFIG.chainMode, 'queue');
  assert.equal(CONFIG.waveCap, 200);
});
test('TRIGGERS is the first batch', () => {
  assert.deepEqual(TRIGGERS, ['neighbor planted', 'activate', 'death', 'birth', 'remove']);
});
test('breed keeps an on trigger', () => {
  const a = deathTree(), b = presetByName('Oak');
  for (let seed = 1; seed <= 50; seed++) {
    const c = breed(a, b, makeRng(seed), { mutationChance: 0 });
    const w = c.rules[0].when;
    assert.ok(JSON.stringify(w) === JSON.stringify(a.rules[0].when) || JSON.stringify(w) === JSON.stringify(b.rules[0].when), JSON.stringify(w));
  }
});
test('mutate steps an on trigger', () => {
  const rng = { next: () => 0.4, pick: (arr) => (arr.includes('on') ? 'on' : arr[0]) };
  const g = mutate(deathTree(), rng);
  assert.ok(['activate', 'birth'].includes(g.rules[0].when.on), g.rules[0].when.on);
});
