// Grounds: one ground on a cell, its rule and its limits (design 2026-12-25-forest-bloom-grounds, table "Exact rules").
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { GROUP_PRESETS } from '../src/presets.js';
import { makeState, placeTree } from '../src/board.js';
import { emit, runWaves } from '../src/waves.js';
import { runSeason, killTree, lifeOf } from '../src/season.js';
import { oldLinden } from './fixtures/old-linden.js';

const CFG = { ...CONFIG, boardSize: 6, chainMode: 'waves', presetSet: 'groups', scoring: 'd', snagRot: 2, lifeScale: 1, breedMode: 'economy' };
const kind = (name) => (name === 'old Linden' ? oldLinden() : structuredClone(GROUP_PRESETS.find((g) => g.name.endsWith(name))));
// trees: [name, x, y, age]. grounds: { 'x,y': ground }. A clock starts at 9, so only what a test is about acts.
function board(trees, grounds = {}, soil = {}) {
  const state = makeState(1, CFG);
  for (const [at, g] of Object.entries(grounds)) state.cells.get(at).ground = g;
  for (const [at, n] of Object.entries(soil)) state.cells.get(at).soil = n;
  state.t = trees.map(([name, x, y, age, clock = 9]) => { const t = placeTree(state, kind(name), x, y, { age, countdown: [clock] }); t.cooldown = 99; return t; });
  return state;
}
// As the page plants: the planting is heard, then the chain runs.
function plant(state, name, x, y) {
  const t = placeTree(state, kind(name), x, y);
  state.answered = new Set(); emit(state, 'neighbor planted', t, t, t, 'player'); runWaves(state, []);
  return t;
}
const died = (state, tree) => { killTree(state, tree, 'age'); state.answered = new Set(); emit(state, 'death', tree, null, tree); runWaves(state, []); };
const acts = (state, tree) => state.chainLog.filter((e) => e.listenerId === tree.id).length;
const years = (state, n) => { for (let k = 0; k < n; k++) runSeason(state, null); };

const GROVE = [['Aspen', 2, 2, 2], ['Oak', 2, 1, 2], ['Maple', 3, 2, 2], ['Sequoia', 2, 3, 5]];
const grove = (grounds, soil) => { const s = board(GROVE, grounds, soil); plant(s, 'Birch', 1, 2); return s.vitality; };

// Measured 2026-12-25 on a patched copy. Aspen multiplies by 1.5 (Birch), 225 points come back to it: 337.5. With 1 more: 2.5 x 225.
test('the grove: no ground, Twin, group dirt, Well', () => {
  assert.equal(grove(), 337.5);
  assert.equal(grove({ '2,2': 'twin' }), 675, 'Twin under Aspen');
  assert.equal(grove({ '3,2': 'twin' }), 472.5, 'Twin under Maple');
  assert.equal(grove({ '1,2': 'twin' }), 540, 'Twin under Birch gives its boost twice');
  assert.equal(grove({ '2,2': 'ash' }), 562.5);
  assert.equal(grove({ '3,2': 'loam' }), 472.5);
  assert.equal(grove({ '2,3': 'sand' }), 412.5);
  assert.equal(grove({ '2,2': 'loam' }), 337.5, 'dirt of another group');
  assert.equal(grove({}, { '2,2': 4 }), 562.5);
  assert.equal(grove({ '2,2': 'well' }, { '2,2': 4 }), 1012.5);
  assert.equal(grove({ '2,2': 'well' }), 337.5, 'a Well without soil');
});

test('Meadow: a flowering tree scores twice', () => {
  const run = (g) => { const s = board([['Rowan', 2, 2, 3], ['Oak', 3, 2, 5]], g); died(s, s.t[1]); return s.vitality; };
  assert.equal(run(), 20); assert.equal(run({ '2,2': 'meadow' }), 40);
});

test('two Wells add up, and a Well helps its own tree once', () => {
  const s = board([['Oak', 2, 2, 2, 1], ['Birch', 5, 5, 0], ['Aspen', 2, 3, 1]], { '1,1': 'well', '3,1': 'well', '2,2': null }, { '1,1': 4, '3,1': 8 });
  runWaves(s, [{ tree: s.t[0], i: 0 }]); assert.equal(s.vitality, 20 * (1 + 1 + 2));
  const own = board([['Oak', 2, 2, 2], ['Aspen', 2, 3, 1]], { '2,2': 'well' }, { '2,2': 4 });
  runWaves(own, [{ tree: own.t[0], i: 0 }]); assert.equal(own.vitality, 20 * 2);
});

