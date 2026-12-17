import test from 'node:test';
import assert from 'node:assert/strict';
import { makeState, placeTree } from '../src/board.js';
import { CONFIG } from '../src/config.js';
import { REACTION_PRESETS } from '../src/presets.js';
import { placeStep, endSeason, startSeason, play } from '../src/economy.js';

const multi = () => makeState(1, { ...CONFIG, chainMode: 'waves', presetSet: 'reaction', seasonMode: 'multi' });
const P = (n) => structuredClone(REACTION_PRESETS.find((p) => p.name === n));

test('E1 second placement re-fires the network', () => {
  const s = multi();
  placeTree(s, P('Aspen'), 2, 1);
  const a = placeStep(s, P('Oak'), 1, 1); s.trees.at(-1).countdown = [99];
  const b = placeStep(s, P('Oak'), 3, 1);
  // Probed 2026-12-17: season-wide answered set gives [10, 10]; per-placement gives [10, 20].
  assert.deepEqual([a, b], [10, 20]);
});
test('E2 timers do not fire in a placement step', () => {
  const s = multi();
  placeTree(s, P('Oak'), 1, 1, { countdown: [1] });
  placeTree(s, P('Oak'), 2, 1, { countdown: [99] });
  assert.equal(placeStep(s, P('Alder'), 8, 8), 0);
  endSeason(s);
  assert.equal(s.vitality, 10);
  assert.equal(s.stats.gainPlayer, 0);
});
test('births go to the store at season end', () => {
  const s = multi();
  placeTree(s, P('Linden'), 1, 1, { countdown: [1] });
  placeTree(s, P('Oak'), 2, 1, { countdown: [99] });
  endSeason(s);
  assert.equal(s.store.length, 1);
  assert.equal(s.store[0].bornSeason, 0);
  assert.equal(s.season, 1);
});
test('startSeason deals 3 fresh pool cards and resets cost', () => {
  const s = multi(); s.placementsThisSeason = 2; s.energy = 1;
  startSeason(s);
  assert.equal(s.hand.length, 3);
  assert.equal(s.placementsThisSeason, 0);
  assert.equal(s.energy, 0);
  assert.throws(() => startSeason(makeState(1)), /multi mode needs chainMode waves/);
});

// n Alder seeds born before season 0, then a fresh season.
const seeded = (n) => {
  const s = multi();
  for (let i = 0; i < n; i++) s.store.push({ id: s.nextStoreId++, genome: P('Alder'), bornSeason: -1 });
  startSeason(s);
  return s;
};
const snap = (s) => structuredClone({ ...s, rng: s.rng.state() });

test('first play free, then 1, 2', () => {
  const s = seeded(3);
  assert.equal(play(s, { from: 'hand', index: 0, x: 0, y: 0 }).cost, 0);
  assert.equal(play(s, { from: 'hand', index: 0, x: 5, y: 5, pay: [1] }).cost, 1);
  assert.equal(play(s, { from: 'hand', index: 0, x: 9, y: 9, pay: [2, 3] }).cost, 2);
  assert.equal(s.store.length, 0);
  assert.equal(s.stats.converted, 3);
  assert.equal(s.stats.extraPlacements, 2);
});
test('rejected play changes nothing', () => {
  const s = seeded(2); play(s, { from: 'hand', index: 0, x: 0, y: 0 });
  const before = snap(s);
  assert.deepEqual(play(s, { from: 'hand', index: 0, x: 0, y: 0, pay: [1] }), { ok: false, reason: 'cell taken' });
  assert.deepEqual(play(s, { from: 'hand', index: 0, x: 4, y: 4 }), { ok: false, reason: 'not enough energy' });
  assert.deepEqual(snap(s), before);
});
test('pay with planted seed rejected', () => {
  const s = seeded(2); play(s, { from: 'hand', index: 0, x: 0, y: 0 });
  assert.equal(play(s, { from: 'store', id: 1, x: 4, y: 4, pay: [1] }).reason, 'card used as payment');
});
test('newborn not usable this season', () => {
  const s = seeded(0); s.store.push({ id: 9, genome: P('Oak'), bornSeason: s.season });
  assert.equal(play(s, { from: 'store', id: 9, x: 4, y: 4 }).reason, 'seed not available');
});
test('store item used once', () => {
  const s = seeded(1);
  assert.equal(play(s, { from: 'store', id: 1, x: 4, y: 4 }).ok, true);
  assert.equal(s.stats.hybridsPlanted, 1);
  assert.equal(play(s, { from: 'store', id: 1, x: 6, y: 6 }).reason, 'no such card');
});

test('snag rots after snagRot seasons', () => {
  const s = makeState(1, { ...CONFIG, chainMode: 'waves', presetSet: 'reaction', seasonMode: 'multi', snagRot: 2 });
  s.cells.get('4,4').snag = { tags: ['deadwood'], blight: false };
  endSeason(s);
  assert.ok(s.cells.get('4,4').snag); // 1 season old
  endSeason(s);
  assert.equal(s.cells.get('4,4').snag, null); // 2 seasons: gone, cell plantable
});
test('snagRot off by default: snag stays', () => {
  const s = multi();
  s.cells.get('4,4').snag = { tags: ['deadwood'], blight: false };
  for (let i = 0; i < 20; i++) endSeason(s);
  assert.ok(s.cells.get('4,4').snag);
  assert.equal(s.cells.get('4,4').snag.age, undefined);
});

test('lifeScale 2: Birch (lifespan 4) lives 8 seasons', () => {
  const s = makeState(1, { ...CONFIG, chainMode: 'waves', presetSet: 'reaction', seasonMode: 'multi', lifeScale: 2 });
  placeTree(s, P('Birch'), 4, 4);
  for (let i = 0; i < 7; i++) endSeason(s);
  assert.equal(s.trees.length, 1); // age 7 < 4 x 2
  endSeason(s);
  assert.equal(s.trees.length, 0); // age 8 reaches 8
  assert.equal(s.cells.get('4,4').snag.blight, false); // age death: normal snag
});
