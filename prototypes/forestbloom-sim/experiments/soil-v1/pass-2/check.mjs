// Checks on the pass 2 harness itself. Run: node check.mjs
import assert from 'node:assert/strict';
import { makeState } from '../../../src/board.js';
import { startSeason, endSeason } from '../../../src/economy.js';
import { ECONOMY_CFG } from '../../../src/economy-run.js';
import { BOTS } from '../../../src/bots.js';
import { cloneState } from '../../../src/agent.js';
import { makeRng } from '../../../src/rng.js';
import { PLAN } from './games.mjs';
import { play } from './spread-direct.mjs';
import { run } from './sacrifice.mjs';
const s = makeState(3, { ...ECONOMY_CFG, scoring: 'd', soilModel: 'v1' }); s.picks = []; s.seedOf = 3;
for (let i = 0; i < 10; i++) { startSeason(s); BOTS.farmer(s); endSeason(s); }
startSeason(s);
const a = cloneState(s), b = cloneState(s); b.rng = makeRng(999);
const before = a.rng.state(); PLAN.plan8(a); PLAN.plan8(b);
const board = (q) => q.trees.map((t) => `${t.genome.name}@${t.x},${t.y}`).join();
assert.equal(board(a), board(b)); console.log('ok planner choice does not depend on the real random stream');
assert.ok(before !== undefined);
// G3 of pass 1: 2 Mc on a 3-chain, 12 seasons, delta 0.25 gives 270, 180, 90 and 104.57 over the 360 baseline.
const c = { delta: 0.25, terrain: 'flat', trees: 'all score', every: 1 }, v = (x) => Math.round((play('chain', c, x).out[12] - play('chain', c, {}).out[12]) * 100) / 100;
assert.deepEqual([v({ R: 2 }), v({ B: 2 }), v({ C: 2 }), v({ R: 2 / 3, B: 2 / 3, C: 2 / 3 })], [270, 180, 90, 104.57]); console.log('ok G3 reproduced');
const n = run({}); assert.equal(n.deposit, 48); assert.equal(n.bonus, 0);
const r = run({ mode: 'one-shot', age: 6, factor: 1.5 }); assert.equal(r.bonus, r.cuts); assert.equal(r.deposit, 12 * r.cuts); console.log('ok sacrifice deposits: one bonus per cut');