test('Clay: three more years, not for its children', () => {
  const s = board([], { '2,2': 'clay' }); const t = plant(s, 'Birch', 2, 2), other = plant(s, 'Birch', 5, 5);
  assert.equal(t.genome.lifespan, 4); assert.equal(lifeOf(s, t), 7);
  years(s, 4); assert.ok(t.alive); assert.ok(!other.alive); years(s, 2); assert.ok(t.alive); years(s, 1); assert.ok(!t.alive);
  assert.equal(lifeOf(s, placeTree(s, kind('Birch'), 2, 1, { age: 1 })), 4, 'a tree that is put back is not given years again');
});

test('Sunny: the clock is a year shorter, never under one', () => {
  const count = (name, g) => { const s = board([], g); const t = plant(s, name, 2, 2); s.chainLog.length = 0; years(s, 4); return acts(s, t); };
  assert.equal(count('Oak'), 2); assert.equal(count('Oak', { '2,2': 'sunny' }), 4);
  assert.equal(count('Walnut'), 4); assert.equal(count('Walnut', { '2,2': 'sunny' }), 4);
});

test('Frost: no age, but it can be killed', () => {
  const s = board([], { '2,2': 'frost' }); const birch = plant(s, 'Birch', 2, 2); years(s, 20);
  assert.ok(birch.alive); assert.equal(birch.age, 0);
  const oak = board([['Oak', 2, 2, 3], ['Strangler Fig', 3, 2, 0, 1]], { '2,2': 'frost', '3,2': 'frost' }); const [t] = oak.t;
  years(oak, 1); assert.equal(t.age, 3); assert.equal(t.worn, 2); years(oak, 10); assert.ok(!t.alive);
});

test('Warm: what is planted there wakes at once, its clock does not change', () => {
  const s = board([['Linden', 3, 2, 1]], { '2,2': 'warm' }); plant(s, 'Hawthorn', 2, 2); assert.equal(s.vitality, 20);
  assert.equal((() => { const c = board([['Linden', 3, 2, 1]]); plant(c, 'Hawthorn', 2, 2); return c.vitality; })(), 0, 'without Warm');
  const b = board([], { '2,2': 'warm' }); const birch = plant(b, 'Birch', 2, 2); assert.equal(acts(b, birch), 0);
  const m = board([['Oak', 3, 2, 1]], { '2,2': 'warm' }); const maple = plant(m, 'Maple', 2, 2);
  assert.equal(m.vitality, 30); assert.deepEqual(maple.countdown, [2]);
  const early = board([['Oak', 2, 2, 1]], { '2,2': 'warm' }); plant(early, 'Birch', 2, 3); assert.equal(acts(early, early.t[0]), 0, 'only the planted tree');
});

test('Echo: a death, a planting and a birth there are heard everywhere', () => {
  const death = (g) => { const s = board([['Rowan', 5, 5, 3], ['Oak', 0, 0, 5]], g); died(s, s.t[1]); return acts(s, s.t[0]); };
  assert.equal(death(), 0); assert.equal(death({ '0,0': 'echo' }), 1); assert.equal(death({ '5,5': 'echo' }), 0, 'under the listener it does nothing');
  const planting = (g) => { const s = board([['Aspen', 5, 5, 2], ['Sequoia', 5, 4, 5]], g); plant(s, 'Birch', 0, 0); return s.vitality; };
  assert.equal(planting(), 0); assert.equal(planting({ '0,0': 'echo' }), 50);
  for (const at of ['0,0', '1,0']) for (const forced of [false, true]) {
    const s = board([['Cypress', 5, 5, 4], ['Oak', 0, 0, 8], [forced ? 'old Linden' : 'Oak', 1, 0, forced ? 3 : 8, forced ? 1 : 9]], { [at]: 'echo' });
    if (!forced) for (const t of s.t.slice(1)) t.cooldown = 0;
    years(s, 1); assert.equal(acts(s, s.t[0]), 1, `birth, parent on ${at}, ${forced ? 'forced' : 'side by side'}`);
  }
});

