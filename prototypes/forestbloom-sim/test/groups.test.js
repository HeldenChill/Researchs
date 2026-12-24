// Tree groups (design 2026-12-25-forest-bloom-tree-groups): the group is the job.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GROUPS } from '../src/groups.js';
import { GROUP_PRESETS, REACTION_PRESETS } from '../src/presets.js';
import { makeState, placeTree } from '../src/board.js';
import { selectTargets } from '../src/rules.js';
import { placeStep, endSeason } from '../src/economy.js';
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

// One per group, and the years a dead tree lived. List entry: name, x, y, age, due (fires at this season end).
const CFG = { ...CONFIG, boardSize: 6, chainMode: 'waves', scoring: 'd', seasonMode: 'multi', presetSet: 'groups', mutationChance: 0 };
const board = (list) => {
  const s = makeState(1, CFG);
  for (const [n, x, y, age = 0, due = false] of list) placeTree(s, G(n), x, y, { age, countdown: [due ? 1 : 9] });
  return s;
};
const year = (list) => { const s = board(list); endSeason(s); return s; };
const picks = (list) => { const s = board(list); return selectTargets(s, s.trees[0], s.trees[0].genome.rules[0]).map((c) => c.tree.genome.name); };
const names = (s) => s.trees.map((t) => t.genome.name);
const snag = (s, at) => s.cells.get(at).snag;

test('Maple counts one tree per group, the oldest', () => {
  const list = [['Maple', 2, 2, 0, true], ['Aspen', 1, 1, 1], ['Alder', 2, 1, 3], ['Oak', 3, 1, 2], ['Sequoia', 1, 2, 4], ['Rowan', 1, 3, 1]];
  assert.deepEqual(picks(list), ['Alder', 'Oak', 'Sequoia', 'Rowan']);
  assert.equal(year(list).vitality, 120);
});
test('Maple, equal age: the tree planted first', () => {
  const list = [['Maple', 2, 2, 0, true], ['Alder', 3, 3, 2], ['Aspen', 1, 1, 2]];
  assert.deepEqual(picks(list), ['Alder']);
  assert.equal(year(list).vitality, 30);
});
test('Maple alone scores nothing', () => assert.equal(year([['Maple', 2, 2, 0, true]]).vitality, 0));
test('Sequoia scores its own age', () => assert.equal(year([['Sequoia', 2, 2, 7, true]]).vitality, 70));
test('Yew scores the age of trees in its cross', () => {
  assert.equal(year([['Yew', 2, 2, 1, true], ['Oak', 4, 2, 5], ['Oak', 3, 3, 5]]).vitality, 15);
});
test('Cypress scores the years a killed tree lived', () => {
  const s = year([['Strangler Fig', 2, 2, 0, true], ['Sequoia', 3, 2, 6], ['Cypress', 4, 2]]);
  assert.equal(s.vitality, 78); // Fig 60, Cypress 18
  assert.equal(snag(s, '3,2').lived, 6);
});
test('Cypress still scores when Rowan clears the same tree', () => {
  const s = year([['Strangler Fig', 2, 2, 0, true], ['Sequoia', 3, 2, 6], ['Cypress', 4, 2], ['Rowan', 3, 3]]);
  assert.equal(s.vitality, 98); // Fig 60, Cypress 18, Rowan 20
  assert.equal(snag(s, '3,2'), null);
});
test('Cypress scores a tree that died of old age', () => {
  const s = year([['Oak', 2, 2, 11], ['Cypress', 3, 2]]);
  assert.equal(s.vitality, 36);
  assert.equal(snag(s, '2,2').lived, 12);
});
test('a tree lost to blight remembers its years too', () => {
  const s = board([['Oak', 2, 2, 3]]);
  s.cells.get('1,2').snag = { tags: ['deadwood', 'blight', 'broadleaf'], blight: true, lived: 5 };
  endSeason(s);
  assert.equal(snag(s, '2,2').lived, 4);
});
test('Figs spare each other', () => {
  assert.equal(year([['Strangler Fig', 2, 2, 3, true], ['Strangler Fig', 3, 2, 3, true], ['Birch', 3, 3]]).trees.length, 3);
});
test('blight stays in the group of the victim', () => {
  const s = year([['Strangler Fig', 2, 2, 0, true], ['Oak', 3, 2, 3], ['Maple', 4, 2, 3], ['Birch', 4, 3]]);
  assert.deepEqual(names(s), ['Strangler Fig', 'Birch']);
  assert.equal(s.vitality, 30);
});
test('Hawthorn counts Flowering, Oak counts Pioneers', () => {
  const s = board([['Aspen', 1, 1], ['Hawthorn', 2, 1], ['Linden', 3, 1], ['Rowan', 3, 2], ['Oak', 0, 1]]);
  assert.equal(placeStep(s, G('Willow'), 0, 0), 80);
  const made = Object.fromEntries(s.chainLog.map((e) => [e.name, e.base]));
  assert.equal(made.Oak, 40); assert.equal(made.Hawthorn, 40);
});
test('the old set stores nothing new in a dead tree', () => {
  const s = makeState(1, { ...CFG, presetSet: 'reaction' });
  placeTree(s, structuredClone(REACTION_PRESETS[0]), 2, 2, { age: 11, countdown: [9] });
  endSeason(s);
  assert.ok(snag(s, '2,2')); assert.ok(!('lived' in snag(s, '2,2')));
});

// "pick N by oldest" outside breeding (2026-12-25): the chooser is a word of the rule, `by`.
const pickRule = (by, filter) => ({ when: { every: 2 }, reach: { range: 1 }, ...(filter && { filter }), pick: 1, ...(by && { by }), do: [{ verb: 'change', op: 'remove' }] });
test('pick 1 by oldest takes the oldest tree, equal age the one planted first, and draws no luck', () => {
  const s = board([['Strangler Fig', 2, 2], ['Oak', 1, 1, 3], ['Maple', 3, 2, 7], ['Yew', 3, 3, 7], ['Oak', 1, 2, 5]]);
  s.rng.shuffle = () => assert.fail('random pick');
  for (let i = 0; i < 5; i++) assert.deepEqual(selectTargets(s, s.trees[0], pickRule('oldest', { tags: ['broadleaf', 'conifer'] })).map((c) => c.tree.genome.name), ['Maple']);
});
test('pick 1 by oldest among dead trees takes the one that lived longest', () => {
  const s = board([['Rowan', 2, 2]]);
  s.cells.get('1,1').snag = { tags: ['deadwood'], lived: 2 }; s.cells.get('3,3').snag = { tags: ['deadwood'], lived: 9 };
  assert.deepEqual(selectTargets(s, s.trees[0], pickRule('oldest', { tags: ['deadwood'] })).map((c) => `${c.x},${c.y}`), ['3,3']);
});
