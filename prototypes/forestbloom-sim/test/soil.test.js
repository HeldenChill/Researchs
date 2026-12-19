// Soil Language v1 (design 2026-12-19). Cells carry M0 (fixed), Mc (spendable) and P (Potential).
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeState, placeTree } from '../src/board.js';
import { CONFIG } from '../src/config.js';
import { cloneState } from '../src/agent.js';
import { REACTION_PRESETS } from '../src/presets.js';

const FLAT = { type: 'uniform', m0: 1, p: 0 };
const v1 = (extra = {}, seed = 1) => makeState(seed, { ...CONFIG, chainMode: 'waves', scoring: 'd', soilModel: 'v1', soilMap: FLAT, snagRot: Infinity, ...extra });
const land = (s) => [...s.cells.values()].map((c) => [c.m0, c.mc, c.p]);
const at = (s, x, y) => s.cells.get(`${x},${y}`);
const close = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-9, `${msg ?? ''} ${a} vs ${b}`);

// ---- Task 1: state and geography
test('map is reproducible, seeded and starts with no cultivated Mult', () => {
  const map = { soilMap: CONFIG.soilMap };
  assert.deepEqual(land(v1(map, 5)), land(v1(map, 5)));
  assert.notDeepEqual(land(v1(map, 5)), land(v1(map, 6)));
  assert.ok(land(v1(map, 5)).every(([m0, mc, p]) => m0 >= 0.5 && m0 <= 1.5 && mc === 0 && p >= 0 && p <= 8));
});
test('map is coherent and offers poor land with Potential and good land without', () => {
  let near = 0, far = 0, n = 0, poorRich = 0, goodEmpty = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const s = v1({ soilMap: CONFIG.soilMap }, seed);
    for (const c of s.cells.values()) {
      if (c.m0 < 1 && c.p > 4) poorRich++;
      if (c.m0 > 1 && c.p < 4) goodEmpty++;
      if (c.x < 6) { near += Math.abs(c.m0 - at(s, c.x + 1, c.y).m0); far += Math.abs(c.m0 - at(s, c.x + 6, c.y).m0); n++; }
    }
  }
  assert.ok(near / n < far / n / 2, `${near / n} ${far / n}`);
  assert.ok(poorRich > 100 && goodEmpty > 100);
});
test('map draws do not disturb the game RNG', () => {
  assert.equal(v1({ soilMap: CONFIG.soilMap }, 9).rng.state(), makeState(9).rng.state());
});
test('scalar cells are unchanged and v1 needs waves plus scoring d', () => {
  assert.deepEqual(Object.keys(at(makeState(1), 0, 0)), ['x', 'y', 'tree', 'snag', 'soil']);
  assert.throws(() => v1({ scoring: 'today' }), /scoring/);
  assert.throws(() => v1({ chainMode: 'queue' }), /waves/);
  for (const bad of [{ soilK: 0 }, { soilK: NaN }, { soilDelta: -1 }, { soilMap: { type: 'uniform', m0: -1, p: 0 } }, { soilModel: 'v2' }])
    assert.throws(() => v1(bad), Error, JSON.stringify(bad));
});
test('clone isolation', () => {
  const s = v1({ soilMap: CONFIG.soilMap }), before = structuredClone(land(s));
  const c = cloneState(s);
  at(c, 3, 3).p += 5; at(c, 3, 3).mc += 5; c.stats.soil.converted += 1;
  assert.deepEqual(land(s), before);
  assert.equal(s.stats.soil.converted, 0);
});

// ---- Task 2: operations
import { runSeason } from '../src/season.js';
import { multiplier } from '../src/rules.js';
import { runWaves } from '../src/waves.js';
import { validateSentence, genomeToSentences, SOIL_WORDS } from '../src/vocab.js';

const g = (name, rules, extra = {}) => ({ name, tags: [name], lifespan: 99, breedAge: 99, breedCooldown: 3, rules: [rules].flat(), ...extra });
const timer = (step, reach = { range: 0 }, every = 1) => ({ when: { every }, reach, kind: 'cells', do: [step].flat() });
const deposit = (amount) => ({ verb: 'add', amount, to: 'potential' });
const convert = (amount) => ({ verb: 'convert', amount });
const pull = (amount) => ({ verb: 'transfer', amount, dir: 'in' });
const push = (amount) => ({ verb: 'transfer', amount, dir: 'out' });
const E = { range: 1, shape: 'cross' };
const soilOps = (s) => s.chainLog.flatMap((e) => e.soil ?? []);