test('Twin: woken for a price it acts twice and pays once', () => {
  const s = board([['Walnut', 2, 2, 1, 1], ['Sequoia', 3, 2, 5]], { '3,2': 'twin' }); const [, t] = s.t;
  years(s, 1); assert.equal(acts(s, t), 2); assert.equal(t.worn, 1); assert.equal(s.vitality, 100);
});

test('Memory: points that read age also count the years lived there before', () => {
  const at = (s, xy, past) => { s.cells.get(xy).past = past; return s; };
  const seq = at(board([['Sequoia', 2, 2, 2, 1]], { '2,2': 'memory' }), '2,2', 9); runWaves(seq, [{ tree: seq.t[0], i: 0 }]); assert.equal(seq.vitality, 110);
  const dry = at(board([['Sequoia', 2, 2, 2, 1]]), '2,2', 9); runWaves(dry, [{ tree: dry.t[0], i: 0 }]); assert.equal(dry.vitality, 20, 'without Memory');
  const yew = at(board([['Yew', 2, 3, 1], ['Sequoia', 2, 2, 2]], { '2,2': 'memory' }), '2,2', 9); runWaves(yew, [{ tree: yew.t[0], i: 0 }]); assert.equal(yew.vitality, 3 * 11);
  // Not for "the oldest", the length of its life or the soil it leaves.
  const fig = at(board([['Strangler Fig', 2, 2, 1], ['Oak', 2, 1, 3], ['Oak', 2, 3, 5]], { '2,1': 'memory' }), '2,1', 40); runWaves(fig, [{ tree: fig.t[0], i: 0 }]);
  assert.equal(fig.t[1].worn ?? 0, 0); assert.equal(fig.t[2].worn, 2); assert.equal(fig.vitality, 50);
  const dead = at(board([['Oak', 2, 2, 3]], { '2,2': 'memory' }), '2,2', 40); killTree(dead, dead.t[0], 'removed');
  assert.equal(dead.cells.get('2,2').soil, 3); assert.equal(dead.cells.get('2,2').past, 43);
});

test('Seedbed: every death there gives an exact copy, and it is a birth', () => {
  const born = (s, tree) => { assert.equal(s.gave.length, 1); assert.deepEqual(s.gave[0].child, tree.genome); assert.notEqual(s.gave[0].child, tree.genome); };
  const watch = (s) => { s.gave = []; const push = s.born.push.bind(s.born); s.born.push = (...a) => { s.gave.push(...a); return push(...a); }; return s; };
  const age = watch(board([['Cypress', 2, 3, 4], ['Birch', 2, 2, 3], ['Oak', 1, 3, 2]], { '2,2': 'seedbed' })); years(age, 1);
  assert.ok(!age.t[1].alive); born(age, age.t[1]); assert.equal(acts(age, age.t[0]), 1); assert.equal(age.stats.births, 1);
  const fig = watch(board([['Strangler Fig', 2, 3, 1], ['Oak', 2, 2, 10]], { '2,2': 'seedbed' })); runWaves(fig, [{ tree: fig.t[0], i: 0 }]); assert.ok(!fig.t[1].alive); born(fig, fig.t[1]);
  const toll = watch(board([['Walnut', 2, 3, 1], ['Oak', 2, 2, 11]], { '2,2': 'seedbed' })); runWaves(toll, [{ tree: toll.t[0], i: 0 }]); assert.ok(!toll.t[1].alive); born(toll, toll.t[1]);
  const none = watch(board([['Birch', 2, 2, 3]])); years(none, 1); assert.equal(none.gave.length, 0, 'without Seedbed');
});

