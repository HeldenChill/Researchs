// The example boards of the explainer, played by the simulator. Run: node --test test/today.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { chain, strangle, onePerGroup, children, births, GROUPS_OF } from '../src/today.mjs';

test('the fourteen trees stand in four groups', () => {
  assert.deepEqual(GROUPS_OF.map(([g, names]) => [g, names.length]), [['broadleaf', 3], ['conifer', 3], ['flowering', 3], ['pioneer', 5]]);
});

// Planted Oak 20 + old Oak 20 + Fig (10 years x 10 = 100, plus Rowan's 20, x 1.5 from a Birch = 180) + Linden 27 (Cypress: (5+4) x 3)
// + Maple 90 + Yew 33 (5x3 + 2x3 + 4x3) = 370. Aspen woke them all and has the same Birch beside it: x 1.5 = 555.
test('hero board: one planting, three waves, 555', () => {
  const { acts, vitality } = chain();
  const act = (name, i = 0) => acts.filter((a) => a.name === name)[i];
  assert.equal(vitality, 555);
  assert.equal(acts.length, 9);
  assert.equal(act('Aspen').wave, 1);
  assert.equal(act('Aspen').own, 1.5);
  assert.equal(act('Strangler Fig').value, 180);
  assert.deepEqual(act('Strangler Fig').targets, [[1, 0]]); // the old Oak
  assert.deepEqual(act('Linden').targets, [[3, 2]]); // the Maple
  assert.equal(act('Rowan').wave, 3);
  assert.equal(act('Cypress').wave, 3);
  assert.equal(act('Cypress').value, 27);
  assert.equal(Math.max(...acts.map((a) => a.wave)), 3);
});
test('planted where nobody hears it: nothing', () => assert.equal(chain([5, 3]).vitality, 0));

// The Fig acts at year ends 2 and 4 on the Oak (12 years, 6 at the start): 7 x 10, then 9 x 10. Two plus two years off leaves 8, the Oak is 9.
test('a Fig takes two years at a time, and the dead host feeds the soil', () => {
  const { acts, soil } = strangle();
  assert.deepEqual(acts.map((a) => [a.year, a.age, a.points, a.died]), [[2, 7, 70, false], [4, 9, 90, true]]);
  assert.equal(soil, 9);
});

test('one per group: the oldest of each group, 30 each', () => {
  const { picked, total } = onePerGroup();
  assert.deepEqual(picked, ['Hawthorn', 'Yew', 'Rowan', 'Aspen']);
  assert.equal(total, 120);
});

test('Oak and Aspen have two bodies', () => {
  const [oak, aspen] = children('Oak', 'Aspen').map((c) => c.genome);
  assert.deepEqual(oak.rules[0], { when: { every: 2 }, reach: { range: 1 }, filter: { tags: ['pioneer'] },
    do: [{ verb: 'add', amount: 20 }, { verb: 'activate' }, { verb: 'add', amount: -1, to: 'lifespan' }] });
  assert.deepEqual([oak.tags[0], oak.lifespan], ['broadleaf', 12]);
  assert.deepEqual(aspen.rules[0], { when: { on: 'neighbor planted' }, reach: { roots: true }, do: [{ verb: 'activate' }, { verb: 'add', amount: 10 }] });
  assert.deepEqual([aspen.tags[0], aspen.lifespan], ['pioneer', 8]);
});

// A birth costs a tenth of the whole life: Oak 12 pays 1.2, Aspen 8 pays 0.8. An Oak of 11 would die of it.
test('a birth costs both parents', () => {
  const { grown, tooOld, forced } = births();
  assert.equal(grown.born, 1);
  assert.deepEqual(grown.paid.map((p) => [p.name, p.years]), [['Oak', 1.2], ['Aspen', 0.8]]);
  assert.deepEqual([tooOld.born, tooOld.age], [0, 11]);
  assert.equal(forced.born, 1);
  assert.deepEqual(forced.paid.map((p) => [p.name, p.years]), [['Linden', 0.8], ['Birch', 0.4]]);
});
