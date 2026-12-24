// Tree groups (design 2026-12-25-forest-bloom-tree-groups): the group is the job.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GROUPS } from '../src/groups.js';
import { GROUP_PRESETS, REACTION_PRESETS } from '../src/presets.js';
import { makeState } from '../src/board.js';
import { CONFIG } from '../src/config.js';
import { runEconomyGame, ECONOMY_CFG } from '../src/economy-run.js';
import { BOTS } from '../src/bots.js';

const G = (n) => structuredClone(GROUP_PRESETS.find((p) => p.name === n));

test('14 trees, group read from the job', () => {
  const by = Object.fromEntries(GROUPS.map((g) => [g, GROUP_PRESETS.filter((p) => p.tags.join() === g).map((p) => p.name)]));
  assert.deepEqual(by, {
    broadleaf: ['Oak', 'Hawthorn', 'Maple'], conifer: ['Yew', 'Sequoia', 'Cypress'],
    flowering: ['Linden', 'Rowan', 'Strangler Fig'], pioneer: ['Birch', 'Aspen', 'Willow', 'Alder', 'Elder'] });
});
test('unchanged trees keep their rule', () => {
  for (const n of ['Birch', 'Aspen', 'Linden', 'Rowan', 'Willow', 'Alder', 'Elder'])
    assert.deepEqual(G(n).rules, REACTION_PRESETS.find((p) => p.name === n).rules, n);
});
test('the 11 old trees keep their life and breeding ages', () => {
  const life = ({ lifespan, breedAge, breedCooldown }) => [lifespan, breedAge, breedCooldown];
  for (const p of REACTION_PRESETS) assert.deepEqual(life(G(p.name)), life(p), p.name);
});
test('new and changed rules', () => {
  const add = (amount) => [{ verb: 'add', amount }], age = (times) => ({ read: 'target age', times });
  assert.deepEqual(G('Oak').rules, [{ when: { every: 2 }, reach: { range: 1 }, filter: { tags: ['pioneer'] }, do: add(20) }]);
  assert.deepEqual(G('Hawthorn').rules, [{ when: { on: 'activate' }, reach: { range: 1 }, filter: { tags: ['flowering'] }, do: add(20) }]);
  assert.deepEqual(G('Maple').rules, [{ when: { every: 2 }, reach: { range: 1 }, pick: 'per group', do: add(30) }]);
  assert.deepEqual(G('Yew').rules, [{ when: { every: 1 }, reach: { range: 2, shape: 'cross' }, do: add(age(3)) }]);
  assert.deepEqual(G('Sequoia').rules, [{ when: { every: 2 }, reach: { range: 0 }, do: add(age(10)) }]);
  assert.deepEqual(G('Cypress').rules, [{ when: { on: 'death' }, reach: { range: 1 }, filter: { tags: ['deadwood'] }, do: add(age(3)) }]);
  assert.deepEqual(G('Strangler Fig').rules, [{ when: { every: 2 }, reach: { range: 1 }, filter: { tags: ['broadleaf', 'conifer'] }, pick: 1,
    do: [{ verb: 'change', op: 'remove' }, ...add(age(10))] }]);
  assert.deepEqual(['Maple', 'Sequoia', 'Cypress'].map((n) => [G(n).lifespan, G(n).breedAge, G(n).breedCooldown]), [[10, 5, 3], [12, 6, 3], [12, 6, 3]]);
});
test('the set is a choice', () => {
  assert.equal(makeState(1, { ...CONFIG, presetSet: 'groups' }).pool.length, 14);
  assert.equal(makeState(1, { ...CONFIG, presetSet: 'reaction' }).pool.length, 11);
});
// Results of the untouched code at bed915a.
test('old set games are unchanged', () => {
  const cfg = { ...ECONOMY_CFG, scoring: 'd', snagRot: 2, boardSize: 8 };
  const r = (bot) => { const x = runEconomyGame(1, cfg, BOTS[bot]); return [x.finalVitality, x.births, x.hybridsPlanted]; };
  assert.deepEqual(r('farmer'), [150054.4140625, 92, 0]);
  assert.deepEqual(r('network'), [12947.5, 103, 50]);
});
