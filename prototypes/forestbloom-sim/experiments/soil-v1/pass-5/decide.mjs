// Does the distribution rule change what to do? Same midgame boards for every rule (history from all:equal farmer games).
// Every pool card on every candidate cell is played on 8 and 16 seasons. The null arm is all:equal again with other imagined futures.
// Run: node decide.mjs -> decide.jsonl
import { isMainThread, parentPort, workerData } from 'node:worker_threads';
import { pool } from './pool.mjs';
import { startSeason, endSeason, placeStep } from '../../../src/economy.js';
import { BOTS } from '../../../src/bots.js';
import { cloneState } from '../../../src/agent.js';
import { setup } from '../pass-3/supply.mjs';
import { candidateCells, value } from './planner.mjs';
import { setArm } from './study.mjs';
const ARMS = ['all:equal', 'null', 'idle', 'occupied:equal', 'covered:equal', 'all:single', 'all:low', 'covered:capacity'], FUTURES = 4;
const rearm = (s, arm) => { const seen = new Set(); const fix = (g) => { for (const r of g.rules) if (!seen.has(r) && r.do.some((d) => d.verb === 'transfer')) { seen.add(r); setArm(r, arm, 2); } }; s.pool.forEach(fix); s.hand.forEach(fix); s.trees.forEach((t) => fix(t.genome)); s.store.forEach((q) => fix(q.genome)); return s; };
export function job([seed, t]) {
  const s = setup(seed, 'farmer', 0.75, 'baseline'); s.cfg.distributionSeed = seed; rearm(s, 'all:equal'); for (let i = 0; i < t; i++) { startSeason(s); BOTS.farmer(s); endSeason(s); } startSeason(s); s.distributionRng ??= seed;
  const cells = candidateCells(s), vals = {};
  for (const arm of ARMS) { const b = rearm(cloneState(s), arm === 'null' ? 'all:equal' : arm); vals[arm] = {}; for (const card of b.pool) for (const c of cells) vals[arm][`${card.name}@${c.x},${c.y}`] = value(b, (q) => placeStep(q, structuredClone(card), c.x, c.y), [8, 16], { salt: arm === 'null' ? 1 : 0, futures: FUTURES }); }
  const rows = []; for (const h of [8, 16]) { const best = (arm) => Object.entries(vals[arm]).reduce((a, b) => (b[1][h] > a[1][h] ? b : a)), base = best('all:equal');
    for (const arm of ARMS) { const b = best(arm), top = b[1][h], card = (k) => k.split('@')[0], byCard = {}; for (const [k, v] of Object.entries(vals[arm])) if (byCard[card(k)] === undefined || v[h] > byCard[card(k)]) byCard[card(k)] = v[h];
      rows.push({ seed, t, h, arm, best: b[0], sameCard: card(b[0]) === card(base[0]), sameCell: b[0].split('@')[1] === base[0].split('@')[1], same: b[0] === base[0], regret: top > 0 ? 1 - vals[arm][base[0]][h] / top : 0, mover: byCard['Ex Transfer'] / (top || 1), moverRank: Object.values(byCard).filter((v) => v > byCard['Ex Transfer']).length + 1, cards: Object.keys(byCard).length }); } }
  return rows;
}
const jobs = []; for (let seed = 1601; seed <= 1630; seed++) for (const t of [12, 30]) jobs.push([seed, t]);
if (!isMainThread && workerData?.decide) parentPort.on('message', (i) => parentPort.postMessage([i, job(jobs[i])]));
else if (import.meta.main) { const num = (k, d) => Number(process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d); pool(new URL(import.meta.url), { decide: true }, jobs.length, 'decide.jsonl', { workers: num('workers', 6), minutes: num('minutes', Infinity), flat: true }); }
