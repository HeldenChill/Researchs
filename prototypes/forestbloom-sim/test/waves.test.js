import test from 'node:test';
import assert from 'node:assert/strict';
import { makeState, placeTree } from '../src/board.js';
import { runSeason } from '../src/season.js';
import { presetByName } from '../src/presets.js';
import { CONFIG } from '../src/config.js';
import { handplayStart } from './fixtures/handplay05.js';

const waves = (extra = {}) => makeState(1, { ...CONFIG, chainMode: 'waves', ...extra });
const g = (name, tags, rule) => ({ name, tags, lifespan: 12, breedAge: 6, breedCooldown: 3, rules: [rule] });
const L = () => g('L', ['conifer'], { when: { on: 'death' }, reach: { range: 1 }, do: [{ verb: 'add', amount: 10 }] });
const relay = () => g('R', ['conifer'], { when: { on: 'activate' }, reach: { range: 1 }, do: [{ verb: 'activate' }] });
const loopBoard = (extra) => {
  const s = waves(extra);
  placeTree(s, presetByName('Aspen'), 1, 1, { countdown: [1] });
  placeTree(s, relay(), 2, 1);
  placeTree(s, relay(), 3, 1);
  return s;
};

test('two listeners one death', () => {
  const s = waves();
  placeTree(s, presetByName('Strangler Fig'), 1, 1, { countdown: [1] });
  placeTree(s, presetByName('Oak'), 2, 1, { age: 3, countdown: [9] });
  const a = placeTree(s, L(), 3, 0), b = placeTree(s, L(), 3, 1);
  runSeason(s, null);
  // Fig add before remove: 3 x 10 = 30. Oak death heard by both L; each L adds 10 to the other L. 30 + 10 + 10.
  assert.equal(s.vitality, 50);
  assert.equal(s.chainLog.filter((e) => e.listenerId === a.id).length, 1);
  assert.equal(s.chainLog.filter((e) => e.listenerId === b.id).length, 1);
});
test('verb order kill last', () => {
  const s = waves();
  placeTree(s, presetByName('Strangler Fig'), 1, 1, { countdown: [1] });
  const t = placeTree(s, g('T', ['broadleaf', 'flowering'], { when: { every: 9 }, reach: { range: 1 }, do: [{ verb: 'add', amount: 10 }] }), 2, 1);
  placeTree(s, g('A', ['conifer'], { when: { every: 1 }, reach: { range: 1 }, filter: { tags: ['flowering'] }, do: [{ verb: 'activate' }] }), 3, 1, { countdown: [1] });
  runSeason(s, null);
  // Wave 1: activate applies (T queued), then remove kills T; Fig add 0 x 10. Wave 2 skips dead T.
  assert.equal(s.vitality, 0);
  assert.equal(t.alive, false);
  assert.equal(s.chainLog.filter((e) => e.listenerId === t.id).length, 0);
});
test('locked target fizzles', () => {
  const s = waves();
  const f1 = placeTree(s, presetByName('Strangler Fig'), 1, 1, { countdown: [1] });
  const f2 = placeTree(s, presetByName('Strangler Fig'), 3, 1, { countdown: [1] });
  placeTree(s, presetByName('Oak'), 2, 1, { age: 3, countdown: [9] });
  runSeason(s, null);
  // Both adds first (Oak alive): 30 + 30. F1 remove kills Oak; F2 remove fizzles.
  assert.equal(s.vitality, 60);
  assert.equal(s.chainLog.flatMap((e) => e.fizzled).length, 1);
  assert.equal(s.chainLog.find((e) => e.listenerId === f2.id).fizzled.length, 1);
  assert.equal(s.chainLog.find((e) => e.listenerId === f1.id).fizzled.length, 0);
});
test('activate loop ends', () => {
  const s = loopBoard();
  runSeason(s, null);
  assert.ok(s.stats.maxWaves < 10, `waves ${s.stats.maxWaves}`);
  assert.equal(s.stats.waveCapHits, 0);
});
test('fire once ends ping-pong', () => {
  const run = (extra) => {
    const s = loopBoard(extra), c = {};
    s.chainLog = []; const push = s.chainLog.push.bind(s.chainLog);
    s.chainLog.push = (e) => { c[e.listenerId] = (c[e.listenerId] ?? 0) + 1; return push(e); };
    runSeason(s, null);
    return Object.values(c);
  };
  assert.ok(Math.max(...run()) > 1, 'T6 lets a relay fire again');
  const once = run({ fireOnce: true });
  assert.ok(once.length > 0);
  assert.equal(Math.max(...once), 1);
});

test('queue mode unchanged', () => {
  const s = handplayStart();
  runSeason(s, { genome: presetByName('Birch'), x: 3, y: 1 });
  assert.equal(s.vitality, 240);
});
test('wave cap counted', () => {
  const s = loopBoard({ waveCap: 2 });
  runSeason(s, null);
  assert.equal(s.stats.waveCapHits, 1);
});

// Task 3: event sources outside the chain.
const on = (type) => g(`On ${type}`, ['conifer'], { when: { on: type }, reach: { range: 1 }, do: [{ verb: 'add', amount: 10 }] });
test('roots hears only beside itself, wakes whole network', () => {
  const aspen = () => g('A', ['broadleaf'], { when: { on: 'neighbor planted' }, reach: { roots: true }, do: [{ verb: 'activate' }] });
  const fired = (x) => {
    const s = waves(), ids = [];
    const a = placeTree(s, aspen(), 1, 1);
    placeTree(s, relay(), 2, 1); placeTree(s, relay(), 3, 1);
    s.chainLog = []; const push = s.chainLog.push.bind(s.chainLog);
    s.chainLog.push = (e) => { ids.push(e.listenerId); return push(e); };
    runSeason(s, { genome: g('P', ['conifer'], { when: { on: 'death' }, reach: { range: 1 }, do: [] }), x, y: 1 });
    return ids.includes(a.id);
  };
  assert.equal(fired(4), false, 'planting beside the far end of the network');
  assert.equal(fired(0), true, 'planting beside Aspen');
});

