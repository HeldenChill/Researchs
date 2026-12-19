import test from 'node:test';
import assert from 'node:assert/strict';
import { state, at } from '../lib.mjs';
import { placeTree } from '../../../src/board.js';
import { runSeason } from '../../../src/season.js';
import { setup } from '../pass-3/supply.mjs';
import { setDirection } from './transport.mjs';

const card = (name) => setup(1201, 'farmer', 0.75, 'baseline').pool.find((g) => g.name === name);
// Mover (3,3); converter (3,cy). Converter covers itself and its cross, 1 P each, k 0.25.
function board(mode, source, cy = 2) {
  const s = state({ boardSize: 7, soilChargeCaptured: true });
  placeTree(s, setDirection(card('Ex Transfer'), mode), 3, 3); placeTree(s, card('Ex Convert'), 3, cy);
  at(s, 3, source).p = 2;
  runSeason(s, null);
  const bal = (y) => [at(s, 3, y).p, at(s, 3, y).mc], cells = [...s.cells.values()], L = s.stats.soil;
  const ops = s.chainLog.flatMap((e) => e.soil), moves = ops.filter((o) => o.op === 'transfer');
  assert.equal(cells.reduce((a, c) => a + c.p, 0), 2 - L.converted);       // nothing created or lost
  assert.equal(cells.reduce((a, c) => a + c.mc, 0), 0.25 * L.converted);
  assert.equal(L.depleted, 0); assert.equal(s.vitality, 0);
  return { north: bal(2), mover: bal(3), south: bal(4), L, moves };
}
const ONE = [1, 0.25], NONE = [0, 0];
test('P on the converter: pull takes it to the mover, idle leaves it', () => {
  const pull = board('pull', 2); assert.deepEqual([pull.north, pull.mover, pull.L.transferred], [NONE, ONE, 2]);
  const idle = board('idle', 2); assert.deepEqual([idle.north, idle.mover, idle.L.transferred], [ONE, NONE, 0]);
});
test('P on the mover: push fills the northern cell first, idle leaves it', () => {
  const push = board('push', 3); assert.deepEqual([push.north, push.mover, push.L.transferred], [ONE, NONE, 2]);
  assert.deepEqual(push.moves.map((o) => [o.from, o.cell, o.requested, o.actual]), [['3,3', '3,2', 2, 2], ['3,3', '2,3', 2, 0], ['3,3', '4,3', 2, 0], ['3,3', '3,4', 2, 0]]);
  const idle = board('idle', 3); assert.deepEqual([idle.north, idle.mover, idle.L.transferred], [NONE, ONE, 0]);
});
test('converter to the south: push still goes north, out of its reach', () => {
  const push = board('push', 3, 4); assert.deepEqual([push.north, push.mover, push.south, push.L.converted], [[2, 0], NONE, NONE, 0]);
  assert.equal(push.moves[0].cell, '3,2');
  const pull = board('pull', 4, 4); assert.deepEqual([pull.south, pull.mover], [NONE, ONE]); // pull has no such bias with one source
});
test('only the transfer step changes and the source card is untouched', () => {
  const src = card('Ex Transfer'), copy = structuredClone(src);
  for (const [mode, step] of [['idle', { verb: 'transfer', amount: 0, dir: 'in' }], ['pull', { verb: 'transfer', amount: 2, dir: 'in' }], ['push', { verb: 'transfer', amount: 2, dir: 'out' }]]) {
    const g = setDirection(src, mode); assert.deepEqual(g.rules[0].do, [step]);
    g.rules[0].do = copy.rules[0].do; assert.deepEqual(g, copy);
  }
  assert.deepEqual(src, copy);
  assert.throws(() => setDirection(src, 'sideways')); assert.throws(() => setDirection(card('Ex Convert'), 'pull'));
});

// Full games against pass 3 and the controls.
import { readFileSync } from 'node:fs';
import { simulate, play, ARM } from './transport.mjs';
const saved = readFileSync(new URL('../pass-3/games.jsonl', import.meta.url), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
for (const reach of ['cross', 'square']) test(`pull reproduces pass 3, farmer seed 1201, ${reach}`, () => {
  const old = saved.filter((r) => r.seed === 1201 && r.bot === 'farmer' && r.delta === 0.75 && r.arm === ARM[reach]); assert.equal(old.length, 1);
  const now = simulate(1201, 'farmer', 0.75, reach, 'pull');
  for (const k of ['V', 'initial', 'supply', 'transferred', 'converted', 'depleted', 'unused', 'unusedNeverAimed', 'hands', 'boards']) assert.equal(now[k], old[0][k], k);
});
test('idle moves nothing, keeps farmer history, and every mode accounts for all movement', () => {
  const [idle, pull, push] = ['idle', 'pull', 'push'].map((m) => simulate(1201, 'farmer', 0.75, 'cross', m));
  assert.deepEqual([idle.transferred, idle.positive, idle.empty], [0, 0, 0]); assert.ok(idle.disabled > 0);
  for (const r of [pull, push]) {
    assert.ok(r.positive > 0 && r.disabled === 0); assert.deepEqual([r.boards, r.hands, r.land], [idle.boards, idle.hands, idle.land]);
    assert.ok(Math.abs(r.delivered + r.diverted + r.betweenAimed + r.betweenUnaimed - r.transferred) < 1e-6); assert.ok(r.netMoved <= r.transferred + 1e-9);
  }
});
test('the engine examples stay as shipped', async () => {
  const { EXAMPLES } = await import('../../../src/soil-examples.js'), before = structuredClone(EXAMPLES);
  play(1201, 'farmer', 0.75, 'cross', 'push'); assert.deepEqual(EXAMPLES, before);
});

// Summary pairing on a hand-checked sample.
import { index, compare } from './summarize.mjs';
test('summary rejects missing, duplicate and unplanned rows', () => {
  const plan = [[1, 'farmer', 0.5, 'cross', 'idle'], [1, 'farmer', 0.5, 'cross', 'pull']], rows = plan.map(([seed, bot, delta, reach, mode]) => ({ seed, bot, delta, reach, mode }));
  assert.equal(index(rows, plan).size, 2);
  assert.throws(() => index(rows.slice(1), plan), /missing/); assert.throws(() => index([...rows, rows[0]], plan), /duplicate/); assert.throws(() => index(rows, plan.slice(1)), /unplanned/);
});
test('paired changes are medians of differences, not differences of medians', () => {
  // V: 110 v 100, 50 v 100, 300 v 200 -> +10, -50, +100 (median +10) and +10%, -50%, +50%. Medians alone would say 110 v 100.
  const row = (seed, V, converted) => ({ seed, V, converted, depleted: 1, unusedNeverAimed: 0, boards: 'x', hands: 'x' });
  const c = compare([row(1, 110, 5), row(2, 50, 1), row(3, 300, 9)], [row(1, 100, 5), row(2, 100, 4), row(3, 200, 2)]);
  assert.deepEqual([c.V, c.wtlV, c.P, c.wtlP, c.wtlM, c.boards], [10, '2/0/1', 0, '1/1/1', '0/3/0', 3]); assert.ok(Math.abs(c.rel - 0.1) < 1e-12);
  assert.throws(() => compare([row(1, 1, 1)], [row(2, 1, 1)]), /pairing/);
});
