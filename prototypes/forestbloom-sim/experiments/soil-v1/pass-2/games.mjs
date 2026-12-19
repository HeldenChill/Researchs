// Part 4. Matched full games on the mapped land. Run: node games.mjs <original|scarce> <bot> <delta> > results/games-<roster>-<bot>-<delta>.jsonl
// Bots: farmer, scorer (80 seasons); plan1, plan8, blind8 (40 seasons, see planner below). Summary: node games.mjs sum files...
import { createHash } from 'node:crypto';
import { makeState, canPlace, inRange } from '../../../src/board.js';
import { startSeason, endSeason, play } from '../../../src/economy.js';
import { ECONOMY_CFG } from '../../../src/economy-run.js';
import { BOTS } from '../../../src/bots.js';
import { cloneState } from '../../../src/agent.js';
import { makeRng } from '../../../src/rng.js';
import { EXAMPLES } from '../../../src/soil-examples.js';
import { med, r2, table, jsonl } from './util.mjs';
// scarce: the same three cards, targets and cadence; deposit 2 becomes 1, transfer 1 becomes 2, convert stays 1.
const AMOUNT = { original: {}, scarce: { 'Ex Deposit': 1, 'Ex Transfer': 2 } };
const roster = (name) => structuredClone(EXAMPLES).map((x) => { if (AMOUNT[name][x.name]) x.rules[0].do[0].amount = AMOUNT[name][x.name]; return x; });
const SOIL = ['Ex Deposit', 'Ex Transfer', 'Ex Convert'];

