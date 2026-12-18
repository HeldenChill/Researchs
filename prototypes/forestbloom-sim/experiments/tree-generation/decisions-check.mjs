// Decision study checks: node --test decisions-check.mjs (sets ENGINE=guardtrace and CRN_K=2 itself).
process.env.ENGINE = 'guardtrace';
process.env.CRN_K = '2';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const { makeVariant } = await import('./make-variant.mjs');
if (!existsSync(new URL('./variants/guardtrace/waves.js', import.meta.url))) makeVariant('guardtrace');
const { sampleSeed, contextSeasons, rollout, CTX } = await import('./decisions.mjs');
const { STUDY } = await import('./rosters.mjs');
const { CFG } = await import('./roster.mjs');
const { makeState } = await import('./variants/guardtrace/board.js');
const { startSeason, endSeason } = await import('./variants/guardtrace/economy.js');
const { BOTS } = await import('./variants/guardtrace/bots.js');

test('splits: selection, holdout and F5/F6 holdout seeds are disjoint and avoid seeds 1-50', () => {
  const sp = JSON.parse(readFileSync(new URL('./results/decisions/splits.json', import.meta.url), 'utf8'));
  const r = (x) => { const [a, b] = x.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); };
  const sets = [r(sp.selection), r(sp.holdout), r(sp.f5f6Holdout)];
  const all = sets.flat();
  assert.equal(new Set(all).size, all.length);
  assert.ok(all.every((s) => s > 50));
});

test('sampling: deterministic, 10 evenly spaced contexts, real hands only, base game not disturbed', () => {
  const pool = STUDY.F2r3();
  const a = sampleSeed(101, pool), b = sampleSeed(101, pool);
  assert.deepEqual(a, b);
  assert.equal(a.contexts.length, CTX);
  const { picked } = contextSeasons(101, pool);
  assert.deepEqual(a.contexts.map((c) => c.season), picked);
  // Base farmer game replayed alone: same Vitality at every sampled context (branching and cell sampling use clones and a separate RNG).
  const s = makeState(101, { ...CFG }); s.pool = structuredClone(pool);
  const at = new Map();
  for (let i = 0; i <= 59; i++) { startSeason(s); at.set(i, { v: s.vitality, hand: s.hand.map((g) => g.name) }); BOTS.farmer(s); s.chainLog = []; endSeason(s); s.chainLog = []; }
  for (const c of a.contexts) { assert.equal(c.vitality, at.get(c.season).v, `season ${c.season}`); assert.deepEqual(c.hand, at.get(c.season).hand); }
  // Every option card came from the dealt hand or the store, never injected.
  for (const c of a.contexts) for (const o of c.options) if (o.card) assert.ok(o.src === 'store' || c.hand.includes(o.card), o.card);
});

test('common random numbers: same move and continuation seed give identical rollouts; K runs per option', () => {
  const pool = STUDY.A();
  const s = makeState(102, { ...CFG }); s.pool = structuredClone(pool);
  for (let i = 0; i < 10; i++) { startSeason(s); BOTS.farmer(s); s.chainLog = []; endSeason(s); s.chainLog = []; }
  startSeason(s);
  assert.deepEqual(rollout(s, null, 777), rollout(s, null, 777));
  const r = sampleSeed(102, pool);
  for (const c of r.contexts) for (const o of c.options) assert.equal(o.runs.length, 2);
});
