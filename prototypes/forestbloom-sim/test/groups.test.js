// Tree groups (design 2026-12-25-forest-bloom-tree-groups): the group is the job.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GROUPS, groupOf } from '../src/groups.js';
import { ruleToSentence, validateSentence } from '../src/vocab.js';
import { GROUP_PRESETS, REACTION_PRESETS } from '../src/presets.js';
import { canPlace, makeState, placeTree } from '../src/board.js';
import { selectTargets } from '../src/rules.js';
import { placeStep, endSeason } from '../src/economy.js';
import { breed } from '../src/breed.js';
import { makeRng } from '../src/rng.js';
import { CONFIG } from '../src/config.js';
import { runEconomyGame, ECONOMY_CFG } from '../src/economy-run.js';
import { BOTS } from '../src/bots.js';
import { pace } from '../paced.mjs';
import { oldLinden } from './fixtures/old-linden.js';

const G = (n) => (n === 'old Linden' ? oldLinden() : structuredClone(GROUP_PRESETS.find((p) => p.name === n))), WALNUT = G('Walnut');

test('14 trees, group read from the job', () => {
  const by = Object.fromEntries(GROUPS.map((g) => [g, GROUP_PRESETS.filter((p) => p.tags.join() === g).map((p) => p.name)]));
  assert.deepEqual(by, {
    broadleaf: ['Oak', 'Hawthorn', 'Maple'], conifer: ['Yew', 'Sequoia', 'Cypress'],
    flowering: ['Linden', 'Rowan', 'Strangler Fig'], pioneer: ['Birch', 'Aspen', 'Walnut', 'Alder', 'Elder'] });
});
test('unchanged trees keep their rule', () => {
  for (const n of ['Birch', 'Aspen', 'Rowan', 'Alder', 'Elder'])
    assert.deepEqual(G(n).rules, REACTION_PRESETS.find((p) => p.name === n).rules, n);
});
test('the 10 old trees keep their life and breeding ages, Willow is out', () => {
  const life = ({ lifespan, breedAge }) => [lifespan, breedAge];
  for (const p of REACTION_PRESETS) if (p.name !== 'Willow') assert.deepEqual(life(G(p.name)), life(p), p.name);
  assert.equal(G('Willow'), undefined);
});
test('every tree rests 2 years after a child (owner, 2026-12-26)', () => {
  for (const g of GROUP_PRESETS) assert.equal(g.breedCooldown, 2, g.name);
});
test('new and changed rules', () => {
  const add = (amount) => [{ verb: 'add', amount }], age = (times) => ({ read: 'target age', times });
  assert.deepEqual(G('Oak').rules, [{ when: { every: 2 }, reach: { range: 1 }, filter: { tags: ['pioneer'] }, do: add(20) }]);
  assert.deepEqual(G('Hawthorn').rules, [{ when: { on: 'activate' }, reach: { range: 1 }, filter: { tags: ['flowering'] }, do: add(20) }]);
  assert.deepEqual(G('Maple').rules, [{ when: { every: 2 }, reach: { range: 1 }, pick: 'per group', do: add(30) }]);
  assert.deepEqual(G('Yew').rules, [{ when: { every: 1 }, reach: { range: 2, shape: 'cross' }, do: add(age(3)) }]);
  assert.deepEqual(G('Sequoia').rules, [{ when: { every: 2 }, reach: { range: 0 }, do: add(age(10)) }]);
  assert.deepEqual(G('Cypress').rules, [{ when: { on: 'birth' }, reach: { range: 1 }, do: add(age(3)) }]);
  assert.deepEqual(G('Strangler Fig').rules, [{ when: { every: 2 }, reach: { range: 1 }, filter: { tags: ['broadleaf', 'conifer'] }, pick: 1, by: 'oldest',
    do: [{ verb: 'add', amount: -2, to: 'lifespan' }, ...add(age(10))] }]);
  assert.deepEqual(G('Walnut').rules, [{ when: { every: 1 }, reach: { range: 1 }, do: [{ verb: 'activate' }, { verb: 'add', amount: -1, to: 'lifespan' }] }]);
  assert.deepEqual(['Maple', 'Sequoia', 'Cypress'].map((n) => [G(n).lifespan, G(n).breedAge]), [[10, 5], [12, 6], [12, 6]]);
  assert.deepEqual([G('Walnut').lifespan, G('Walnut').breedAge], [8, 4]);
  assert.deepEqual(G('Linden').rules, [{ when: { always: true }, reach: { range: 1 }, do: [{ verb: 'change', op: 'create child' }] }]); // a hub since 2026-12-26, hub.test.js
});
test('the set is a choice', () => {
  assert.equal(makeState(1, { ...CONFIG, presetSet: 'groups' }).pool.length, 14);
  assert.equal(makeState(1, { ...CONFIG, presetSet: 'reaction' }).pool.length, 11);
});
// Results of the old set. New numbers 2026-12-25: children no longer inherit the year a parent paid for a forced birth.
// Before: farmer 150054.4140625, 92, 0 and network 12947.5, 103, 50. The farmer plants no bred seed: only its luck shifts, because
// a mutation of life 7 (not in the word list) drew no number. With mutation off, old and new farmer games are equal (seeds 1 to 3).
test('old set games are unchanged', async () => {
  const cfg = { ...ECONOMY_CFG, scoring: 'd', snagRot: 2, boardSize: 8 };
  const r = (bot) => { const x = runEconomyGame(1, cfg, BOTS[bot]); return [x.finalVitality, x.births, x.hybridsPlanted]; };
  assert.deepEqual(r('farmer'), [199380.33203125, 111, 0]);
  await pace(); // two whole games in one go are over the CPU budget
  assert.deepEqual(r('network'), [13828.75, 141, 66]);
});