test('neighbor planted fires', () => {
  const s = waves();
  placeTree(s, on('neighbor planted'), 2, 2);
  runSeason(s, { genome: presetByName('Oak'), x: 3, y: 2 });
  // Listener adds 10 to the new Oak (only tree in range). Oak timer not due (N 2).
  assert.equal(s.vitality, 10);
});
test('placed tree does not hear itself', () => {
  const s = waves();
  runSeason(s, { genome: on('neighbor planted'), x: 2, y: 2 });
  assert.equal(s.vitality, 0);
});
test('age death emits second run', () => {
  const s = waves();
  placeTree(s, presetByName('Birch'), 2, 2, { age: 3 });
  const l = placeTree(s, L(), 3, 2);
  placeTree(s, L(), 4, 2);
  runSeason(s, null);
  // Birch dies of age (4). L(3,2) hears, adds 10 to L(4,2); L(4,2) is 2 away from the Birch, does not hear.
  assert.equal(s.vitality, 10);
  assert.equal(s.chainLog.filter((e) => e.listenerId === l.id && e.event === 'death').length, 1);
});
test('newborn sleeps', () => {
  const s = waves({ breedMode: 'sprout' });
  placeTree(s, presetByName('Linden'), 2, 2, { countdown: [1] });
  placeTree(s, presetByName('Oak'), 3, 2, { age: 3, countdown: [9] });
  runSeason(s, null);
  const child = s.trees.find((t) => t.genome.lineage);
  assert.ok(child, 'sprout placed');
  assert.equal(child.asleep, true);
  runSeason(s, null);
  assert.equal(child.asleep, false);
});
test('remove emits after snag clear', () => {
  const s = waves();
  s.cells.get('3,2').snag = { tags: ['deadwood'], blight: false, fromId: 99 };
  placeTree(s, presetByName('Rowan'), 2, 2, { countdown: [1] });
  const r = placeTree(s, on('remove'), 4, 3);
  placeTree(s, presetByName('Yew'), 5, 3);
  runSeason(s, null);
  // Rowan add 20 then clears snag; listener (1 from snag) adds 10 to the Yew. 30.
  assert.equal(s.vitality, 30);
  assert.equal(s.chainLog.filter((e) => e.listenerId === r.id).length, 1);
});
test('create child on a snag fizzles, no crash', () => {
  const s = waves();
  s.cells.get('3,2').snag = { tags: ['deadwood'], blight: false, fromId: 99 };
  // Bred mix: deadwood SELECT with create child DO.
  const t = placeTree(s, g('Mix', ['flowering'], { when: { every: 1 }, reach: { range: 1 }, filter: { tags: ['deadwood'] }, do: [{ verb: 'change', op: 'create child' }] }), 2, 2, { countdown: [1] });
  runSeason(s, null);
  assert.equal(s.chainLog.find((e) => e.listenerId === t.id).fizzled.length, 1);
  assert.equal(s.stats.births, 0);
});

// Scoring modes (owner 2026-12-19). Expected values:
// chain: A wakes B; Birch at (3,1) boosts both (+0.5). B adds 10 per tree beside it: A, P, Birch = 30 points.
//   today = 30 x 1.5 = 45. CS-1 = 30 x (1 + 0.5 + 0.5) = 60. D: B = 30 x 1.5 = 45, A = (0 + 45) x 1.5 = 67.5.
const waker = () => g('A', ['broadleaf'], { when: { on: 'neighbor planted' }, reach: { range: 1 }, do: [{ verb: 'activate' }] });
const adder = () => g('B', ['broadleaf'], { when: { on: 'activate' }, reach: { range: 1 }, do: [{ verb: 'add', amount: 10 }] });
const quiet = () => g('P', ['conifer'], { when: { on: 'death' }, reach: { range: 1 }, do: [] });
const chain = (scoring) => {
  const s = waves({ scoring });
  placeTree(s, waker(), 2, 2); placeTree(s, adder(), 3, 2); placeTree(s, presetByName('Birch'), 3, 1);
  runSeason(s, { genome: quiet(), x: 2, y: 3 });
  return s.vitality;
};
test('scoring today, cs1, d on one chain', () => {
  assert.equal(chain('today'), 45);
  assert.equal(chain('cs1'), 60);
  assert.equal(chain('d'), 67.5);
});
// converge: A1 (2,2) and A2 (2,4) both hear P at (1,3) and both wake C at (3,3).
//   C adds 10 per tree beside it (A1, A2) = 20, fires once, m = 2: D = 20 x 1 x 2 = 40, split 20 back to each. Today = 20.
test('scoring d counts convergence once with x m', () => {
  const run = (scoring, extra = {}) => {
    const s = waves({ scoring, ...extra });
    placeTree(s, waker(), 2, 2); placeTree(s, waker(), 2, 4); placeTree(s, adder(), 3, 3);
    runSeason(s, { genome: quiet(), x: 1, y: 3 });
    return s.vitality;
  };
  assert.equal(run('d'), 40);
  assert.equal(run('today'), 40, 'T6: C fires once per waker, 20 + 20');
  assert.equal(run('today', { fireOnce: true }), 20, 'fire once, no x m');
  assert.equal(run('cs1', { fireOnce: true }), 20, 'CS-1 has no x m');
});