test('deposit adds Potential only, also on empty cells', () => {
  const s = v1();
  placeTree(s, g('D', timer(deposit(3), { parts: [{ range: 0 }, E] })), 5, 5);
  runSeason(s, null);
  for (const [x, y] of [[5, 5], [4, 5], [6, 5], [5, 4], [5, 6]]) assert.deepEqual([at(s, x, y).mc, at(s, x, y).p], [0, 3]);
  assert.equal(at(s, 4, 4).p, 0);
  assert.equal(s.vitality, 0);
});
test('without kind cells a rule reaches cells with living trees only', () => {
  const s = v1();
  placeTree(s, g('D', { when: { every: 1 }, reach: { range: 1 }, do: [deposit(3)] }), 5, 5);
  placeTree(s, g('N', []), 6, 5);
  runSeason(s, null);
  assert.equal(at(s, 6, 5).p, 3);
  assert.equal(at(s, 4, 5).p, 0);
});
test('convert spends Potential at rate k, clamped to stock', () => {
  const s = v1({ soilK: 0.5 });
  at(s, 5, 5).p = 3;
  placeTree(s, g('C', timer(convert(2))), 5, 5);
  runSeason(s, null);
  assert.deepEqual([at(s, 5, 5).mc, at(s, 5, 5).p], [1, 1]);
  runSeason(s, null);
  assert.deepEqual([at(s, 5, 5).mc, at(s, 5, 5).p], [1.5, 0]);
  runSeason(s, null);
  assert.deepEqual([at(s, 5, 5).mc, at(s, 5, 5).p], [1.5, 0]);
  assert.deepEqual(soilOps(s).map((o) => [o.op, o.requested, o.actual]), [['convert', 2, 2], ['convert', 2, 1], ['convert', 2, 0]]);
  assert.equal(at(s, 5, 5).m0, 1);
});
test('transfer conserves Potential and never moves Mult', () => {
  const s = v1();
  Object.assign(at(s, 4, 5), { p: 3, mc: 2, m0: 1.5 });
  placeTree(s, g('T', { when: { every: 1 }, reach: { range: 1 }, kind: 'cells', do: [pull(5)] }), 5, 5);
  runSeason(s, null);
  assert.deepEqual([at(s, 4, 5).p, at(s, 5, 5).p], [0, 3]);
  assert.deepEqual([at(s, 4, 5).mc, at(s, 4, 5).m0, at(s, 5, 5).mc, at(s, 5, 5).m0], [2, 1.5, 0, 1]);
});
test('push sends to targets in cell order until empty', () => {
  const s = v1();
  at(s, 5, 5).p = 5;
  placeTree(s, g('T', timer(push(2), E)), 5, 5);
  runSeason(s, null);
  assert.deepEqual([at(s, 5, 4).p, at(s, 4, 5).p, at(s, 6, 5).p, at(s, 5, 6).p, at(s, 5, 5).p], [2, 2, 1, 0, 0]);
});
test('self transfer is a no-op', () => {
  const s = v1();
  at(s, 5, 5).p = 4;
  placeTree(s, g('T', timer(push(3))), 5, 5);
  runSeason(s, null);
  assert.equal(at(s, 5, 5).p, 4);
  assert.equal(soilOps(s)[0].actual, 0);
  assert.equal(s.stats.soil.transferred, 0);
});
test('contention: the older tree is served first and stock never goes below zero', () => {
  const s = v1();
  at(s, 5, 5).p = 5;
  placeTree(s, g('T1', timer(pull(4), E)), 6, 5);
  placeTree(s, g('T2', timer(pull(4), E)), 4, 5);
  runSeason(s, null);
  assert.deepEqual([at(s, 6, 5).p, at(s, 4, 5).p, at(s, 5, 5).p], [4, 1, 0]);
});
test('one wave runs deposit, transfer, convert; Mult counts from the next wave', () => {
  const s = v1();
  placeTree(s, g('C', timer(convert(2))), 5, 5);       // oldest, still converts last
  placeTree(s, g('T', timer(push(2), { range: 1 })), 6, 6); // pushes north-west first
  placeTree(s, g('D', timer(deposit(2))), 7, 7);
  at(s, 6, 6).p = 2;
  runSeason(s, null);
  assert.equal(at(s, 5, 5).mc, 0.5, 'transferred Potential converted in the same wave');
  assert.ok(s.chainLog.every((e) => e.own === 1), 'captured before conversion');
});
test('Mult made in wave 1 scores and pays depletion when used in wave 2 of the same run', () => {
  const s = v1({ soilDelta: 0.75 });
  at(s, 6, 5).p = 4;
  placeTree(s, g('C', { when: { every: 1 }, reach: E, filter: { tags: ['S'] }, do: [convert(4), { verb: 'activate' }] }), 5, 5);
  placeTree(s, g('S', { when: { on: 'activate' }, reach: E, filter: { tags: ['C'] }, do: [{ verb: 'add', amount: 10 }] }), 6, 5);
  runSeason(s, null);
  assert.equal(s.vitality, 20);
  assert.equal(at(s, 6, 5).mc, 0.25);
});
test('no passive conversion or spread', () => {
  const s = v1({ soilMap: CONFIG.soilMap }), before = structuredClone(land(s));
  placeTree(s, g('N', []), 5, 5);
  for (let i = 0; i < 20; i++) runSeason(s, null);
  assert.deepEqual(land(s), before);
});
test('no caps', () => {
  const s = v1();
  at(s, 5, 5).p = 1e6;
  placeTree(s, g('C', timer([deposit(1e6), convert(2e6)])), 5, 5);
  runSeason(s, null);
  assert.equal(at(s, 5, 5).mc, 5e5);
});
test('own = M0 + Mc + boosts + graft, neutral 1 counted once', () => {
  const s = v1();
  Object.assign(at(s, 5, 5), { m0: 1.5, mc: 0.75, p: 100 });
  const t = placeTree(s, g('S', []), 5, 5); t.level = 1;
  placeTree(s, g('B', { when: { always: true }, reach: { range: 1 }, do: [{ verb: 'boost', amount: 0.5 }] }), 5, 4);
  assert.equal(multiplier(s, t), 1.5 + 0.75 + 0.5 + 0.5);
});
test('stock word add to soil deposits Potential under v1, existing roster untouched', () => {
  const s = v1(), alder = structuredClone(REACTION_PRESETS.find((p) => p.name === 'Alder'));
  placeTree(s, alder, 5, 5, { countdown: [1] }); placeTree(s, g('N', []), 5, 4);
  runSeason(s, null);
  assert.deepEqual([at(s, 5, 4).p, at(s, 5, 4).mc, at(s, 5, 4).soil], [1, 0, 0]);
});
test('vocabulary: deposit is add to potential; transfer and convert are the two new words', () => {
  assert.deepEqual(SOIL_WORDS.map((w) => w.word), ['transfer', 'convert']);
  const ok = (step) => genomeToSentences(g('X', timer(step))).map(validateSentence)[0];
  for (const st of [deposit(2), deposit({ read: 'target age', times: 1 }), convert(2), pull(1), push(1)]) assert.deepEqual(ok(st).errors, [], JSON.stringify(st));
  for (const st of [deposit(-1), convert(-1), convert(undefined), { verb: 'transfer', amount: 1 }, { verb: 'transfer', amount: 1, dir: 'up' }, { verb: 'convert', amount: 1, to: 'potential' }, { verb: 'add', amount: 1, dir: 'in' }])
    assert.equal(ok(st).ok, false, JSON.stringify(st));
  assert.equal(genomeToSentences(g('X', timer(convert(1))))[0].kind, 'cells');
});
test('only known targets of add: cultivated or natural Mult cannot be deposited', () => {
  for (const to of ['mc', 'm0', 'mult']) assert.equal(validateSentence({ actor: 'tree', when: { every: 1 }, reach: { range: 0 }, do: [{ verb: 'add', amount: 1, to }] }).ok, false);
});