// One per group, and the years a dead tree lived. List entry: name, x, y, age, due (fires at this season end).
const CFG = { ...CONFIG, boardSize: 6, chainMode: 'waves', scoring: 'd', seasonMode: 'multi', presetSet: 'groups', mutationChance: 0, snagRot: 2 };
const board = (list) => {
  const s = makeState(1, CFG);
  for (const [n, x, y, age = 0, due = false] of list) placeTree(s, G(n), x, y, { age, countdown: [due ? 1 : 9] });
  return s;
};
const year = (list, cfg) => { const s = board(list); s.cfg = { ...s.cfg, ...cfg }; endSeason(s); return s; };
// Fig's rule until 2026-12-25: kills at once. A bred tree still can, with Rowan's job and a filter for living trees.
const FAST = { when: { every: 2 }, reach: { range: 1 }, filter: { tags: ['broadleaf', 'conifer'] }, pick: 1,
  do: [{ verb: 'change', op: 'remove' }, { verb: 'add', amount: { read: 'target age', times: 10 } }] };
const fastYear = (list, cfg) => {
  const s = board(list);
  s.cfg = { ...s.cfg, ...cfg };
  for (const t of s.trees) if (t.genome.name === 'Strangler Fig') t.genome.rules = [structuredClone(FAST)];
  endSeason(s);
  return s;
};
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
// Owner 2026-12-25: Cypress hears a birth. By hand: Aspen hears the planted Birch and wakes Linden, Linden breeds with its
// oldest neighbour Cypress, Cypress hears it. Its one neighbour Linden is 2 years old, x 3. The new Birch stands beside Aspen, so all that passes through Aspen counts x 1.5.
test('Aspen, Linden, Cypress: a chain of three without a death', () => {
  const s = board([['Aspen', 1, 2, 1], ['old Linden', 2, 2, 2], ['Cypress', 3, 2, 5]]);
  assert.equal(placeStep(s, G('Birch'), 0, 2), 9);
  assert.deepEqual(s.chainLog.map((e) => [e.name, e.wave, e.base]), [['Aspen', 1, 0], ['Linden', 2, 0], ['Cypress', 3, 6]]);
  assert.equal(s.trees.length, 4);
});
test('Cypress hears trees that breed by themselves at year end', () => {
  const s = year([['Oak', 2, 2, 7], ['Maple', 3, 2, 7], ['Cypress', 3, 3, 0]]);
  assert.equal(s.vitality, 48); // both are 8 now, (8 + 8) x 3
});
test('Cypress no longer hears a death', () => assert.equal(year([['Oak', 2, 2, 11], ['Cypress', 3, 2]]).vitality, 0));
// A bred tree can still count dead trees: the years they lived.
const mourner = { name: 'mourner', tags: ['conifer'], lifespan: 12, breedAge: 6, breedCooldown: 3, rules: [{ when: { on: 'death' }, reach: { range: 1 }, filter: { tags: ['deadwood'] }, do: [{ verb: 'add', amount: { read: 'target age', times: 3 } }] }] };
const withMourner = (list, x, y) => { const s = board(list); placeTree(s, structuredClone(mourner), x, y, { countdown: [9] }); endSeason(s); return s; };
test('a dead tree counts the years it lived: killed, killed and cleared, old', () => {
  const killed = [['Strangler Fig', 2, 2, 0, true], ['Sequoia', 3, 2, 10]];
  const a = withMourner(killed, 4, 2), b = withMourner([...killed, ['Rowan', 3, 3]], 4, 2), c = withMourner([['Oak', 2, 2, 11]], 3, 2);
  assert.deepEqual([a.vitality, snag(a, '3,2').lived], [130, 10]); // Fig 100, mourner 30
  assert.deepEqual([b.vitality, snag(b, '3,2')], [150, null]); // and Rowan 20
  assert.deepEqual([c.vitality, snag(c, '2,2').lived], [36, 12]);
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
test('with killPoison on, as before 2026-12-25, a kill at once poisons, and blight stays in the group of the victim', () => {
  const s = fastYear([['Strangler Fig', 2, 2, 0, true], ['Oak', 3, 2, 3], ['Maple', 4, 2, 3], ['Birch', 4, 3]], { killPoison: true });
  assert.deepEqual(names(s), ['Strangler Fig', 'Birch']);
  assert.equal(s.vitality, 30);
});
test('Hawthorn counts Flowering, Oak counts Pioneers', () => {
  const s = board([['Aspen', 1, 1], ['Hawthorn', 2, 1], ['Linden', 3, 1], ['Rowan', 3, 2], ['Oak', 0, 1]]);
  assert.equal(placeStep(s, G('Elder'), 0, 0), 80);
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

// Fig strangles (owner 2026-12-25, in the set): holds the oldest, each act takes two years, no poison, the dead host feeds the ground.
test('Fig: the host loses two years, Fig scores its age, the host lives on', () => {
  const s = year([['Strangler Fig', 2, 2, 0, true], ['Oak', 3, 2, 5], ['Maple', 1, 2, 3]]);
  assert.deepEqual([s.vitality, names(s), s.trees.map((t) => t.worn ?? 0)], [50, ['Strangler Fig', 'Oak', 'Maple'], [0, 2, 0]]);
  assert.deepEqual(s.trees[1].genome, G('Oak')); // its children keep the full life
});
test('Fig: the last two years kill inside the chain, without poison, and Rowan hears it', () => {
  const s = year([['Strangler Fig', 2, 2, 0, true], ['Oak', 3, 2, 10], ['Maple', 4, 2, 3], ['Rowan', 3, 3]]);
  assert.deepEqual(s.chainLog.map((e) => [e.name, e.wave, e.base, e.kills ?? 0]), [['Strangler Fig', 1, 100, 1], ['Rowan', 2, 20, 0]]);
  assert.equal(s.stats.blightSnags, 0);
  assert.deepEqual(names(s), ['Strangler Fig', 'Maple', 'Rowan']);
});
test('two Figs on one host, the second finds it dead', () => {
  const s = year([['Strangler Fig', 2, 2, 0, true], ['Strangler Fig', 4, 2, 0, true], ['Oak', 3, 2, 10]]);
  assert.deepEqual(s.chainLog.map((e) => e.kills ?? 0), [1, 0]);
});
test('Fig is about birth and death, and a sentence with old words says it', () => {
  const [rule] = G('Strangler Fig').rules, said = ruleToSentence(rule);
  assert.equal(groupOf(rule), 'flowering');
  assert.deepEqual([validateSentence(said).errors, said.do[0], said.select], [[], { verb: 'add', amount: -2, to: 'lifespan' }, { pick: 1, by: 'oldest' }]);
});
// The cell after Fig's kill: a plain dead tree, soil for the years lived, blocked for one more year, then free. The soil stays.
test('the cell of a dead host: clean dead tree for one year, then free, and the soil stays', () => {
  const s = year([['Strangler Fig', 2, 2, 0, true], ['Oak', 3, 2, 10]]), cell = s.cells.get('3,2');
  assert.deepEqual([cell.tree, cell.snag.tags, cell.snag.blight, cell.snag.lived, cell.soil, canPlace(s, 3, 2)], [null, ['deadwood'], false, 10, 10, false]);
  endSeason(s);
  assert.deepEqual([cell.snag, cell.soil, canPlace(s, 3, 2)], [null, 10, true]);
});
test('no poison in the group set: a young tree killed at once leaves a clean dead tree. The old sets still poison', () => {
  const list = [['Strangler Fig', 2, 2, 0, true], ['Oak', 3, 2, 3], ['Maple', 4, 2, 3]], s = fastYear(list);
  assert.deepEqual([names(s), s.stats.blightSnags, s.vitality, snag(s, '3,2').blight, snag(s, '3,2').tags], [['Strangler Fig', 'Maple'], 0, 30, false, ['deadwood']]);
  const old = makeState(1, { ...CFG, presetSet: 'reaction' }), O = (n) => structuredClone(REACTION_PRESETS.find((p) => p.name === n));
  placeTree(old, O('Strangler Fig'), 2, 2, { countdown: [1] }); placeTree(old, O('Oak'), 3, 2, { age: 3, countdown: [9] });
  endSeason(old);
  assert.ok(old.cells.get('3,2').snag.blight);
});
test('a kill feeds the ground, old age does not, and the old sets do neither', () => {
  const soil = (s) => s.cells.get('3,2').soil, killed = [['Strangler Fig', 2, 2, 0, true], ['Oak', 3, 2, 10]];
  assert.deepEqual([soil(year(killed)), soil(year(killed, { killSoil: 0 })), soil(year([['Oak', 3, 2, 11]]))], [10, 0, 0]);
  const old = makeState(1, { ...CFG, presetSet: 'reaction' }), O = (n) => structuredClone(REACTION_PRESETS.find((p) => p.name === n));
  placeTree(old, O('Strangler Fig'), 2, 2, { countdown: [1] }); placeTree(old, O('Oak'), 3, 2, { age: 10, countdown: [9] });
  endSeason(old);
  assert.deepEqual([old.cells.get('3,2').tree, soil(old)], [null, 0]);
});

// Walnut (design 2026-12-25-forest-bloom-poison-hurry, in the set in Willow's place): wakes its neighbours every year, each pays a year after it acted (L16).
// List entry as in board, 'Walnut' is always due. Returns the state after one year end.
const poisoned = (list) => {
  const s = board(list.filter(([n]) => n !== 'Walnut'));
  for (const [, x, y] of list.filter(([n]) => n === 'Walnut')) placeTree(s, G('Walnut'), x, y, { age: 1, countdown: [1] });
  return s;
};
const hurry = (list) => { const s = poisoned(list); endSeason(s); return s; };
const steps = (s) => s.chainLog.map((e) => [e.name, e.wave, e.toll ?? 0]);
const worn = (s, name) => s.trees.filter((t) => t.genome.name === name).map((t) => t.worn ?? 0);

test('Walnut: a resting neighbour acts and pays one year, its children keep the full life', () => {
  const s = hurry([['Walnut', 2, 2], ['Sequoia', 3, 2, 5]]);
  assert.deepEqual(steps(s), [['Walnut', 1, 0], ['Sequoia', 2, 1]]);
  assert.deepEqual([s.vitality, worn(s, 'Sequoia'), s.trees[0].genome], [50, [1], G('Sequoia')]);
});
test('Walnut: a tree that acts anyway, or cannot be woken, pays nothing', () => {
  const s = hurry([['Walnut', 2, 2], ['Sequoia', 3, 2, 5, true], ['Birch', 1, 2], ['Rowan', 2, 1], ['Aspen', 2, 3]]);
  assert.deepEqual(steps(s), [['Sequoia', 1, 0], ['Walnut', 1, 0]]);
  assert.deepEqual(s.trees.map((t) => t.worn ?? 0), [0, 0, 0, 0, 0]);
});
test('Walnut: a tree in its last year acts first, then dies clean, and Rowan hears it', () => {
  const s = hurry([['Walnut', 2, 2], ['Sequoia', 3, 2, 11], ['Rowan', 4, 2]]);
  assert.deepEqual(steps(s), [['Walnut', 1, 0], ['Sequoia', 2, 1], ['Rowan', 3, 0]]);
  assert.deepEqual(s.chainLog.map((e) => [e.base, !!e.died]), [[0, false], [110, true], [20, false]]);
  assert.deepEqual([s.vitality, names(s), s.stats.blightSnags, s.cells.get('3,2').soil], [130, ['Rowan', 'Walnut'], 0, 11]);
});
test('two Walnuts on one tree: it acts once and pays once', () => {
  const s = hurry([['Walnut', 2, 2], ['Walnut', 4, 2], ['Sequoia', 3, 2, 5]]);
  assert.deepEqual(steps(s), [['Walnut', 1, 0], ['Walnut', 1, 0], ['Sequoia', 2, 1]]);
  assert.deepEqual(worn(s, 'Sequoia'), [1]);
});
test("Walnut in the player's chain: Aspen woke them already, so nobody pays", () => {
  const s = poisoned([['Aspen', 1, 2, 3], ['Sequoia', 2, 2, 5], ['Walnut', 2, 1]]);
  placeStep(s, G('Birch'), 0, 2);
  assert.deepEqual(steps(s), [['Aspen', 1, 0], ['Walnut', 2, 0], ['Sequoia', 2, 0]]); // one wave, sorted by row
  assert.deepEqual(s.trees.map((t) => t.worn ?? 0), [0, 0, 0, 0]);
});
test('Walnut is a Pioneer, says it with old words, and no child wakes for free', () => {
  assert.equal(groupOf(WALNUT.rules[0]), 'pioneer');
  assert.deepEqual(validateSentence(ruleToSentence(WALNUT.rules[0])).errors, []);
  let poison = 0;
  for (const other of GROUP_PRESETS) for (let i = 0; i < 40; i++) {
    const { do: job } = breed(WALNUT, other, makeRng(i), { ...CFG, breedRule: 'coins', mutationChance: 1 }).rules[0];
    if (job[1]?.to !== 'lifespan') continue;
    poison++;
    assert.deepEqual(job, [{ verb: 'activate' }, { verb: 'add', amount: -1, to: 'lifespan' }]);
  }
  assert.ok(poison > 200);
  let timed = 0; // merged children wake on a timer in Walnut's body and in any other timed one
  for (const other of GROUP_PRESETS) for (let i = 0; i < 40; i++) {
    const { when, do: job } = breed(WALNUT, other, makeRng(i), { ...CFG, mutationChance: 1 }).rules[0];
    if (!when.every || !job.some((d) => d.verb === 'activate')) continue;
    timed++;
    assert.ok(job.some((d) => d.to === 'lifespan' && d.amount <= -1), JSON.stringify(job));
  }
  assert.ok(timed > 200, `${timed}`);
});
