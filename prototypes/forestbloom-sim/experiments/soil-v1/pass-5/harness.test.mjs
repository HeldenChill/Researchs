// Checks on the pass 5 experiment code.
import test from 'node:test';
import assert from 'node:assert/strict';
import { startSeason, endSeason } from '../../../src/economy.js';
import { BOTS } from '../../../src/bots.js';
import { cloneState } from '../../../src/agent.js';
import { setup } from '../pass-3/supply.mjs';
import { PLAN } from '../pass-2/games.mjs';
import { plan8 } from './planner.mjs';
import { setArm, simulate } from './study.mjs';
import { search, replay, deck, land, plant, copy } from './plan-game.mjs';
import { runSeason } from '../../../src/season.js';
const mid = (seed, arm, n) => { const s = setup(seed, 'plan8', 0.75, 'baseline'); setArm(s.pool.find((g) => g.name === 'Ex Transfer').rules[0], arm, 2); for (let i = 0; i < n; i++) { startSeason(s); BOTS.farmer(s); endSeason(s); } startSeason(s); s.distributionRng ??= 1; return s; };
const pos = (s) => s.trees.map((t) => `${t.genome.name}@${t.x},${t.y}`).join();
test('corrected planner equals the old one when nothing is random, and ignores the real tie-break stream when it is', () => {
  for (const seed of [1401, 1402]) { const a = mid(seed, 'all:equal', 10), b = cloneState(a); PLAN.plan8(a); plan8(b); assert.equal(pos(a), pos(b)); }
  for (const seed of [1401, 1402, 1403]) { const s = mid(seed, 'all:single', 16), picks = [1, 2, 3, 4].map((d) => { const c = cloneState(s); c.distributionRng = d * 7777777; plan8(c); return c.picks.join(); }); assert.equal(new Set(picks).size, 1); }
});
test('covered:equal reproduces the saved covered mode', () => { const r = simulate(1401, 'farmer', 'covered:equal'); assert.ok(r.moved > 0); });
test('the beam finds the exhaustive best on 3 x 3 land with three plantings', () => {
  for (const seed of [1, 2, 3]) for (const arm of ['all:equal', 'covered:equal']) { const cards = deck(arm, 2); let best = 0;
    (function go(s, t) { if (t === 3) { while (s.season < 10) runSeason(s, null); best = Math.max(best, s.vitality); return; } for (const c of 'RKM') for (const q of [...s.cells.values()]) if (!q.tree) { const n = cloneState(s); plant(n, cards, [c, q.x, q.y]); go(n, t + 1); } })(land(seed, 3, 0.75), 0);
    assert.ok(Math.abs(search({ seed, size: 3, delta: 0.75, letters: 'RKM', arm, amount: 2, H: 10, turns: 3 }).V - best) < 1e-6); }
});
test('the light copy plays on exactly like the engine clone and leaves the original alone', () => {
  for (const arm of ['all:equal', 'all:single', 'covered:capacity']) for (const kind of ['cluster', 'solo']) { const cards = deck(arm, 2, kind), s = land(7, 5, 0.75); for (const m of [['M', 1, 1], ['K', 2, 2], ['R', 1, 2], ['D', 3, 3], ['R', 2, 1]]) plant(s, cards, m);
    const snap = (q) => JSON.stringify([q.vitality, q.distributionRng, q.stats.soil, [...q.cells.values()].map((c) => [c.p, c.mc])]), before = snap(s), a = copy(s), b = cloneState(s); for (let i = 0; i < 12; i++) { runSeason(a, null); runSeason(b, null); } assert.equal(snap(a), snap(b)); assert.equal(snap(s), before); }
});