// ---- Task 3: Shape D and depletion
// A wakes B, B wakes C. Each adds 10 to one tagged neighbour, so each base is 10. D is a silent target for C.
const link = (name, next, when) => g(name, { when, reach: E, filter: { tags: [next] }, do: [{ verb: 'add', amount: 10 }, { verb: 'activate' }] });
const chain3 = (extra, mults = {}) => {
  const s = v1(extra);
  placeTree(s, link('A', 'B', { every: 1 }), 2, 2); placeTree(s, link('B', 'C', { on: 'activate' }), 3, 2);
  placeTree(s, link('C', 'D', { on: 'activate' }), 4, 2); placeTree(s, g('D', []), 5, 2);
  const x = { A: 2, B: 3, C: 4 };
  for (const [n, m] of Object.entries(mults)) Object.assign(at(s, x[n], 2), m);
  return s;
};
test('the same land is worth 30, 40, 50 or 60 by position', () => {
  const run = (m) => { const s = chain3({}, m); runSeason(s, null); return s.vitality; };
  assert.equal(run({}), 30);
  assert.equal(run({ C: { m0: 2 } }), 40);
  assert.equal(run({ B: { m0: 2 } }), 50);
  assert.equal(run({ A: { m0: 2 } }), 60);
  assert.equal(run({ A: { mc: 1 } }), 60, 'cultivated Mult scores the same');
});
const scorer = () => [g('S', { when: { every: 1 }, reach: E, filter: { tags: ['D'] }, do: [{ verb: 'add', amount: 10 }] }), g('D', [])];
test('four productive fires use 2.5, 2, 1.5, 1', () => {
  const s = v1({ soilDelta: 0.5 });
  at(s, 2, 2).mc = 1.5;
  const [a, b] = scorer(); placeTree(s, a, 2, 2); placeTree(s, b, 3, 2);
  for (let i = 0; i < 4; i++) runSeason(s, null);
  assert.deepEqual(s.chainLog.map((e) => e.own), [2.5, 2, 1.5, 1]);
  assert.equal(s.vitality, 70);
  assert.deepEqual([at(s, 2, 2).mc, at(s, 2, 2).m0], [0, 1]);
  assert.equal(s.stats.soil.depleted, 1.5);
});
test('partial reserve gives its full bonus, then reaches zero; Potential is not refunded', () => {
  const s = v1({ soilDelta: 0.5 });
  Object.assign(at(s, 2, 2), { mc: 0.2, p: 7 });
  const [a, b] = scorer(); placeTree(s, a, 2, 2); placeTree(s, b, 3, 2);
  runSeason(s, null);
  close(s.vitality, 12);
  assert.deepEqual([at(s, 2, 2).mc, at(s, 2, 2).p], [0, 7]);
});
const relay = (name, next, when) => g(name, { when, reach: E, filter: { tags: [next] }, do: [{ verb: 'activate' }] });
test('zero-base relay pays only when value returns through it', () => {
  for (const [productive, left] of [[true, 0.75], [false, 1]]) {
    const s = v1();
    for (const x of [2, 3]) at(s, x, 2).mc = 1;
    placeTree(s, relay('A', 'B', { every: 1 }), 2, 2);
    placeTree(s, productive ? link('B', 'D', { on: 'activate' }) : relay('B', 'D', { on: 'activate' }), 3, 2);
    placeTree(s, g('D', []), 4, 2);
    runSeason(s, null);
    assert.equal(at(s, 2, 2).mc, left); assert.equal(at(s, 3, 2).mc, left);
    assert.equal(s.vitality, productive ? 40 : 0);
  }
});
test('pure soil action pays nothing', () => {
  const s = v1();
  Object.assign(at(s, 5, 5), { mc: 1, p: 4 });
  placeTree(s, g('C', timer(convert(1))), 5, 5);
  runSeason(s, null);
  assert.equal(at(s, 5, 5).mc, 1.25);
});
test('three wakers: value x 3, one charge', () => {
  const s = v1();
  at(s, 3, 3).mc = 1;
  for (const [x, y] of [[2, 3], [4, 3], [3, 4]]) placeTree(s, relay('W', 'S', { every: 1 }), x, y);
  placeTree(s, g('S', { when: { on: 'activate' }, reach: E, filter: { tags: ['D'] }, do: [{ verb: 'add', amount: 10 }] }), 3, 3);
  placeTree(s, g('D', []), 3, 2);
  runSeason(s, null);
  assert.equal(s.vitality, 60); // 10 x 2 x 3, split 20 each to wakers at x 1
  assert.equal(at(s, 3, 3).mc, 0.75);
});
test('two productive rules of one tree in one run: one charge', () => {
  const s = v1();
  at(s, 2, 2).mc = 1;
  const [a, b] = scorer(); a.rules.push(structuredClone(a.rules[0]));
  placeTree(s, a, 2, 2); placeTree(s, b, 3, 2);
  runSeason(s, null);
  assert.equal(s.vitality, 40);
  assert.equal(at(s, 2, 2).mc, 0.75);
});
test('a firing tree that dies in the run still depletes its cell; the next tree inherits the rest', () => {
  const s = v1();
  Object.assign(at(s, 2, 2), { mc: 1 });
  const [a, b] = scorer(); placeTree(s, a, 2, 2); placeTree(s, b, 3, 2);
  placeTree(s, g('K', { when: { every: 1 }, reach: E, filter: { tags: ['S'] }, do: [{ verb: 'change', op: 'remove' }] }), 2, 3);
  runSeason(s, null);
  assert.equal(at(s, 2, 2).tree, null);
  assert.equal(at(s, 2, 2).mc, 0.75);
  at(s, 2, 2).snag = null;
  const t = placeTree(s, scorer()[0], 2, 2);
  assert.equal(multiplier(s, t), 1.75);
});
test('a tree fires in several placement runs of a season and pays in each', () => {
  const s = v1();
  at(s, 2, 2).mc = 1;
  const [a, b] = scorer(); a.rules[0].when = { on: 'neighbor planted' }; a.rules[0].reach = { range: 1 };
  placeTree(s, a, 2, 2); placeTree(s, b, 3, 2);
  for (const [x, y] of [[1, 1], [1, 2]]) placeStep(s, g('N', []), x, y);
  assert.equal(at(s, 2, 2).mc, 0.5);
});
test('no-depletion control keeps Mc', () => {
  const s = chain3({ soilDelta: 0 }, { A: { mc: 1 } });
  for (let i = 0; i < 5; i++) runSeason(s, null);
  assert.equal(at(s, 2, 2).mc, 1);
  assert.equal(s.vitality, 300);
});
test('M0 = 0 scores 0 without NaN, and still counts as productive', () => {
  const s = v1();
  Object.assign(at(s, 4, 2), { m0: 0 });
  const c = chain3({}, { A: { m0: 0 } });
  runSeason(c, null);
  assert.equal(c.vitality, 0);
  assert.equal(c.stats.soil.charges, 3);
});

