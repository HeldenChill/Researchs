// Factorial: who may receive (all, occupied, covered) x how the budget is divided, plus capacity weights and idle.
// Run: node study.mjs farmer | planner   -> farmer.jsonl, planner.jsonl
import { isMainThread, parentPort, workerData } from 'node:worker_threads';
import { pool } from './pool.mjs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { startSeason, endSeason } from '../../../src/economy.js';
import { BOTS } from '../../../src/bots.js';
import { setup } from '../pass-3/supply.mjs';
import { plan8 } from './planner.mjs';
export const WHO = ['all', 'occupied', 'covered'], HOW = ['equal', 'single', 'highest', 'lottery', 'low'], RANDOM = ['single', 'highest', 'lottery'];
export const ARMS = ['idle', ...WHO.flatMap((w) => HOW.map((h) => `${w}:${h}`)), 'covered:capacity'];
// The rule change for one arm: kind trees = occupied cells; among = cells a converter acts on this wave.
export function setArm(rule, arm, amount) {
  if (arm === 'idle') { rule.kind = 'cells'; rule.do = [{ verb: 'transfer', dir: 'in', amount: 0 }]; return; }
  const [who, how] = arm.split(':'); rule.kind = who === 'occupied' ? 'trees' : 'cells';
  rule.do = [{ verb: 'transfer', dir: 'out', amount, distribution: how, ...(who === 'covered' && how !== 'capacity' ? { among: 'covered' } : {}) }];
}
export function simulate(seed, bot, arm, { reach = 'cross', amount = 2, converters = 1, repeat = 0, delta = 0.75 } = {}) {
  const s = setup(seed, bot === 'planner' ? 'plan8' : bot, delta, reach === 'cross' ? 'baseline' : 'convertOnly'); s.cfg.distributionSeed = seed * 7919 + repeat * 1299709;
  setArm(s.pool.find((g) => g.name === 'Ex Transfer').rules[0], arm, amount);
  const k = s.pool.find((g) => g.name === 'Ex Convert'); for (let i = 1; i < converters; i++) s.pool.push(structuredClone(k));
  const cells = [...s.cells.values()], sum = (f) => cells.reduce((a, c) => a + c[f], 0), initial = sum('p'), hands = createHash('sha256'), boards = createHash('sha256');
  for (let t = 0; t < s.cfg.years * 4; t++) { startSeason(s); hands.update(JSON.stringify(s.hand.map((g) => g.name))); (bot === 'planner' ? plan8 : BOTS[bot])(s); endSeason(s); boards.update(JSON.stringify(s.trees.map((q) => [q.genome.name, q.x, q.y]))); }
  const L = s.stats.soil, supply = initial + L.deposited + L.deathDeposited, residP = sum('p') + L.converted - supply, residMc = sum('mc') + L.depleted - 0.25 * L.converted;
  assert.ok(!L.nonFinite && Number.isFinite(s.vitality) && Math.max(Math.abs(residP), Math.abs(residMc)) < 1e-6);
  const ops = s.chainLog.flatMap((e) => e.soil), t = ops.filter((o) => o.op === 'transfer' && o.requested > 0), done = t.filter((o) => o.actual > 0), why = (w) => t.filter((o) => o.blocked === w).length;
  const ever = new Set(ops.filter((o) => o.op === 'convert').map((o) => o.cell));
  return { seed, bot, arm, reach, amount, converters, repeat, delta, V: s.vitality, initial, supply, moved: L.transferred, converted: L.converted, spent: L.depleted, unused: sum('p'),
    movedToEverCovered: done.filter((o) => ever.has(o.cell)).reduce((a, o) => a + o.actual, 0), sends: done.length, noStock: why('no stock'), noDestination: why('no destination'), residP, residMc, picks: s.picks, hands: hands.digest('hex'), boards: boards.digest('hex') };
}
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
export const CASES = {
  farmer: [['cross', 2, 1], ['square', 2, 1], ['cross', 4, 1], ['cross', 8, 1], ['cross', 2, 3]].flatMap(([reach, amount, converters]) => range(1501, 1540).flatMap((seed) => ARMS.flatMap((arm) => {
    const n = RANDOM.includes(arm.split(':')[1]) && reach === 'cross' && amount === 2 && converters === 1 ? 5 : 1; return range(0, n - 1).map((repeat) => [seed, 'farmer', arm, { reach, amount, converters, repeat }]); }))),
  planner: range(1401, 1424).flatMap((seed) => ['idle', 'all:equal', 'occupied:equal', 'covered:equal', 'all:single', 'all:highest', 'all:lottery', 'all:low', 'covered:capacity'].map((arm) => [seed, 'planner', arm, {}])) };
if (!isMainThread && workerData?.study) parentPort.on('message', (i) => parentPort.postMessage([i, simulate(...CASES[workerData.study][i])]));
else if (import.meta.main) { const num = (k, d) => Number(process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d); pool(new URL(import.meta.url), { study: process.argv[2] }, CASES[process.argv[2]].length, `${process.argv[2]}.jsonl`, { workers: num('workers', 6), minutes: num('minutes', Infinity) }); }
