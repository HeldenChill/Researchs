import test from 'node:test';
import assert from 'node:assert/strict';
import { covers, reachCells, reachParts, SHAPES } from '../src/reach.js';
import { makeState, inRange } from '../src/board.js';

const set = (reach, r = 3) => {
  const o = [];
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (covers(reach, dx, dy)) o.push(`${dx},${dy}`);
  return o;
};

test('shape names', () => assert.deepEqual(SHAPES, ['square', 'cross', 'diagonal']));
test('cell counts per shape', () => {
  assert.equal(set({ range: 1 }).length, 8);
  assert.equal(set({ range: 2, shape: 'cross' }).length, 8);
  assert.equal(set({ range: 2, shape: 'diagonal' }).length, 8);
  assert.equal(set({ range: 2 }).length, 24);
  assert.deepEqual(set({ range: 1, shape: 'cross' }), ['0,-1', '-1,0', '1,0', '0,1']);
  assert.deepEqual(set({ range: 1, shape: 'diagonal' }), ['-1,-1', '1,-1', '-1,1', '1,1']);
});
test('union dedupes', () => {
  assert.equal(set({ parts: [{ range: 2, shape: 'cross' }, { range: 1 }] }).length, 12);
  assert.equal(set({ parts: [{ range: 2, shape: 'cross' }, { range: 1, shape: 'diagonal' }] }).length, 12);
});
test('reachParts defaults shape to square', () => {
  assert.deepEqual(reachParts({ range: 2 }), [{ range: 2, shape: 'square' }]);
  assert.deepEqual(reachParts({ parts: [{ range: 1, shape: 'cross' }, { range: 3 }] }), [{ range: 1, shape: 'cross' }, { range: 3, shape: 'square' }]);
});
test('square matches inRange order', () => {
  const s = makeState(1);
  for (const r of [1, 2, 3]) assert.deepEqual(reachCells(s, 5, 5, { range: r }), inRange(s, 5, 5, r));
  assert.deepEqual(reachCells(s, 0, 0, { range: 1 }), inRange(s, 0, 0, 1));
});
test('self cell and roots never covered', () => {
  assert.equal(covers({ range: 3 }, 0, 0), false);
  assert.equal(covers({ roots: true }, 1, 0), false);
});

// Task 2: engine uses shapes
import { placeTree } from '../src/board.js';
import { fire, multiplier } from '../src/rules.js';
import { emit, runWaves } from '../src/waves.js';
import { CONFIG } from '../src/config.js';
import { presetByName } from '../src/presets.js';

const tree = (name, tags, rule) => ({ name, tags, lifespan: 12, breedAge: 6, breedCooldown: 3, rules: [rule] });
const oakWith = (reach) => tree('Oak', ['broadleaf'], { when: { every: 2 }, reach, filter: { tags: ['broadleaf'] }, do: [{ verb: 'add', amount: 10 }] });

test('cross Oak scores side neighbours only', () => {
  const s = makeState(1);
  const oak = placeTree(s, oakWith({ range: 1, shape: 'cross' }), 5, 5);
  placeTree(s, presetByName('Oak'), 5, 4); placeTree(s, presetByName('Oak'), 6, 6);
  fire(s, oak, 0, []);
  assert.equal(s.vitality, 10);
});
test('two-part Oak scores each neighbour once', () => {
  const s = makeState(1);
  const oak = placeTree(s, oakWith({ parts: [{ range: 2, shape: 'cross' }, { range: 1 }] }), 5, 5);
  placeTree(s, presetByName('Oak'), 5, 4);
  fire(s, oak, 0, []);
  assert.equal(s.vitality, 10);
});
test('diagonal Birch boosts corner only', () => {
  const s = makeState(1);
  placeTree(s, tree('Birch', ['broadleaf'], { when: { always: true }, reach: { range: 1, shape: 'diagonal' }, do: [{ verb: 'boost', amount: 0.5 }] }), 5, 5);
  const corner = placeTree(s, presetByName('Oak'), 6, 6), side = placeTree(s, presetByName('Oak'), 6, 5);
  assert.equal(multiplier(s, corner), 1.5);
  assert.equal(multiplier(s, side), 1);
});
test('shaped tree still hears on its own cell', () => {
  const heard = (x, y) => {
    const s = makeState(1, { ...CONFIG, chainMode: 'waves' });
    const l = placeTree(s, tree('L', ['conifer'], { when: { on: 'death' }, reach: { range: 1, shape: 'diagonal' }, do: [{ verb: 'add', amount: 10 }] }), 5, 5);
    emit(s, 'death', null, null, { x, y });
    runWaves(s, []);
    return s.chainLog.filter((e) => e.listenerId === l.id).length;
  };
  assert.equal(heard(5, 5), 1);
  assert.equal(heard(6, 6), 1);
  assert.equal(heard(6, 5), 0);
});

// Task 3: breeding and shape mutation
import { breed, MUTATION_LISTS } from '../src/breed.js';
import { REACTION_PRESETS } from '../src/presets.js';
import { makeRng } from '../src/rng.js';
import { createHash } from 'node:crypto';

const children = (n, seed, cfg) => {
  const rng = makeRng(seed), p = REACTION_PRESETS, out = [];
  for (let i = 0; i < n; i++) out.push(breed(p[i % p.length], p[(i * 5 + 2) % p.length], rng, { ...CONFIG, mutationChance: 1, ...cfg }));
  return out;
};
test('off: same children as before', () => {
  assert.equal(CONFIG.shapeMutation, false);
  // Hash captured on breed.js before the shape change (commit after Task 2), seed 11, 500 children.
  assert.equal(createHash('sha1').update(JSON.stringify(children(500, 11, {}))).digest('hex'), 'ee46f86f56cd60ac3693f5cbb71abe997890bef1');
});
test('on: shapes and parts appear, never more than 3 parts', () => {
  assert.deepEqual(MUTATION_LISTS.shape, ['square', 'cross', 'diagonal']);
  // Shapes step one place per mutation (square to cross to diagonal), so diagonal needs a second generation.
  const gen1 = children(2000, 3, { shapeMutation: true });
  const rng = makeRng(4);
  const gen2 = gen1.map((c, i) => breed(c, gen1[(i * 7 + 1) % gen1.length], rng, { ...CONFIG, mutationChance: 1, shapeMutation: true }));
  const parts = [...gen1, ...gen2].map((c) => reachParts(c.rules[0].reach));
  assert.ok(parts.some((ps) => ps.some((q) => q.shape === 'cross')));
  assert.ok(parts.some((ps) => ps.some((q) => q.shape === 'diagonal')));
  assert.ok(parts.some((ps) => ps.length === 2));
  assert.ok(parts.every((ps) => ps.length <= 3));
});
test('child copies a shaped reach whole', () => {
  const reach = { parts: [{ range: 2, shape: 'cross' }, { range: 1, shape: 'diagonal' }] };
  const a = oakWith(reach);
  for (let seed = 1; seed <= 20; seed++) assert.deepEqual(breed(a, a, makeRng(seed), { ...CONFIG, mutationChance: 0 }).rules[0].reach, reach);
});

test('always tree with roots reach keeps its old range-1 aura', () => {
  const s = makeState(1);
  placeTree(s, tree('Birch', ['broadleaf'], { when: { always: true }, reach: { roots: true }, do: [{ verb: 'boost', amount: 0.5 }] }), 5, 5);
  const n = placeTree(s, presetByName('Oak'), 6, 6);
  assert.equal(multiplier(s, n), 1.5);
});