// ---- Task 4: death deposits
import { placeStep, endSeason, startSeason } from '../src/economy.js';
import { ageAndBlight } from '../src/season.js';
import { BOTS } from '../src/bots.js';
import { ECONOMY_CFG } from '../src/economy-run.js';
import { EXAMPLES } from '../src/soil-examples.js';
import { formatChain } from '../src/replay.js';

test('age death deposits the genome legacy once; snag clearing and rot add nothing', () => {
  const s = v1({ snagRot: 2 });
  placeTree(s, g('O', [], { lifespan: 3, legacy: 6 }), 5, 5, { age: 2 });
  runSeason(s, null);
  assert.equal(at(s, 5, 5).p, 6);
  assert.ok(at(s, 5, 5).snag);
  for (let i = 0; i < 4; i++) runSeason(s, null);
  assert.equal(at(s, 5, 5).snag, null);
  assert.equal(at(s, 5, 5).p, 6);
});
test('clearing a snag with remove adds nothing', () => {
  const s = v1();
  at(s, 5, 5).snag = { tags: ['deadwood'], blight: false };
  placeTree(s, g('R', { when: { every: 1 }, reach: E, filter: { tags: ['deadwood'] }, do: [{ verb: 'change', op: 'remove' }] }), 5, 6);
  runSeason(s, null);
  assert.equal(at(s, 5, 5).snag, null);
  assert.equal(at(s, 5, 5).p, 0);
});
test('removal pays by age; young removal uses the early yield', () => {
  // life 10, legacy 10, oldAgeMargin 2. Age 4: 10 x 0.4 x 0.5 = 2. Age 8 counts as old: 10 x 0.8 = 8.
  for (const [age, want] of [[4, 2], [8, 8]]) {
    const s = v1();
    placeTree(s, g('S', [], { lifespan: 10, legacy: 10 }), 5, 5, { age });
    for (const y of [4, 6]) placeTree(s, g('K', { when: { every: 1 }, reach: E, filter: { tags: ['S'] }, do: [{ verb: 'change', op: 'remove' }] }), 5, y);
    runSeason(s, null);
    assert.equal(at(s, 5, 5).p, want, 'two removers, one deposit');
    assert.equal(s.stats.soil.deaths, 1);
  }
});
test('blight death deposits once with the early yield', () => {
  const s = v1();
  at(s, 5, 5).snag = { tags: ['deadwood', 'blight', 'S'], blight: true };
  placeTree(s, g('S', [], { lifespan: 10, legacy: 10 }), 5, 6, { age: 3 }); // age becomes 4 first
  ageAndBlight(s);
  assert.equal(at(s, 5, 6).tree, null);
  assert.equal(at(s, 5, 6).p, 2);
  assert.equal(s.stats.soil.deaths, 1);
});
test('legacy defaults to cfg.soilLegacy, lifeScale stretches life', () => {
  const s = v1({ lifeScale: 2, soilLegacy: 4 });
  placeTree(s, g('O', [], { lifespan: 2 }), 5, 5, { age: 3 });
  ageAndBlight(s);
  assert.equal(at(s, 5, 5).p, 4);
});
test('books balance over full bot games with the example trees', () => {
  const used = { converted: 0, transferred: 0, deathDeposited: 0, depleted: 0, deposited: 0 };
  for (const bot of ['farmer', 'network', 'saver', 'spreader']) for (const seed of [1, 2]) {
    const cfg = { ...ECONOMY_CFG, scoring: 'd', soilModel: 'v1', years: 8 };
    const s = makeState(seed, cfg), p0 = land(s).reduce((a, c) => a + c[2], 0), m0 = land(s).map((c) => c[0]);
    s.pool.push(...structuredClone(EXAMPLES));
    for (let i = 0; i < 32; i++) { startSeason(s); BOTS[bot](s); endSeason(s); }
    const L = s.stats.soil, sum = (i) => land(s).reduce((a, c) => a + c[i], 0);
    for (const k of Object.keys(used)) used[k] += L[k];
    assert.ok(Math.abs(sum(2) - (p0 + L.deposited + L.deathDeposited - L.converted)) < 1e-6);
    assert.ok(Math.abs(sum(1) - (cfg.soilK * L.converted - L.depleted)) < 1e-6);
    assert.deepEqual(land(s).map((c) => c[0]), m0);
    assert.ok(land(s).every((c) => c[1] >= 0 && c[2] >= 0));
    assert.equal(L.nonFinite, 0);
  }
  assert.ok(Object.values(used).every((x) => x > 0), JSON.stringify(used));
});
test('v1 games repeat exactly', () => {
  const run = () => { const s = makeState(3, { ...ECONOMY_CFG, scoring: 'd', soilModel: 'v1' }); s.pool.push(...structuredClone(EXAMPLES));
    for (let i = 0; i < 24; i++) { startSeason(s); BOTS.farmer(s); endSeason(s); } return [s.vitality, land(s)]; };
  assert.deepEqual(run(), run());
});
test('replay prints soil actions and charges', () => {
  const s = v1({ soilDelta: 0.5 });
  Object.assign(at(s, 2, 2), { mc: 1, p: 1 });
  const [a, b] = scorer(); a.rules[0].do.push(convert(3)); a.rules[0].kind = 'cells';
  placeTree(s, a, 2, 2); placeTree(s, b, 3, 2); at(s, 3, 2).p = 1;
  runSeason(s, null);
  const txt = formatChain(s, 0).join('\n');
  assert.match(txt, /convert 3,2 1\/3/);
  assert.match(txt, /charge 2,2 -0\.5 left 0\.5/);
});
