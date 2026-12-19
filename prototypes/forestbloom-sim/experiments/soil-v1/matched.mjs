// Matched seeds: scalar, v1 on flat land, v1 on mapped land, v1 mapped without depletion. Scoring d everywhere.
// Run: node matched.mjs <stock|extended> <bot> > out.jsonl     Summary: node matched.mjs sum file...
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { makeState } from '../../src/board.js';
import { startSeason, endSeason } from '../../src/economy.js';
import { ECONOMY_CFG } from '../../src/economy-run.js';
import { BOTS } from '../../src/bots.js';
import { EXAMPLES } from '../../src/soil-examples.js';
import { med, r2, table, FLAT } from './lib.mjs';
const ARMS = { scalar: {}, 'v1 flat': { soilModel: 'v1', soilMap: FLAT }, v1: { soilModel: 'v1' }, 'v1 no depletion': { soilModel: 'v1', soilDelta: 0 } };
// Scalar has no Potential. Nearest match: convert a writes a soil (same 0.25 slope, free and permanent); deposit and transfer add 0.
const toScalar = (x) => { for (const r of x.rules) r.do = r.do.map((d) => ({ verb: 'add', amount: d.verb === 'convert' ? d.amount : 0, to: 'soil' })); return x; };
export function game(seed, roster, bot, arm) {
  const s = makeState(seed, { ...ECONOMY_CFG, scoring: 'd', soilChargeCaptured: false, ...ARMS[arm] });
  if (roster === 'extended') s.pool.push(...structuredClone(EXAMPLES).map((x) => (arm === 'scalar' ? toScalar(x) : x)));
  const cells = [...s.cells.values()], p0 = cells.reduce((a, c) => a + (c.p ?? 0), 0), byYear = [], plants = [], score = {}; let seen = 0, peakSoil = 0;
  for (let y = 0; y < s.cfg.years; y++) {
    for (let q = 0; q < s.cfg.seasonsPerYear; q++) {
      startSeason(s); BOTS[bot](s); endSeason(s);
      for (; seen < s.chainLog.length; seen++) { const e = s.chainLog[seen]; if (e.base + e.absorbed > 0) score[e.cell ?? e.listenerId] = (score[e.cell ?? e.listenerId] ?? 0) + 1; }
      for (const c of cells) peakSoil = Math.max(peakSoil, c.soil * s.cfg.soilBonus);
      plants.push(s.trees.map((t) => `${t.genome.name}@${t.x},${t.y}`).sort().join());
    }
    byYear.push(s.vitality);
  }
  const L = s.stats.soil, top = Object.values(score).sort((a, b) => b - a), sum = (k) => cells.reduce((a, c) => a + (c[k] ?? 0), 0);
  return { seed, roster, bot, arm, V: s.vitality, byYear, top: (s.stats.maxRun ?? 0) / (s.vitality || 1), peakMc: arm === 'scalar' ? peakSoil : L.peakMc, peakOwn: L?.peakOwn ?? null,
    supply: L ? p0 + L.deposited + L.deathDeposited : null, p0, strandedP: sum('p'), endMc: sum('mc'), ledger: L ?? null, finite: Number.isFinite(s.vitality),
    conc: L ? top.slice(0, 14).reduce((a, b) => a + b, 0) / (top.reduce((a, b) => a + b, 0) || 1) : null, trees: s.trees.length, board: createHash('md5').update(plants.join('|')).digest('hex') };
}
const [mode, ...rest] = process.argv.slice(2);
if (mode === 'sum') {
  const R = rest.flatMap((f) => readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l)));
  const f = (x) => (x >= 1e6 ? `${r2(x / 1e6)}M` : x >= 1e4 ? `${Math.round(x / 1e3)}K` : Math.round(x)), pc = (x) => `${Math.round(x * 100)}%`;
  const rows = [];
  for (const roster of ['stock', 'extended']) for (const bot of Object.keys(BOTS)) for (const arm of Object.keys(ARMS)) {
    const S = R.filter((r) => r.roster === roster && r.bot === bot && r.arm === arm); if (!S.length) continue;
    const B = R.filter((r) => r.roster === roster && r.bot === bot && r.arm === 'scalar'), v = (k) => med(S.map(k)), L = arm !== 'scalar';
    const ratio = med(S.map((r) => r.V / (B.find((b) => b.seed === r.seed).V || 1))), same = S.filter((r) => r.board === B.find((b) => b.seed === r.seed).board).length;
    rows.push([roster, bot, arm, f(v((r) => r.V)), `${f(Math.min(...S.map((r) => r.V)))} to ${f(Math.max(...S.map((r) => r.V)))}`, r2(ratio), `${same}/${S.length}`, `${pc(v((r) => r.top))}, ${pc(Math.max(...S.map((r) => r.top)))}`,
      `${r2(v((r) => r.peakMc))}, ${r2(Math.max(...S.map((r) => r.peakMc)))}`, L ? pc(v((r) => r.strandedP / (r.supply || 1))) : '', L ? pc(v((r) => r.ledger.emptyCharges / (r.ledger.charges || 1))) : '', L ? r2(v((r) => r.endMc)) : '', L ? pc(v((r) => r.conc)) : '', S.filter((r) => !r.finite || r.ledger?.nonFinite).length]);
  }
  console.log(table(['Roster', 'Bot', 'Arm', 'Median V', 'Range', 'Median ratio to scalar', 'Same boards as scalar', 'Largest run share (median, worst)', 'Peak Mc (median, worst)', 'Potential unconverted', 'Charges on empty Mc', 'Mc left at end', 'Productive fires on top 14 cells', 'Non-finite'], rows));
} else for (const arm of Object.keys(ARMS)) for (let seed = 1; seed <= (mode && rest[0] === 'scorer' ? 10 : 20); seed++) console.log(JSON.stringify(game(seed, mode, rest[0], arm)));
