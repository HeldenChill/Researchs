// node --test audit/audit-check.mjs
process.env.ENGINE = 'guardtrace';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { category, RULES, horizonFlip, vec, missingRuns, loadRoster, clusterSkipPairs } from './lib.mjs';
const { noOpp, strict } = RULES;
const O = [100, 100, 100, 100, 100];
test('tie mixtures: one win + four ties is a win under noOpp and undecided under strict', () => {
  const k = category([200, 100, 100, 100, 100], O);
  assert.equal(k.cat, 'W+T'); assert.equal(k.t, 4);
  assert.equal(noOpp(k), 1); assert.ok(Number.isNaN(strict(k)));
  const l = category([100, 100, 10, 100, 100], O);
  assert.equal(l.cat, 'L+T'); assert.equal(noOpp(l), -1); assert.ok(Number.isNaN(strict(l)));
});
test('opposite signs are undecided under both rules', () => {
  const k = category([200, 10, 100, 100, 100], O);
  assert.equal(k.cat, 'X'); assert.ok(Number.isNaN(noOpp(k))); assert.ok(Number.isNaN(strict(k)));
});
test('all ties and unanimous outcomes agree under both rules', () => {
  assert.equal(noOpp(category([104, 96, 100, 100, 100], O)), 0); assert.equal(strict(category(O, O)), 0);
  assert.equal(strict(category([200, 200, 200, 200, 200], O)), 1); assert.equal(strict(category([1, 1, 1, 1, 1], O)), -1);
});
test('missing runs: the horizon is excluded and counted', () => {
  const o = { runs: [{ at: { 6: 1, 20: 2 } }, { at: { 6: 1 } }, null] };
  assert.equal(vec(o, 6), null); assert.equal(missingRuns(o, 6), 1); assert.equal(missingRuns(o, 20), 2);
  assert.deepEqual(vec({ runs: [{ at: { 6: 1 } }, { at: { 6: 3 } }] }, 6), [1, 3]);
});
test('horizon denominators change with the rule', () => {
  const W = category([200, 200, 200, 200, 200], O), WT = category([200, 100, 100, 100, 100], O), Lo = category([1, 1, 1, 1, 1], O), X = category([200, 1, 100, 100, 100], O);
  const pairs = [{ id: 'a', k: { 6: W, 20: Lo } }, { id: 'b', k: { 6: WT, 20: Lo } }, { id: 'c', k: { 6: X, 20: W } }, { id: 'd', k: { 6: W, 20: W } }, { id: 'e', k: { 20: W } }];
  const a = horizonFlip(pairs, noOpp), b = horizonFlip(pairs, strict);
  assert.deepEqual([a.eligible, a.classified0, a.both, a.flips], [4, 3, 3, 2]);
  assert.deepEqual([b.eligible, b.classified0, b.both, b.flips], [4, 2, 2, 1]);
});
test('F2r3 audit targets from the handoff', () => {
  const { seeds } = loadRoster('F2r3'); const { pairs } = clusterSkipPairs(seeds);
  const a = horizonFlip(pairs, noOpp), b = horizonFlip(pairs, strict);
  assert.deepEqual([a.eligible, a.classified0, a.both, a.flips], [1397, 763, 93, 24]);
  assert.deepEqual([b.eligible, b.classified0, b.both, b.flips], [1397, 283, 25, 1]);
});
test('every roster has 40 unique holdout seeds 201-240 (E split files merged without duplicates)', () => {
  for (const r of ['A', 'A16', 'B', 'E', 'F2r2', 'F2r3', 'F4r2']) { const { seeds, dup } = loadRoster(r); assert.deepEqual(seeds.map((s) => s.seed), Array.from({ length: 40 }, (_, i) => 201 + i), r); assert.ok(dup.every((d) => d.identical)); }
});
test('season indexing: fullAt is a zero-based season index; trace rows agree', () => {
  const d = JSON.parse(readFileSync(new URL('../results/audit/saturation-F2r3.json', import.meta.url)))['F2r3|cluster'];
  assert.equal(d.filter((g) => g.fullAt + 1 <= 58).length, 13); // 13 of 40 full by the end of season 58 (one-based)
  for (const g of d) { const row = g.trace.find((t) => t[0] === g.fullAt + 1); if (row) assert.equal(row[4], 0, `seed ${g.seed}: next season starts with no legal cell`); }
  assert.ok(d.every((g) => g.match));
});
test('aware follower equals farmer on a roster without Strangler Fig', async () => {
  const { aware } = await import('./fig-crn.mjs');
  const { CFG } = await import('../roster.mjs'); const { STUDY } = await import('../rosters.mjs');
  const { makeState } = await import('../variants/guardtrace/board.js'); const { startSeason, endSeason } = await import('../variants/guardtrace/economy.js'); const { BOTS } = await import('../variants/guardtrace/bots.js');
  const run = (bot) => { const s = makeState(7, { ...CFG }); s.pool = STUDY.F2r3().filter((g) => g.name !== 'Strangler Fig'); for (let i = 0; i < 30; i++) { startSeason(s); bot(s); s.chainLog = []; endSeason(s); s.chainLog = []; } return s.vitality; };
  assert.equal(run(aware), run(BOTS.farmer));
});