// Bounded planner for the free placement. Every distinct hand card is tried on up to 12 cells; each option is played on for h seasons with
// farmer follow-ups, averaged over 2 imagined futures. Futures use the planner's own random stream, never the game's, so real draws stay hidden.
// The same futures are used for every option. Extra paid placements are made by farmer. blind: the land is flat and empty in the planner's copy.
function planner(h, blind = false) {
  return (state) => {
    const legal = [...state.cells.values()].filter((c) => canPlace(state, c.x, c.y)), around = (c, f) => inRange(state, c.x, c.y, 1).reduce((a, n) => a + f(n), 0);
    const flat = (f) => (blind ? () => 0 : f), best = (f) => [...legal].map((c) => [f(c), c]).sort((a, b) => b[0] - a[0]).slice(0, 4).map((x) => x[1]);
    const trees = (c) => around(c, (n) => (n.tree ? 1 : 0)), cells = [...new Set([...best(trees), ...best(flat((c) => trees(c) + 2 * (c.m0 + c.mc))), ...best(flat((c) => trees(c) + around(c, (n) => n.p) / 8))])];
    let top = null; const seen = new Set();
    state.hand.forEach((card, index) => { if (seen.has(card.name)) return; seen.add(card.name);
      for (const cell of cells) { let v = 0;
        for (let j = 0; j < 2; j++) {
          const s = cloneState(state); s.rng = makeRng((state.seedOf * 7919 + state.season * 104729 + j * 1299709 + 17) >>> 0);
          if (blind) for (const c of s.cells.values()) Object.assign(c, { m0: 1, mc: 0, p: 0 });
          const before = s.vitality; play(s, { from: 'hand', index, x: cell.x, y: cell.y }); BOTS.farmer(s); endSeason(s);
          for (let i = 1; i < h; i++) { startSeason(s); BOTS.farmer(s); endSeason(s); }
          v += s.vitality - before;
        }
        if (!top || v > top.v) top = { v, index, cell };
      } });
    if (top) { state.picks.push(state.hand[top.index].name); play(state, { from: 'hand', index: top.index, x: top.cell.x, y: top.cell.y }); }
    BOTS.farmer(state);
  };
}
export const PLAN = { plan1: planner(1), plan8: planner(8), blind8: planner(8, true) };
export function game(seed, name, bot, delta) {
  const years = PLAN[bot] ? 10 : 20, s = makeState(seed, { ...ECONOMY_CFG, scoring: 'd', soilModel: 'v1', soilDelta: delta, years,
    soilChargeCaptured: process.env.CAPTURED === '1' });
  s.pool.push(...roster(name)); s.picks = []; s.seedOf = seed;
  const cells = [...s.cells.values()], p0 = cells.reduce((a, c) => a + c.p, 0), byYear = [], draws = createHash('md5'), boards = createHash('md5');
  for (let y = 0; y < years; y++) { for (let q = 0; q < 4; q++) { startSeason(s); draws.update(s.hand.map((h) => h.name).join()); (PLAN[bot] ?? BOTS[bot])(s); endSeason(s); boards.update(s.trees.map((t) => `${t.genome.name}@${t.x},${t.y}`).join()); } byYear.push(s.vitality); }
  const L = s.stats.soil, sum = (k) => cells.reduce((a, c) => a + c[k], 0), made = {}, ops = { convert: [0, 0, 0], transfer: [0, 0, 0] }, aimed = new Set();
  for (const e of s.chainLog) for (const o of e.soil) if (ops[o.op]) { ops[o.op][o.actual <= 0 ? 0 : o.actual < o.requested ? 1 : 2]++; if (o.op === 'convert') { aimed.add(o.cell); made[o.cell] = (made[o.cell] ?? 0) + o.actual; } }
  const top = Object.values(made).sort((a, b) => b - a), supply = p0 + L.deposited + L.deathDeposited;
  return { seed, roster: name, bot, delta, V: s.vitality, V10: byYear[9], byYear, top: s.stats.maxRun / (s.vitality || 1), peakMc: L.peakMc, conc5: top.slice(0, 5).reduce((a, b) => a + b, 0) / (L.converted || 1), cultivated: top.filter((x) => x > 0).length,
    supply, unused: sum('p'), unusedNeverAimed: cells.filter((c) => !aimed.has(`${c.x},${c.y}`)).reduce((a, c) => a + c.p, 0), deposited: L.deposited, deathDeposited: L.deathDeposited, transferred: L.transferred, converted: L.converted, depleted: L.depleted, mcLeft: sum('mc'),
    charges: L.charges, emptyCharges: L.emptyCharges, ops, residP: sum('p') - (supply - L.converted), residMc: sum('mc') - (0.25 * L.converted - L.depleted), nonFinite: L.nonFinite, placements: s.stats.placements, picks: s.picks, draws: draws.digest('hex'), boards: boards.digest('hex') };
}
const [mode, bot, d] = process.argv.slice(2);
if (!import.meta.main); else if (mode !== 'sum') for (let seed = 1; seed <= 10; seed++) console.log(JSON.stringify(game(seed, mode, bot, Number(d))));
else {
  const R = jsonl(process.argv.slice(3)), pc = (x) => `${Math.round(100 * x)}%`, ds = [...new Set(R.map((r) => r.delta))].sort((a, b) => a - b), get = (r, b, dd) => R.filter((x) => x.roster === r && x.bot === b && x.delta === dd);
  const rows = []; for (const b of ['farmer', 'scorer', 'plan1', 'plan8', 'blind8']) for (const ros of ['original', 'scarce']) for (const dd of ds) { const S = get(ros, b, dd); if (!S.length) continue; const m = (f) => med(S.map(f)), all = (op, i) => S.reduce((a, r) => a + r.ops[op][i], 0) / (S.reduce((a, r) => a + r.ops[op].reduce((p, q) => p + q, 0), 0) || 1);
    rows.push([b, ros, dd, Math.round(m((r) => r.V)), `${Math.round(Math.min(...S.map((r) => r.V)))} to ${Math.round(Math.max(...S.map((r) => r.V)))}`, `${pc(m((r) => r.top))}, ${pc(Math.max(...S.map((r) => r.top)))}`, r2(m((r) => r.peakMc)), m((r) => r.cultivated), pc(m((r) => r.conc5)), r2(m((r) => r.converted / r.supply)), pc(m((r) => r.unused / r.supply)), pc(m((r) => r.unusedNeverAimed / (r.unused || 1))), r2(m((r) => r.transferred)), `${pc(all('convert', 0))}, ${pc(all('transfer', 0))}`, pc(m((r) => r.depleted / (0.25 * r.converted || 1))), pc(m((r) => r.emptyCharges / (r.charges || 1)))]); }
  console.log(table(['Bot', 'Roster', 'δ', 'Median V', 'Range', 'Largest run (median, worst)', 'Peak Mc', 'Cells cultivated', 'Conversion on top 5 cells', 'Converted / supply', 'Unused P', 'Unused on cells no converter ever aimed at', 'P moved', 'Soil actions with no stock (convert, transfer)', 'Mc spent / made', 'Charges on empty Mc'], rows));
  const pair = (A, B, f = (r) => r.V) => { const q = A.map((a) => f(a) / (f(B.find((x) => x.seed === a.seed)) || 1)); return `${r2(med(q))} (${q.filter((x) => x > 1).length}/${q.length})`; }, same = (A, B, k) => A.filter((a) => a[k] === B.find((x) => x.seed === a.seed)[k]).length;
  console.log('\n## Scarce over original, same seeds: median V ratio (seeds where scarce scored more), identical draws, identical boards\n');
  console.log(table(['Bot', ...ds.map((x) => `δ ${x}`)], ['farmer', 'scorer', 'plan1', 'plan8', 'blind8'].filter((b) => R.some((r) => r.bot === b)).map((b) => [b, ...ds.map((x) => { const A = get('scarce', b, x), B = get('original', b, x); return A.length ? `${pair(A, B)}, draws ${same(A, B, 'draws')}, boards ${same(A, B, 'boards')}` : ''; })])));
  console.log('\n## Bots on the same seeds after 40 seasons: median V ratio (seeds won)\n'); const v10 = (r) => r.V10;
  console.log(table(['Roster', 'δ', 'plan8 over plan1', 'plan8 over blind8', 'plan8 over scorer', 'plan8 over farmer'], ['original', 'scarce'].flatMap((r) => ds.filter((x) => get(r, 'plan8', x).length).map((x) => { const p = get(r, 'plan8', x), q = (b) => pair(p, get(r, b, x), v10); return [r, x, q('plan1'), q('blind8'), q('scorer'), q('farmer')]; }))));
  console.log('\n## Soil trees among planned placements\n');
  console.log(table(['Bot', 'Roster', 'δ', ...SOIL, 'All placements planned'], ['plan1', 'plan8', 'blind8'].flatMap((b) => ['original', 'scarce'].flatMap((r) => ds.filter((x) => get(r, b, x).length).map((x) => { const P = get(r, b, x).flatMap((q) => q.picks); return [b, r, x, ...SOIL.map((n) => pc(P.filter((q) => q === n).length / P.length)), P.length]; })))));
  console.log(`\nGames ${R.length}. Largest ledger residual: Potential ${Math.max(...R.map((r) => Math.abs(r.residP))).toExponential(1)}, Mult ${Math.max(...R.map((r) => Math.abs(r.residMc))).toExponential(1)}. Non-finite: ${R.filter((r) => r.nonFinite || !Number.isFinite(r.V)).length}.`);
}
