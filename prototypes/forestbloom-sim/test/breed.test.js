import test from 'node:test';
import assert from 'node:assert/strict';
import { breed, mutate } from '../src/breed.js';
import { presetByName } from '../src/presets.js';
import { makeRng } from '../src/rng.js';
import { CONFIG } from '../src/config.js';

test('child parts each come from a parent and the child is valid', () => {
  const rng = makeRng(3);
  for (let i = 0; i < 200; i++) {
    const c = breed(presetByName('Linden'), presetByName('Birch'), rng, { ...CONFIG, mutationChance: 0 });
    const r = c.rules[0], v = r.do[0].verb;
    assert.equal(['boost', 'modify'].includes(v) ? !!r.when.always : !!r.when.every, true);
    assert.ok([8, 4].includes(c.lifespan));
  }
});
test('mutation stays inside the lists', () => {
  const rng = makeRng(5);
  let g = presetByName('Oak');
  for (let i = 0; i < 500; i++) g = mutate(g, rng);
  assert.ok([4, 6, 8, 10, 12].includes(g.lifespan));
  assert.ok([1, 2, 3, 4].includes(g.rules[0].when.every));
  assert.equal(new Set(g.tags).size, g.tags.length);
});
test('gen counts up', () => {
  const rng = makeRng(1);
  const c1 = breed(presetByName('Linden'), presetByName('Rowan'), rng, CONFIG);
  const c2 = breed(c1, presetByName('Rowan'), rng, CONFIG);
  assert.equal(c2.lineage.gen, 2);
});
