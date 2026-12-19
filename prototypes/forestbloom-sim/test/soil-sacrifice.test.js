// Experimental removal bonus. Each eligible genome specifies a factor, minAge and optional maxAge.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeState, placeTree } from '../src/board.js';
import { CONFIG } from '../src/config.js';
import { runSeason, ageAndBlight } from '../src/season.js';
import { breed } from '../src/breed.js';
import { makeRng } from '../src/rng.js';

const FLAT = { type: 'uniform', m0: 1, p: 0 };
const v1 = (extra = {}) => makeState(1, { ...CONFIG, chainMode: 'waves', scoring: 'd', soilModel: 'v1', soilMap: FLAT, ...extra });
const p = (s, x = 5, y = 5) => s.cells.get(`${x},${y}`).p;
const tree = (extra = {}) => ({ name: 'S', tags: ['S'], lifespan: 8, breedAge: 99, breedCooldown: 3, legacy: 8, rules: [], ...extra });
const GIFT = { sacrifice: { factor: 1.5, minAge: 4 } };
const remover = (tag = 'S') => ({ name: 'X', tags: ['X'], lifespan: 99, breedAge: 99, breedCooldown: 3, legacy: 0,
  rules: [{ when: { every: 1 }, reach: { range: 1 }, filter: { tags: [tag] }, do: [{ verb: 'change', op: 'remove' }] }] });
const cut = (genome, age, cfg) => { const s = v1(cfg); placeTree(s, genome, 5, 5, { age }); placeTree(s, remover(), 5, 6); runSeason(s, null); return s; };

test('direct removal of an eligible tree pays factor x legacy, in place of the early yield', () => {
  assert.equal(p(cut(tree(GIFT), 4)), 12);
  assert.equal(p(cut(tree(GIFT), 6)), 12);
  assert.equal(cut(tree(GIFT), 4).stats.soil.sacrifices, 1);
});
test('each species pays its sacrifice bonus only inside its inclusive age window', () => {
  const early = tree({ name: 'Early', sacrifice: { factor: 1.5, minAge: 3, maxAge: 4 } });
  const late = tree({ name: 'Late', sacrifice: { factor: 1.25, minAge: 5, maxAge: 6 } });
  for (const [species, age, amount, count] of [
    [early, 2, 1, 0], [early, 3, 12, 1], [early, 4, 12, 1], [early, 5, 2.5, 0],
    [late, 4, 2, 0], [late, 5, 10, 1], [late, 6, 10, 1], [late, 7, 7, 0],
  ]) {
    const s = cut(species, age);
    assert.deepEqual([p(s), s.stats.soil.sacrifices], [amount, count], `${species.name} at age ${age}`);
  }
});
test('ordinary trees and trees under minAge keep the old schedule', () => {
  assert.equal(p(cut(tree(), 4)), 2);           // 8 x 4/8 x 0.5
  assert.equal(p(cut(tree(), 6)), 6);           // counts as old
  assert.equal(p(cut(tree(GIFT), 2)), 1);       // 8 x 2/8 x 0.5
  assert.equal(cut(tree(GIFT), 2).stats.soil.sacrifices, 0);
});
test('two removers, one deposit; later snag clearing adds nothing', () => {
  const s = v1();
  placeTree(s, tree(GIFT), 5, 5, { age: 4 }); placeTree(s, remover(), 5, 6); placeTree(s, remover(), 5, 4); placeTree(s, remover('deadwood'), 4, 5);
  for (let i = 0; i < 3; i++) runSeason(s, null);
  assert.equal(p(s), 12);
  assert.equal(s.stats.soil.deaths, 1);
  assert.equal(s.cells.get('5,5').snag, null);
});
test('natural death and blight death give no bonus', () => {
  const a = v1(); placeTree(a, tree(GIFT), 5, 5, { age: 7 }); ageAndBlight(a);
  assert.equal(p(a), 8);
  const b = v1(); b.cells.get('5,6').snag = { tags: ['deadwood', 'blight', 'S'], blight: true };
  placeTree(b, tree(GIFT), 5, 5, { age: 4 }); ageAndBlight(b); // age 5, young: 8 x 5/8 x 0.5
  assert.equal(p(b), 2.5);
  assert.equal(a.stats.soil.sacrifices + b.stats.soil.sacrifices, 0);
});
test('secondary blight from a sacrifice pays the neighbour by the old schedule', () => {
  const s = v1();
  placeTree(s, tree(GIFT), 5, 5, { age: 4 }); placeTree(s, tree(GIFT), 4, 4, { age: 3 }); placeTree(s, remover(), 6, 6); // remover touches only 5,5
  runSeason(s, null);
  assert.equal(p(s), 12);
  assert.equal(p(s, 4, 4), 2); // age 4 at the blight step: 8 x 4/8 x 0.5
  assert.equal(s.stats.soil.sacrifices, 1);
});
test('a replanted tree must reach minAge again; an ordinary replant never inherits the bonus', () => {
  const s = v1({ snagRot: 1 });
  placeTree(s, remover(), 5, 6);
  placeTree(s, tree(GIFT), 5, 5, { age: 4 }); runSeason(s, null);
  const after = p(s); assert.equal(after, 12);
  for (let i = 0; i < 3; i++) { placeTree(s, tree(GIFT), 5, 5); runSeason(s, null); } // removed at age 0 each time
  assert.equal(p(s), after);
  placeTree(s, tree(), 5, 5, { age: 4 }); runSeason(s, null);
  assert.equal(p(s), after + 2);
  assert.equal(s.stats.soil.sacrifices, 1);
});
test('bred children carry the flag with the legacy parent and cost no extra random draw', () => {
  const rule = { when: { every: 1 }, reach: { range: 1 }, do: [{ verb: 'add', amount: 10 }] };
  const plain = tree({ rules: [rule] }), gift = tree({ ...GIFT, rules: [rule] }), r1 = makeRng(4), r2 = makeRng(4);
  assert.deepEqual(breed(gift, gift, r1, CONFIG).sacrifice, GIFT.sacrifice);
  assert.equal('sacrifice' in breed(plain, plain, r2, CONFIG), false);
  assert.equal(r1.state(), r2.state());
});

// Pass 2 timing comparison. The default charges only Mc available at firing.
test('same-wave conversion survives to score next season unless replaying legacy timing', () => {
  const run = (extra, initialMc = 0) => {
    const s = v1({ soilDelta: 0.5, ...extra });
    s.cells.get('2,2').p = 2;
    s.cells.get('2,2').mc = initialMc;
    placeTree(s, { ...tree(), name: 'A', tags: ['A'], lifespan: 99, rules: [{ when: { every: 1 }, reach: { range: 1 }, filter: { tags: ['Z'] }, do: [{ verb: 'add', amount: 10 }] }] }, 2, 2);
    placeTree(s, { ...tree(), tags: ['Z'], lifespan: 99 }, 3, 2);
    placeTree(s, { ...tree(), tags: ['K'], lifespan: 99, rules: [{ when: { every: 1 }, reach: { range: 1 }, filter: { tags: ['A'] }, do: [{ verb: 'convert', amount: 2 }] }] }, 2, 1);
    runSeason(s, null);
    const firstCharge = s.stats.soil.depleted;
    runSeason(s, null);
    return [firstCharge, s.vitality, s.cells.get('2,2').mc];
  };
  assert.deepEqual(run({}), [0, 25, 0]);
  assert.deepEqual(run({}, 0.25), [0.25, 27.5, 0]);
  assert.deepEqual(run({ soilChargeCaptured: false }), [0.5, 20, 0]);
});
