// Run from this folder: node --test --test-isolation=none --import ../../paced.mjs sandbox.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pace } from '../../paced.mjs';
import { cloneState } from '../../src/agent.js';
import { placeTree } from '../../src/board.js';
import { breed } from '../../src/breed.js';
import { placeStep, endSeason, startSeason } from '../../src/economy.js';
import { makeRng } from '../../src/rng.js';
import { GROUP_PRESETS } from '../../src/presets.js';
import { newGame, playJob } from './balance.mjs';
import { NEW_TREES, setKey, groupsOk, sandboxGame, watchPlantings, countAnswered, readSandbox, play, limits, gain, wins, singles, combos, finalists, STAGES, report } from './sandbox.mjs';

const tree = (n) => structuredClone(NEW_TREES[n] ?? GROUP_PRESETS.find((g) => g.name === n));
const board = () => { const s = newGame({ set: 'groups', seed: 1 }); s.cfg.mutationChance = 0; return s; };
const put = (s, n, x, y, more) => placeTree(s, tree(n), x, y, { countdown: [9], ...more });
const acted = (s) => s.chainLog.map((e) => e.name).sort();

test('the new trees have the groups and the lives of the design', () => {
  assert.deepEqual(Object.values(NEW_TREES).map((g) => [g.name, g.tags[0], g.lifespan, g.breedAge]), [
    ['Maple on planting', 'broadleaf', 10, 5], ['Planting breeder', 'flowering', 8, 4], ['Planting waker', 'pioneer', 8, 4], ['Fern', 'flowering', 8, 4],
    ['Mushroom', 'broadleaf', 12, 6], ['Coffin Tree', 'conifer', 12, 6], ['Mangrove', 'pioneer', 8, 4], ['Century Tree', 'conifer', 12, 6],
  ]);
});
test('a swap takes the same place in the draw, so a seed deals the same hands', () => {
  const swaps = [['Cypress', 'Fern']], names = (s) => s.pool.map((g) => g.name), now = newGame({ set: 'groups', seed: 1 }), other = sandboxGame({ set: 'groups', seed: 1, swaps });
  assert.deepEqual(names(other), names(now).map((n) => (n === 'Cypress' ? 'Fern' : n)));
  for (let i = 0; i < 3; i++) { startSeason(now); startSeason(other); assert.deepEqual(other.hand.map((g) => g.name), now.hand.map((g) => (g.name === 'Cypress' ? 'Fern' : g.name))); }
  assert.deepEqual([setKey([]), setKey([['Oak', 'Fern'], ['Birch', 'Mangrove']]), groupsOk(swaps)], ['', 'Birch:Mangrove+Oak:Fern', true]);
  assert.throws(() => sandboxGame({ set: 'groups', seed: 1, swaps: [['Willow', 'Fern']] }));
});
test('a group may not fall to one tree', () => {
  assert.equal(groupsOk([['Oak', 'Fern'], ['Maple', 'Mangrove']]), false);
});

test('Maple on planting: a tree planted beside it gives 30', () => {
  const s = board();
  put(s, 'Maple on planting', 2, 2);
  placeStep(s, tree('Oak'), 3, 2);
  assert.equal(s.vitality, 30);
});
test('Planting breeder: a planting beside it gives a child with the oldest neighbour', () => {
  const s = board();
  put(s, 'Planting breeder', 2, 2);
  put(s, 'Oak', 1, 2, { age: 6 });
  placeStep(s, tree('Yew'), 3, 2);
  assert.deepEqual(s.born.map((b) => [b.parent.genome.name, b.partner.genome.name]), [['Planting breeder', 'Oak']]);
});
test('Planting waker: a planting beside it wakes its neighbours', () => {
  const s = board();
  put(s, 'Planting waker', 2, 2);
  put(s, 'Yew', 1, 2, { age: 3 });
  placeStep(s, tree('Oak'), 3, 2);
  assert.deepEqual(acted(s), ['Oak', 'Planting waker', 'Yew']);
});
test('Fern: a neighbour dies and Fern gives a child with another one', () => {
  const s = board();
  put(s, 'Fern', 2, 2);
  put(s, 'Oak', 1, 2, { age: 11 });
  put(s, 'Yew', 3, 2, { age: 3 });
  endSeason(s);
  assert.equal(s.stats.births, 1);
});
test('Mushroom: 10 for a dead tree beside it', () => {
  const s = board();
  put(s, 'Mushroom', 2, 2);
  s.cells.get('3,2').snag = { tags: ['deadwood'], blight: false, lived: 5 };
  endSeason(s);
  assert.equal(s.vitality, 10);
});
test('Coffin Tree: a neighbour that lived 12 years gives 120', () => {
  const s = board();
  put(s, 'Coffin Tree', 2, 2);
  put(s, 'Oak', 3, 2, { age: 11 });
  endSeason(s);
  assert.equal(s.vitality, 120);
});
test('Mangrove: a death beside it feeds the soil of the living around it', () => {
  const s = board();
  put(s, 'Mangrove', 2, 2);
  put(s, 'Oak', 1, 2, { age: 11 });
  put(s, 'Yew', 3, 2);
  endSeason(s);
  assert.equal(s.cells.get('3,2').soil, 1);
});
test('Century Tree: age times 30 from age 11, nothing before', () => {
  const year = (age) => { const s = board(); put(s, 'Century Tree', 2, 2, { age, countdown: [1] }); endSeason(s); return s.vitality; };
  assert.deepEqual([year(11), year(10)], [330, 0]);
});

