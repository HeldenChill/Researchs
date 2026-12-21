// Preflight (handoff section 1). Serial: node --test --test-concurrency=1 preflight.test.mjs
// Synthetic boards appear ONLY here, to check the scan, plans and accounting. Measurements never use them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { placeTree } from '../../../src/board.js';
import { REACTION_PRESETS } from '../../../src/presets.js';
import { BOTS } from '../../../src/bots.js';
import { availableSeeds } from '../../../src/economy.js';
import * as L from './lib.mjs';

const preset = (n) => structuredClone(REACTION_PRESETS.find((p) => p.name === n));
const EMITTED = ['neighbor planted', 'death', 'remove', 'activate', 'birth']; // waves.js / economy.js / boardbreed.js emit calls

test('config, roster and starting state', () => {
  const s = L.newGame(2201);
  assert.equal(s.size, 8); assert.equal(s.cfg.scoring, 'd'); assert.equal(s.cfg.chainMode, 'waves'); assert.equal(s.cfg.mutationChance, 0);
  assert.equal(s.cfg.soilModel, 'scalar'); assert.equal(s.cfg.seasonMode, 'multi');
  assert.deepEqual(s.pool.map((p) => p.name), ['Oak', 'Birch', 'Aspen', 'Linden', 'Rowan', 'Willow', 'Strangler Fig', 'Yew', 'Elder', 'Hawthorn']);
  assert.ok(L.soilZero(s)); assert.equal(s.trees.length, 0); assert.equal(s.store.length, 0); assert.equal(s.vitality, 0);
  for (const p of s.pool) for (const r of p.rules) {
    if (r.when.on) assert.ok(EMITTED.includes(r.when.on), `${p.name} listens to ${r.when.on}`);
    assert.ok(!r.do.some((d) => d.to === 'soil' || d.to === 'potential'), `${p.name} writes soil`);
  }
  assert.ok(L.isFigLike(preset('Strangler Fig')) && L.isClearer(preset('Rowan')) && L.isWaker(preset('Aspen')));
  assert.ok(!L.isFigLike(preset('Oak')) && !L.isClearer(preset('Oak')) && !L.isWaker(preset('Oak')));
});

test('farmerLoop equals BOTS.farmer for 3 seeds x 16 seasons', () => {
  for (const seed of [2201, 2207, 2224]) {
    const a = L.newGame(seed), b = L.newGame(seed);
    for (let k = 0; k < 16; k++) {
      L.doStart(a); L.doStart(b);
      L.farmerLoop(a); BOTS.farmer(b);
      L.doEnd(a); L.doEnd(b);
      assert.equal(L.stateHash(a), L.stateHash(b), `seed ${seed} season ${k}`);
    }
  }
});

test('clone independence and exact replay', () => {
  const s = L.newGame(2203);
  for (let k = 0; k < 6; k++) { L.doStart(s); L.farmerLoop(s); L.doEnd(s); }
  L.doStart(s);
  const h = L.stateHash(s), c1 = L.clone(s), c2 = L.clone(s);
  assert.equal(L.stateHash(c1), h);
  L.farmerLoop(c1); L.doEnd(c1);
  assert.equal(L.stateHash(s), h, 'original untouched');
  L.farmerLoop(c2); L.doEnd(c2);
  assert.equal(L.stateHash(c1), L.stateHash(c2), 'same actions, same result');
  assert.equal(L.stateHash(L.replay(2203, c1.actions)), L.stateHash(c1), 'replay from seed');
  assert.equal(s.actions.length + 0 < c1.actions.length, true);
});

test('matched draws: same hands, own RNG untouched', () => {
  const a = L.newGame(2201), b = L.newGame(2202);
  const ra = a.rng.state(), rb = b.rng.state();
  L.doStart(a, 12345); L.doStart(b, 12345);
  assert.equal(L.handHash(a), L.handHash(b));
  assert.equal(a.rng.state(), ra); assert.equal(b.rng.state(), rb);
});

test('costs 0, 1, 2 and payment rules on a game that earned its seeds', () => {
  const s = L.newGame(2201);
  let k = 0;
  while (availableSeeds(s).length < 4 && k++ < 40) { L.doStart(s); L.doEnd(s); if (s.trees.length < 6) { L.doStart(s); L.farmerLoop(s); L.doEnd(s); } }
  // if this seed never earns 4 seeds the test cannot run: fail loudly rather than inject
  assert.ok(availableSeeds(s).length >= 4, 'needs 4 earned seeds');
  L.doStart(s);
  const seeds = availableSeeds(s).map((it) => it.id);
  const free = [...s.cells.values()].filter((c) => !c.tree && !c.snag);
  assert.equal(L.doPlay(s, { from: 'hand', index: 0, x: free[0].x, y: free[0].y, pay: [] }).cost, 0);
  assert.equal(L.doPlay(s, { from: 'hand', index: 0, x: free[1].x, y: free[1].y, pay: [] }).ok, false, 'second needs payment');
  assert.equal(L.doPlay(s, { from: 'store', id: seeds[0], x: free[1].x, y: free[1].y, pay: [seeds[0]] }).reason, 'card used as payment');
  assert.equal(L.doPlay(s, { from: 'hand', index: 0, x: free[1].x, y: free[1].y, pay: [seeds[0], seeds[0]] }).reason, 'bad payment');
  const h = L.stateHash(s);
  assert.equal(L.doPlay(s, { from: 'hand', index: 0, x: free[1].x, y: free[1].y, pay: [seeds[0]] }).cost, 1);
  assert.notEqual(L.stateHash(s), h);
  assert.equal(L.doPlay(s, { from: 'hand', index: 0, x: free[2].x, y: free[2].y, pay: [seeds[1]] }).ok, false, 'third needs 2');
  assert.equal(L.doPlay(s, { from: 'hand', index: 0, x: free[2].x, y: free[2].y, pay: [seeds[1], seeds[2]] }).cost, 2);
});

