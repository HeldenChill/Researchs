// Pass 5 audit. Each block names what it guards. Boards are small and use the real season path.
import test from 'node:test';
import assert from 'node:assert/strict';
import { state, at, put, g, CROSS, transfer, convert, deposit } from '../lib.mjs';
import { runSeason } from '../../../src/season.js';
import { makeState } from '../../../src/board.js';
import { ECONOMY_CFG } from '../../../src/economy-run.js';
import { cloneState } from '../../../src/agent.js';
import { breed } from '../../../src/breed.js';
import { makeRng } from '../../../src/rng.js';
import { formatChain } from '../../../src/replay.js';
import { genomeToSentences, validateSentence } from '../../../src/vocab.js';

const rule = (reach, ...steps) => ({ when: { every: 1 }, reach, kind: 'cells', do: steps });
const send = (distribution, amount = 3, extra = {}) => ({ ...transfer(amount, 'out'), distribution, ...extra });
const board = (extra = {}) => state({ boardSize: 7, soilChargeCaptured: true, distributionSeed: 1, ...extra });
const total = (s, k) => [...s.cells.values()].reduce((a, c) => a + c[k], 0), P = (s, x, y) => at(s, x, y).p;
const moves = (s) => s.chainLog.flatMap((e) => e.soil).filter((o) => o.op === 'transfer'), sum = (a, k) => a.reduce((v, o) => v + o[k], 0);
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} vs ${b}`);
const METHODS = ['equal', 'single', 'highest', 'lottery', 'low'], ALL = [...METHODS, 'covered', 'capacity'];

// ---- Defects found in the audit
test('defect: a shortage is visible in the trace', () => {
  const s = board(); put(s, g('M', rule(CROSS, send('equal', 3))), 3, 3); at(s, 3, 3).p = 1; runSeason(s, null);
  close(sum(moves(s), 'requested'), 3); close(sum(moves(s), 'actual'), 1);
});
test('defect: an activation that moves nothing says why', () => {
  const why = (stock, reach, mode) => { const s = board(); put(s, g('M', rule(reach, send(mode))), 3, 3); at(s, 3, 3).p = stock; runSeason(s, null); const m = moves(s); assert.equal(m.length, 1); assert.equal(m[0].actual, 0); assert.equal(m[0].requested, 3); return m[0].blocked; };
  assert.equal(why(0, CROSS, 'equal'), 'no stock'); assert.equal(why(6, { range: 0 }, 'equal'), 'no destination'); assert.equal(why(6, CROSS, 'covered'), 'no destination');
});
test('defect: tie breaks differ between games when no distribution seed is configured', () => {
  const pick = (seed) => { const s = makeState(seed, { ...ECONOMY_CFG, scoring: 'd', soilModel: 'v1', soilMap: { type: 'uniform', m0: 1, p: 0 } }); put(s, g('M', rule(CROSS, send('single'))), 3, 3); at(s, 3, 3).p = 6; runSeason(s, null); return moves(s).find((o) => o.actual > 0).cell; };
  assert.ok(new Set(Array.from({ length: 20 }, (_, i) => pick(i + 1))).size > 1); assert.equal(pick(5), pick(5));
});
test('gap: any method can be limited to covered cells, so eligibility and method can be tested apart', () => {
  const run = (step) => { const s = board(); put(s, g('M', rule(CROSS, step)), 3, 3); at(s, 3, 3).p = 6; at(s, 3, 2).p = 1; put(s, g('K', rule({ range: 0 }, convert(1))), 3, 2); put(s, g('K', rule({ range: 0 }, convert(1))), 3, 4); runSeason(s, null);
    return Object.fromEntries(moves(s).filter((o) => o.actual > 0).map((o) => [o.cell, o.actual])); };
  assert.deepEqual(run(send('equal', 3, { among: 'covered' })), run(send('covered', 3)));
  assert.deepEqual(run(send('low', 3, { among: 'covered' })), { '3,2': 1, '3,4': 2 });      // weights 1/2 and 1
  assert.deepEqual(run(send('highest', 3, { among: 'covered' })), { '3,4': 3 });
  const sent = genomeToSentences(g('M', rule(CROSS, send('low', 3, { among: 'covered' }))))[0]; assert.equal(sent.do[0].among, 'covered'); assert.deepEqual(validateSentence(sent).errors, []);
  for (const bad of [send('low', 3, { among: 'rich' }), { ...transfer(1, 'out'), among: 'covered' }]) assert.equal(validateSentence({ ...sent, do: [bad] }).ok, false);
});

// ---- Accounting and ordering
const scatter = (rng, s, mode) => { // random mix of movers, converters, depositors and receivers; returns the planting list
  const list = []; for (let i = 0; i < 14; i++) { const x = rng.int(7), y = rng.int(7); if (at(s, x, y).tree || list.some((q) => q.x === x && q.y === y)) continue;
    const step = [send(mode, 1 + rng.int(4)), send(mode, 2), convert(1 + rng.int(2)), deposit(1)][rng.int(4)];
    list.push({ x, y, genome: g('T', rule(rng.int(2) ? CROSS : { parts: [{ range: 0 }, { range: 1 }] }, step)) }); }
  return list; };
test('property: Potential and Mult balance, budgets hold and nothing goes negative, every mode, 40 random boards each', () => {
  for (const mode of ALL) for (let seed = 1; seed <= 40; seed++) {
    const rng = makeRng(seed), s = board({ distributionSeed: seed }); for (const c of s.cells.values()) c.p = rng.int(5); const p0 = total(s, 'p');
    for (const t of scatter(rng, s, mode)) put(s, t.genome, t.x, t.y);
    for (let i = 0; i < 6; i++) runSeason(s, null);
    const L = s.stats.soil; close(total(s, 'p'), p0 + L.deposited - L.converted); close(total(s, 'mc'), 0.25 * L.converted - L.depleted);
    for (const c of s.cells.values()) assert.ok(c.p >= 0 && c.mc >= 0);
    for (const e of s.chainLog) { const cap = s.trees.find((t) => t.id === e.listenerId).genome.rules[0].do[0]; if (cap.distribution) assert.ok(sum(e.soil.filter((o) => o.op === 'transfer'), 'actual') <= cap.amount + 1e-9); }
  }
});
test('property: turning the board turns the result, for every method without a random draw', () => {
  const turn = ({ x, y }) => ({ x: 6 - y, y: x });
  let oldModeBroke = 0;
  for (const mode of ['equal', 'low', 'covered', 'capacity', null]) for (let seed = 1; seed <= 25; seed++) {
    const make = (rot) => { const rng = makeRng(seed), s = board(), land = [...s.cells.values()].map((c) => [c.x, c.y, rng.int(5)]); // same planting order on both boards
      for (const [x, y, p] of land) { const q = rot ? turn({ x, y }) : { x, y }; at(s, q.x, q.y).p = p; }
      for (const t of scatter(rng, board(), mode ?? 'equal')) { const q = rot ? turn(t) : t; if (!mode) for (const r of t.genome.rules) for (const d of r.do) delete d.distribution; put(s, t.genome, q.x, q.y); }
      for (let i = 0; i < 4; i++) runSeason(s, null); return s; };
    const a = make(false), b = make(true), same = [...a.cells.values()].every((c) => { const q = turn(c), d = at(b, q.x, q.y); return Math.abs(c.p - d.p) < 1e-9 && Math.abs(c.mc - d.mc) < 1e-9; });
    if (mode) assert.ok(same, `${mode} seed ${seed}`); else if (!same) oldModeBroke++;
  }
  assert.ok(oldModeBroke > 5, 'control: the historical per-cell push does depend on direction');
});
test('two movers on one source share its stock by age, and a chain of movers relays in planting order', () => {
  const s = board(); put(s, g('A', rule(CROSS, send('equal', 4))), 2, 3); put(s, g('B', rule(CROSS, send('equal', 4))), 3, 3); at(s, 2, 3).p = 4; runSeason(s, null);
  assert.deepEqual([P(s, 2, 3), P(s, 3, 3)], [0.25, 0]);  // B is younger, so it passes on the 1 it just received, a quarter of it back
  const r = board(); put(r, g('B', rule(CROSS, send('equal', 4))), 3, 3); put(r, g('A', rule(CROSS, send('equal', 4))), 2, 3); at(r, 2, 3).p = 4; runSeason(r, null);
  assert.deepEqual([P(r, 2, 3), P(r, 3, 3)], [0, 1]);     // B acted first, on an empty cell
});
test('each rule of a tree has its own budget', () => {
  const s = board(); put(s, g('M', [rule(CROSS, send('equal', 4)), rule(CROSS, send('equal', 4))]), 3, 3); at(s, 3, 3).p = 10; runSeason(s, null); close(P(s, 3, 3), 2); close(P(s, 3, 2), 2);
});
test('moved Potential converts in the same wave; the new Mult is used from the next wave only', () => {
  const s = board({ soilDelta: 0.75 }); put(s, g('K', rule({ range: 0 }, convert(2))), 3, 2); put(s, g('M', rule(CROSS, send('covered', 2))), 3, 3); at(s, 3, 3).p = 2; runSeason(s, null);
  assert.deepEqual([P(s, 3, 2), at(s, 3, 2).mc], [0, 0.5]); assert.ok(s.chainLog.every((e) => e.own === 1));
});
test('movement alone never creates score, Mult or Potential: a closed ring circulates for free and for nothing', () => {
  const s = board(); for (const [x, y] of [[2, 2], [3, 2], [3, 3], [2, 3]]) put(s, g('M', { ...rule(CROSS, send('equal', 2)), kind: 'trees' }), x, y); at(s, 2, 2).p = 8; for (let i = 0; i < 50; i++) runSeason(s, null);
  close(total(s, 'p'), 8); assert.equal(s.vitality, 0); assert.equal(total(s, 'mc'), 0); assert.ok(s.stats.soil.transferred > 200);
});
// ---- Streams, copies, breeding, words, replay
test('a clone makes the same picks and does not advance the original; the game stream is never used', () => {
  for (const mode of ['single', 'highest', 'lottery']) { const s = board({ distributionSeed: 9 }); put(s, g('M', rule(CROSS, send(mode, 1))), 3, 3); at(s, 3, 3).p = 20; runSeason(s, null);
    const r0 = s.rng.state(), d0 = s.distributionRng, c = cloneState(s); for (let i = 0; i < 5; i++) runSeason(c, null); assert.equal(s.distributionRng, d0); for (let i = 0; i < 5; i++) runSeason(s, null);
    assert.deepEqual([...s.cells.values()].map((q) => q.p), [...c.cells.values()].map((q) => q.p)); assert.equal(s.rng.state(), r0); }
});
test('bred and mutated children keep a valid step and cost no extra draw', () => {
  const a = g('M', rule(CROSS, send('low', 2, { among: 'covered' })), { lifespan: 8, breedAge: 4 }), b = g('T', rule({ range: 1 }, deposit(1)), { lifespan: 8, breedAge: 4 });
  const plain = structuredClone(a); delete plain.rules[0].do[0].distribution; delete plain.rules[0].do[0].among; let kept = 0;
  for (let seed = 1; seed <= 300; seed++) { const r1 = makeRng(seed), r2 = makeRng(seed), c = breed(a, b, r1, { mutationChance: 1 }); breed(plain, b, r2, { mutationChance: 1 }); assert.equal(r1.state(), r2.state());
    for (const q of genomeToSentences(c)) assert.deepEqual(validateSentence(q).errors, []); const d = c.rules[0].do[0]; if (d.verb === 'transfer') { assert.deepEqual(d, a.rules[0].do[0]); kept++; } }
  assert.ok(kept > 50);
});
test('replay prints shared transfers, shortages and reasons', () => {
  const s = board(); put(s, g('M', rule(CROSS, send('equal', 4))), 3, 3); at(s, 3, 3).p = 2; runSeason(s, null); runSeason(s, null);
  assert.match(formatChain(s, 0).join('\n'), /transfer 3,3 to 3,2 0\.5\/1/); assert.match(formatChain(s, 1).join('\n'), /no stock/);
});
test('scalar soil ignores the step', () => {
  const s = makeState(1, { ...ECONOMY_CFG, scoring: 'd' }); put(s, g('M', rule(CROSS, send('equal'))), 3, 3); runSeason(s, null); assert.equal(s.vitality, 0); assert.ok([...s.cells.values()].every((c) => c.soil === 0));
});