test('watch: two answers to one planting count once, year-end chains never count', () => {
  const s = board(), marks = watchPlantings(s);
  put(s, 'Aspen', 1, 1); put(s, 'Aspen', 3, 1); put(s, 'Yew', 6, 1);
  placeStep(s, tree('Birch'), 2, 1);
  placeStep(s, tree('Birch'), 6, 6);
  endSeason(s);
  assert.ok(s.chainLog.some((e) => e.origin === 'auto'), 'the year end has a chain of its own');
  assert.equal(s.stats.placements, 2);
  assert.equal(countAnswered(s.chainLog, marks), 1);
});
test('watch: a bot that plays on a copy of the game does not move the count', () => {
  const s = board(), marks = watchPlantings(s);
  put(s, 'Aspen', 1, 1);
  placeStep(cloneState(s), tree('Birch'), 2, 1);
  assert.deepEqual(marks, []);
  placeStep(s, tree('Birch'), 2, 1);
  assert.deepEqual(marks, [0]);
});

test('bred children of the new trees do not stop the game', async () => {
  const parents = [...GROUP_PRESETS, ...Object.values(NEW_TREES)], rng = makeRng(7);
  let n = 0;
  for (const own of Object.values(NEW_TREES)) for (const other of parents) {
    for (const [a, b] of [[own, other], [other, own]]) {
      const s = board(), child = breed(structuredClone(a), structuredClone(b), rng, { ...s.cfg, mutationChance: 0.5 });
      placeTree(s, child, 2, 2, { age: child.lifespan - 2 });
      put(s, 'Oak', 1, 2, { age: 11 }); put(s, 'Yew', 3, 2, { age: 8 });
      s.cells.get('2,1').snag = { tags: ['deadwood'], blight: false, lived: 5, fromId: null, genome: tree('Oak') };
      placeStep(s, tree('Birch'), 1, 1);
      endSeason(s); endSeason(s); endSeason(s);
      assert.ok(Number.isFinite(s.vitality), child.name);
      n++;
    }
    await pace();
  }
  assert.equal(n, 8 * 22 * 2);
});

test('the watch and an empty swap leave a game as it was', async () => {
  const pacer = { tick: pace }, plain = await playJob({ set: 'groups', bot: 'farmer', seed: 1 }, pacer), row = await readSandbox({ swaps: [], bot: 'farmer', seed: 1 }, pacer);
  assert.deepEqual([row.set, row.vitality, row.made, row.stopped], ['', plain.vitality, plain.made, false]);
  assert.ok(row.plantings > 0 && row.answered > 0 && row.answered <= row.plantings, `${row.answered} of ${row.plantings}`);
});
test('resume: a finished game is not played or written twice, a cut line is played again', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'sandbox-')), file = join(dir, 'x.jsonl'), pacer = { tick: pace };
  const jobs = [1, 2].map((seed) => ({ swaps: [['Cypress', 'Fern']], bot: 'farmer', seed }));
  try {
    assert.equal(await play(jobs, file, pacer), 2);
    const full = readFileSync(file, 'utf8'), [first, second] = full.split('\n');
    assert.equal(await play(jobs, file, pacer), 0);
    assert.equal(readFileSync(file, 'utf8'), full);
    writeFileSync(file, `${first}\n${second.slice(0, 40)}`);
    assert.equal(await play(jobs, file, pacer), 1);
    assert.equal(readFileSync(file, 'utf8'), full);
  } finally { rmSync(dir, { recursive: true }); }
});

// Made-up rows. Today: 100 points, 30 of 100 plantings answered. A set: the same unless changed.
const BOTS = ['farmer', 'network'];
const games = (set, more = () => ({}), seeds = 20, first = 1) => BOTS.flatMap((bot) => Array.from({ length: seeds }, (_, i) => ({
  set, bot, seed: first + i, vitality: 100, stopped: false, plantings: 100, answered: 30, chains: { 2: 9, 3: 5 }, made: { Yew: 50, Fern: 50 },
  acted: set ? set.split('+').map((p) => p.split(':')[1]) : [], topSort: 0.2, ...more(first + i, bot) })));
