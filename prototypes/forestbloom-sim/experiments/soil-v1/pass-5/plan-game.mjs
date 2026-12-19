// Legal planning with free choice of card, cell and turn. 5 x 5 land from the game's own generator, six plantings, then the board runs to season H.
//   R scores 10 per living neighbour   K converts 1 on itself and its cross   D deposits 1 on its cross every 2 seasons   M moves one budget from its own cell to its cross
// Search: stratified beam. After each turn the best 8 boards of every card mix are kept, plus the 4 that converted most. Trees do not age.
// Run: node plan-game.mjs  -> plan-game.jsonl
import { isMainThread, parentPort, workerData } from 'node:worker_threads';
import { pool } from './pool.mjs';
import { state, put, g, CROSS, add, convert, deposit } from '../lib.mjs';
import { runSeason } from '../../../src/season.js';
import { makeRng } from '../../../src/rng.js';
import { setArm } from './study.mjs';
const SQ = { range: 1 }, T = 6;
// Three decks. cluster: as above. solo: R scores 30 whatever stands beside it, and K converts 2 per cell.
// limited: at most two strong scorers R (60 each); W is a weak scorer (10) and always available, so soil cards compete with W.
export function deck(arm, amount, kind = 'cluster', strong = 60) {
  const solo = kind !== 'cluster', mine = (n) => ({ when: { every: 1 }, reach: { range: 0 }, kind: 'cells', do: [add(n)] });
  const M = g('M', { when: { every: 1 }, reach: CROSS, kind: 'cells', do: [] }); if (arm) setArm(M.rules[0], arm, amount);
  return { R: g('R', solo ? mine(kind === 'limited' ? strong : 30) : { when: { every: 1 }, reach: SQ, do: [add(10)] }), W: g('W', mine(10)), K: g('K', { when: { every: 1 }, reach: { parts: [{ range: 0 }, CROSS] }, kind: 'cells', do: [convert(solo ? 2 : 1)] }), D: g('D', { when: { every: 2 }, reach: CROSS, kind: 'cells', do: [deposit(1)] }), M };
}
// Light copy for search. Safe here because genomes never change: no breeding, ageing or forced births. harness.test.mjs compares it with the engine's clone.
export function copy(s) {
  const m = new Map(s.trees.map((t) => [t, { ...t, countdown: [...t.countdown], calledBy: new Set(t.calledBy) }])), cells = new Map();
  for (const [k, c] of s.cells) cells.set(k, { ...c, tree: c.tree ? m.get(c.tree) : null });
  return { ...s, cells, trees: s.trees.map((t) => m.get(t)), log: [], chainLog: [], events: [], born: [], hand: [], store: [], answered: new Set(s.answered), rng: makeRng(s.rng.state()), stats: { ...s.stats, types: new Set(), bornKinds: new Set(), soil: { ...s.stats.soil } } };
}
const bare = (s) => { s.pool = []; return s; }; // the deck is fixed, so copies need not carry the game's card pool
export const land = (seed, size, delta, flat, rich = 8) => bare(state({ boardSize: size, soilDelta: delta, soilChargeCaptured: true, distributionSeed: seed, soilMap: flat ? { type: 'uniform', m0: 1, p: 0 } : { type: 'regions', m0: [0.5, 1.5], p: [0, rich], scale: 3 } }, seed));
export const plant = (s, cards, [c, x, y]) => { put(s, cards[c], x, y); runSeason(s, null); };
export function replay(seed, size, delta, cards, plan, H, flat = false, rich) { const s = land(seed, size, delta, flat, rich); for (const m of plan) plant(s, cards, m); while (s.season < H) runSeason(s, null); return s; }
export function search({ seed, size = 5, delta, letters, arm, amount, H, turns = T, width = 8, flat = false, kind, strong, rich }) {
  const cards = deck(arm, amount, kind, strong); let beam = [{ s: land(seed, size, delta, flat, rich), plan: [], V: 0 }];
  for (let t = 0; t < turns; t++) { const groups = new Map();
    for (const b of beam) for (const c of letters) for (const q of b.s.cells.values()) { if (kind === 'limited' && c === 'R' && b.plan.filter((m) => m[0] === 'R').length === 2) continue; if (q.tree) continue; const e = copy(b.s), m = [c, q.x, q.y]; plant(e, cards, m); while (e.season < H) runSeason(e, null); const plan = [...b.plan, m], k = plan.map((x) => x[0]).sort().join(''); if (!groups.has(k)) groups.set(k, []); groups.get(k).push({ from: b, m, plan, V: e.vitality, conv: e.stats.soil.converted }); }
    beam = [...groups.values()].flatMap((G) => { G.sort((a, b) => b.V - a.V); const top = G.slice(0, width), more = G.slice(width).sort((a, b) => b.conv - a.conv).slice(0, 4); return [...top, ...more]; }).map(({ from, m, plan, V }) => { const s = t < turns - 1 ? copy(from.s) : null; if (s) plant(s, cards, m); return { s, plan, V }; }); } // only survivors keep a board
  return beam.reduce((a, b) => (b.V > a.V ? b : a));
}
export const SETS = [['R', null], ['RK', null], ['RKD', null], ...['idle', 'all:equal', 'occupied:equal', 'covered:equal', 'all:low', 'covered:capacity'].map((a) => ['RKM', a])];
const turns8 = (size) => [0, 1].flatMap((f) => [0, 1, 2, 3].map((r) => ([c, x, y]) => { if (f) x = size - 1 - x; for (let i = 0; i < r; i++) [x, y] = [size - 1 - y, x]; return [c, x, y]; }));
function job({ kind, seed, delta, H, set, amount, strong, rich }) {
  const [letters, arm] = (kind === 'limited' ? LIMITED : SETS)[set], b = search({ seed, delta, H, letters, arm, amount, kind, strong, rich }), s = replay(seed, 5, delta, deck(arm, amount, kind, strong), b.plan, H, false, rich);
  if (Math.abs(s.vitality - b.V) > 1e-6) throw new Error('replay differs');
  const row = { kind, ...(strong ? { strong, rich } : {}), seed, delta, H, letters, arm, amount, V: b.V, plan: b.plan, converted: s.stats.soil.converted, spent: s.stats.soil.depleted, moved: s.stats.soil.transferred, m0: b.plan.map(([, x, y]) => s.cells.get(`${x},${y}`).m0) };
  // Potential that reached a cell by transfer before anything was planted there.
  const at = Object.fromEntries(b.plan.map(([, x, y], t) => [`${x},${y}`, t])); let prepared = 0; for (const e of s.chainLog) for (const o of e.soil) if (o.op === 'transfer' && o.actual > 0 && at[o.cell] > e.season) prepared += o.actual; row.prepared = prepared;
  if (letters === 'R') { const f = search({ seed, delta, H, letters: 'R', flat: true, kind }); row.ignoringLand = turns8(5).reduce((a, r) => a + replay(seed, 5, delta, deck(null, 0, kind), f.plan.map(r), H).vitality, 0) / 8; }
  return row;
}
export const LIMITED = [['RW', null], ['RWK', null], ['RWKD', null], ...['all:equal', 'occupied:equal', 'covered:equal', 'all:low', 'covered:capacity'].map((a) => ['RWKM', a])];
export const jobs = []; for (const kind of ['cluster', 'solo']) for (let seed = 2001; seed <= 2016; seed++) for (const H of kind === 'solo' ? [12, 24] : [24]) for (const delta of H === 24 ? [0.5, 0.75] : [0.75]) SETS.forEach(([l], set) => (l.includes('M') ? (delta === 0.75 && H === 24 ? [2, 4] : [2]) : [0]).forEach((amount) => jobs.push({ kind, seed, delta, H, set, amount })));
// Sensitivity, not a balance proposal: richer land (Potential up to 8, 24, 48 per cell) and stronger targets (60 or 150 points). Node: --limited -> limited.jsonl
export const limited = []; for (let seed = 2001; seed <= 2012; seed++) for (const rich of [8, 24, 48]) for (const strong of [60, 150]) LIMITED.forEach(([l], set) => limited.push({ kind: 'limited', seed, delta: 0.75, H: 24, set, amount: l.includes('M') ? 2 : 0, strong, rich }));
const useLimited = isMainThread ? process.argv.includes('--limited') : workerData?.limited;
if (!isMainThread && workerData?.plan) parentPort.on('message', (i) => parentPort.postMessage([i, job((useLimited ? limited : jobs)[i])]));
else if (import.meta.main) { const num = (k, d) => Number(process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d); pool(new URL(import.meta.url), { plan: true, limited: useLimited }, (useLimited ? limited : jobs).length, useLimited ? 'limited.jsonl' : 'plan-game.jsonl', { workers: num('workers', 6), minutes: num('minutes', Infinity), flat: false }); }