// Two ends far apart: 1,1 and 4,4.
const joined = (trees, grounds = {}) => { const s = board(trees, { '1,1': 'burrow', '4,4': 'burrow', ...grounds }); s.cells.get('1,1').link = '4,4'; s.cells.get('4,4').link = '1,1'; return s; };
test('Burrow: the two ends are neighbors for everything, nothing else is', () => {
  const plain = (trees) => board(trees), both = (trees, f) => [f(plain(trees)), f(joined(trees))];
  const act = (s) => { runWaves(s, [{ tree: s.t[0], i: 0 }]); return s; };
  assert.deepEqual(both([['Oak', 1, 1, 2], ['Aspen', 4, 4, 2], ['Birch', 4, 3, 0]], (s) => act(s).vitality), [0, 20 + 0], 'Oak counts across, once');
  assert.deepEqual(both([['Oak', 1, 1, 2], ['Aspen', 1, 2, 2], ['Birch', 4, 4, 0]], (s) => act(s).vitality), [20, 60], 'Birch boosts across, and is a pioneer itself');
  assert.equal(act(joined([['Oak', 1, 2, 2], ['Aspen', 4, 4, 2]])).vitality, 0, 'a tree beside one end does not reach through');
  assert.equal(act(joined([['Oak', 1, 1, 2], ['Aspen', 4, 5, 2]])).vitality, 0, 'and through is only the other end');
  assert.equal(act(joined([['Sequoia', 1, 1, 2], ['Oak', 4, 4, 2]])).vitality, 20, 'Sequoia only counts itself');
  // Aspen's roots: planted beside it, it wakes the Sequoia across.
  const roots = joined([['Aspen', 1, 1, 2], ['Sequoia', 4, 4, 5]]); plant(roots, 'Birch', 1, 2); assert.equal(roots.vitality, 50 * 1.5);
  const dry = plain([['Aspen', 1, 1, 2], ['Sequoia', 4, 4, 5]]); plant(dry, 'Birch', 1, 2); assert.equal(dry.vitality, 0);
  // Hearing: Rowan hears a death on the other end and clears it there. A planting on the other end is heard too.
  const rowan = joined([['Rowan', 1, 1, 3], ['Oak', 4, 4, 5]]); died(rowan, rowan.t[1]); assert.equal(rowan.vitality, 20); assert.equal(acts(rowan, rowan.t[0]), 1);
  const aspen = joined([['Aspen', 1, 1, 2], ['Sequoia', 1, 2, 5]]); plant(aspen, 'Birch', 4, 4); assert.equal(aspen.vitality, 75, 'and the Birch there boosts it');
  // Breeding side by side.
  const pair = (s) => { for (const t of s.t) t.cooldown = 0; years(s, 1); return s.stats.births; };
  assert.deepEqual(both([['Oak', 1, 1, 8], ['Oak', 4, 4, 8]], pair), [0, 1]);
  // Ends in each other's reach already: still counted once.
  const yew = board([['Yew', 1, 1, 2], ['Oak', 3, 1, 4]], { '1,1': 'burrow', '3,1': 'burrow' }); yew.cells.get('1,1').link = '3,1'; yew.cells.get('3,1').link = '1,1';
  assert.equal(act(yew).vitality, 12);
});

test('Wild: one tree of all four groups', () => {
  const go = (trees, grounds) => { const s = board(trees, grounds); runWaves(s, [{ tree: s.t[0], i: 0 }]); return s; };
  assert.equal(go([['Oak', 2, 2, 2], ['Sequoia', 2, 3, 2]]).vitality, 0); assert.equal(go([['Oak', 2, 2, 2], ['Sequoia', 2, 3, 2]], { '2,3': 'wild' }).vitality, 20);
  assert.equal(go([['Oak', 2, 2, 2], ['Sequoia', 2, 3, 2]], { '2,2': 'wild' }).vitality, 0, 'its own job stays');
  const maple = (more, grounds) => go([['Maple', 2, 2, 2], ...more], grounds).vitality / 30, three = [['Oak', 1, 1, 9], ['Aspen', 1, 2, 1]];
  assert.equal(maple([...three, ['Oak', 1, 3, 2]]), 2); assert.equal(maple([...three, ['Oak', 1, 3, 2]], { '1,3': 'wild' }), 3);
  assert.equal(maple([...three, ['Oak', 1, 3, 11]], { '1,3': 'wild' }), 3, 'also when the Wild one is the oldest');
  assert.equal(maple([['Oak', 1, 1, 2]], { '1,1': 'wild' }), 1, 'one tree is one tree');
  assert.equal(maple([...three, ['Sequoia', 3, 3, 1], ['Rowan', 3, 2, 1], ['Oak', 1, 3, 2]], { '1,3': 'wild' }), 4);
  const fig = go([['Strangler Fig', 2, 2, 1], ['Rowan', 2, 3, 3]], { '2,3': 'wild' }); assert.equal(fig.t[1].worn, 2);
  assert.equal(go([['Strangler Fig', 2, 2, 1], ['Rowan', 2, 3, 3]]).t[1].worn ?? 0, 0);
});