const today = games(''), SET = 'Oak:Fern';
const failed = (more) => limits([...today, ...games(SET, more)], SET, 'farmer').filter((v) => !v.ok).map((v) => v.name);
const CASES = {
  'score, low': [{ vitality: 79, made: { Yew: 39 } }, { vitality: 80, made: { Yew: 40 } }, 'score'],
  'score, high': [{ vitality: 301, made: { Yew: 100 } }, { vitality: 300, made: { Yew: 100 } }, 'score'],
  'one tree': [{ made: { Yew: 51, Oak: 49 } }, { made: { Yew: 50, Oak: 50 } }, 'share'],
};
for (const [name, [bad, edge, rule]] of Object.entries(CASES)) test(`limit ${name}: fails alone, passes at the edge`, () => {
  assert.deepEqual(failed(() => bad), [rule]);
  assert.deepEqual(failed(() => edge), []);
});
test('limit cut: one cut game fails', () => {
  assert.deepEqual(failed((seed) => (seed === 3 ? { stopped: true } : {})), ['cut']);
  assert.deepEqual(failed(), []);
});
test('limit acts: the new tree acts in half of the games', () => {
  assert.deepEqual(failed((seed) => (seed > 9 ? { acted: [] } : {})), ['acts']);
  assert.deepEqual(failed((seed) => (seed > 10 ? { acted: [] } : {})), []);
});
test('limit one tree: bred trees together are not one drawn tree', () => {
  assert.deepEqual(failed(() => ({ made: { hybrid: 90, Yew: 10 } })), []);
});
test('a game without points or without a planting gives numbers', () => {
  const none = { vitality: 0, made: {}, plantings: 0, answered: 0 }, rows = [...games('', (seed) => (seed === 1 ? none : {})), ...games(SET, (seed) => (seed === 1 ? none : {}))];
  assert.equal(limits(rows, SET, 'farmer')[0].value, '× 1.00');
  assert.deepEqual(gain(rows, SET, 'farmer'), { mean: 0, low: 0, high: 0 });
});
test('gain: the answered share against today, seed by seed', () => {
  const up = gain([...today, ...games(SET, () => ({ answered: 40 }))], SET, 'farmer');
  assert.deepEqual([up.mean, up.low, up.high].map((x) => x.toFixed(2)), ['0.10', '0.10', '0.10']);
  const swing = gain([...today, ...games(SET, (seed) => ({ answered: seed % 2 ? 50 : 10 }))], SET, 'farmer');
  assert.ok(Math.abs(swing.mean) < 1e-9 && swing.low < -0.05 && swing.high > 0.05);
});
test('wins: both bots inside the limits and the whole interval above zero', () => {
  const rows = (more) => [...today, ...games(SET, more)];
  assert.equal(wins(rows(() => ({ answered: 40 })), SET), true);
  assert.equal(wins(rows((seed) => ({ answered: seed % 2 ? 50 : 10 })), SET), false);
  assert.equal(wins(rows((_, bot) => ({ answered: 40, ...(bot === 'network' && { vitality: 79, made: { Yew: 39 } }) })), SET), false);
  assert.equal(wins(rows((_, bot) => ({ answered: bot === 'network' ? 30 : 40 })), SET), false);
});
test('stage 1: today and 112 single swaps, farmer and network, seeds 1 to 20', () => {
  assert.equal(new Set(singles().map(setKey)).size, 112);
  assert.ok(singles().every(groupsOk));
  assert.equal(STAGES[1]([]).length, 113 * 2 * 20);
});
test('stage 2: pairs and triples of the best passing places', () => {
  const only = [...today, ...games('Oak:Fern', () => ({ answered: 40 })), ...games('Birch:Mushroom', () => ({ answered: 35 })), ...games('Yew:Mangrove', () => ({ answered: 90, stopped: true }))];
  assert.deepEqual(combos(only).map(setKey), ['Birch:Mushroom+Oak:Fern']);
  const all = [...today, ...singles().flatMap((swaps, i) => games(setKey(swaps), () => ({ answered: 30 + (i % 17) })))];
  const list = combos(all);
  assert.equal(list.length, 80);
  for (const swaps of list) {
    assert.deepEqual([new Set(swaps.map((s) => s[0])).size, new Set(swaps.map((s) => s[1])).size], [swaps.length, swaps.length]);
    assert.ok(swaps.length === 2 || swaps.length === 3);
    assert.ok(groupsOk(swaps), setKey(swaps));
  }
});
test('stage 3: the three best passing sets, fresh seeds do not choose, then today beside them', () => {
  const set = (name, answered, more = {}) => games(name, () => ({ answered, ...more }));
  const rows = [...today, ...set('Oak:Fern', 40), ...set('Birch:Mushroom', 39), ...set('Yew:Mangrove', 60, { stopped: true }), ...set('Elder:Fern', 38), ...set('Alder:Fern', 37),
    ...games('Rowan:Fern', () => ({ answered: 99 }), 20, 101)];
  assert.deepEqual(finalists(rows).map(setKey), ['Oak:Fern', 'Birch:Mushroom', 'Elder:Fern']);
  assert.throws(() => STAGES[3](rows), /stage 1 is not complete/);
});
test('report: says which stage has no games yet', () => {
  assert.match(report([]), /no games yet/);
});