// Synthetic layout from the handoff (test only): Aspen (1,2), Rowan (2,2), Fig (3,2), Oak victim (3,3), trigger (0,2).
function layout() {
  const s = L.newGame(9);
  const A = placeTree(s, preset('Aspen'), 1, 2), R = placeTree(s, preset('Rowan'), 2, 2), F = placeTree(s, preset('Strangler Fig'), 3, 2), V = placeTree(s, preset('Oak'), 3, 3);
  V.age = 3;
  L.doStart(s);
  s.store.push({ id: 900, bornSeason: -1, genome: preset('Birch') }); // synthetic seed, test only
  return { s, A, R, F, V };
}

test('scan nominates route B on the handoff layout; geometry as claimed', () => {
  const { s, F, V } = layout();
  const sc = L.scan(s);
  assert.ok(sc.nominated, JSON.stringify(sc.candidates.map((c) => [c.route, c.stage])));
  assert.equal(sc.nominated.route, 'B'); assert.equal(sc.nominated.figId, F.id); assert.equal(sc.nominated.victim.id, V.id);
  assert.deepEqual(sc.nominated.triggerCell, { x: 0, y: 1 });
  assert.deepEqual(sc.nominated.pay, { trigger: [], successor: [900] });
});

test('plans from one frozen state: replant opens and fills the site; save ends; keep avoids the kill', () => {
  const { s, V } = layout();
  const op = L.scan(s).nominated;
  const rp = L.clone(s), r = L.runPlan(rp, op, 'replant');
  assert.ok(r.trigger.ok && r.trigger.victimDead && r.trigger.cleared, JSON.stringify(r));
  assert.equal(r.actions.at(-1).ok, true); assert.equal(r.actions.at(-1).cost, 1);
  assert.equal(rp.cells.get('3,3').tree?.genome.name, op.cards.successor.name);
  assert.ok(L.soilZero(rp));
  const el = L.clone(s), e = L.runPlan(el, op, 'elsewhere');
  assert.ok(e.successorAt && !(e.successorAt.x === 3 && e.successorAt.y === 3)); assert.ok(el.cells.get('3,3').tree === null);
  const sv = L.clone(s), v = L.runPlan(sv, op, 'save');
  assert.equal(sv.placementsThisSeason, 1); assert.equal(sv.store.length, 1);
  const kp = L.clone(s); L.runPlan(kp, op, 'keep');
  assert.ok(kp.trees.some((t) => t.id === V.id), 'victim alive after keep');
});

test('route A on a synthetic board: fig, trigger, successor cost 0, 1, 2', () => {
  const s = L.newGame(9);
  placeTree(s, preset('Aspen'), 1, 2); placeTree(s, preset('Rowan'), 2, 2); const V = placeTree(s, preset('Oak'), 3, 3);
  L.doStart(s);
  s.hand = [preset('Strangler Fig'), preset('Yew'), preset('Birch')];
  for (let i = 0; i < 3; i++) s.store.push({ id: 900 + i, bornSeason: -1, genome: preset('Hawthorn') });
  const op = L.scan(s).nominated;
  assert.equal(op?.route, 'A', JSON.stringify(L.scan(s).candidates));
  const c = L.clone(s), r = L.runPlan(c, op, 'replant');
  assert.deepEqual(r.actions.map((a) => a.cost), [0, 1, 2], JSON.stringify(r.actions));
  assert.ok(!c.trees.some((t) => t.id === V.id));
});

test('paired summary accounting on synthetic records', () => {
  assert.deepEqual(L.pairedSummary([3, -1, 0, 5, NaN]), { n: 4, median: 1.5, min: -1, max: 5, wins: 2, ties: 1, losses: 1 });
  assert.equal(L.median([]), null);
});

test('smoke, non-study seed 9: builder 24 seasons and every plan for 12 ends without errors', () => {
  const s = L.newGame(9), b = L.makeBuilder();
  for (let k = 0; k < 24; k++) { L.doStart(s); L.scan(s); b.step(s); L.doEnd(s); assert.ok(L.soilZero(s)); }
  assert.ok(b.placed.length > 0);
  for (const plan of L.PLANS) {
    const { s: base } = layout();
    const op = L.scan(base).nominated, c = L.clone(base), w = { done: null };
    L.runPlan(c, op, plan); L.doEnd(c);
    for (let e = 2; e <= 12; e++) { L.doStart(c, L.fnv(`x|${c.season}`)); if (plan === 'wait') L.waitSeason(c, op, w); else L.farmerLoop(c); L.doEnd(c); }
    assert.ok(L.soilZero(c));
  }
});
