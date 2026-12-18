// Scoring modes in the real engine (2026-12-19): today, CS-1 and D, all 11 reaction trees, Yew range 2 cross (lab rule).
// Bots: farmer, network, spreader, saver (rule-of-thumb play) and scorer (chases the scoring in use).
// Run: node report-scoring.mjs <lifeScale>  -> one JSON line per game on stdout. Summary: node report-scoring.mjs sum file...
import { readFileSync } from 'node:fs';
import { makeState } from '../../src/board.js';
import { startSeason, endSeason } from '../../src/economy.js';
import { ECONOMY_CFG } from '../../src/economy-run.js';
import { BOTS } from '../../src/bots.js';

const SCORINGS = ['today', 'cs1', 'd'], BOTNAMES = ['farmer', 'network', 'spreader', 'saver', 'scorer'];
const cross = (g) => { if (g.name === 'Yew') g.rules[0].reach = { range: 2, shape: 'cross' }; return g; };

function game(seed, lifeScale, scoring, bot) {
  const cfg = { ...ECONOMY_CFG, lifeScale, scoring };
  const s = makeState(seed, cfg);
  s.pool.forEach(cross);
  for (let y = 0; y < cfg.years; y++) for (let q = 0; q < cfg.seasonsPerYear; q++) { startSeason(s); s.hand.forEach(cross); BOTS[bot](s); endSeason(s); }
  const st = s.stats;
  return { seed, lifeScale, scoring, bot, V: s.vitality, planted: st.gainPlayer / (s.vitality || 1), top: st.maxRun / (s.vitality || 1), maxRun: st.maxRun, waves: st.maxWaves,
    trees: s.trees.length, placements: st.placements, fires: s.chainLog.length, rootBy: st.rootBy ?? null };
}

if (process.argv[2] !== 'sum') {
  const ls = Number(process.argv[2]);
  for (const bot of BOTNAMES) for (const scoring of SCORINGS) for (let seed = 1; seed <= 10; seed++) console.log(JSON.stringify(game(seed, ls, scoring, bot)));
} else {
  const rows = process.argv.slice(3).flatMap((f) => readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l)));
  const med = (xs) => { const s = [...xs].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const f = (x) => (x >= 1e6 ? (x / 1e6).toFixed(2) + 'M' : x >= 1e4 ? Math.round(x / 1e3) + 'K' : Math.round(x).toLocaleString('en-US'));
  const pc = (x) => Math.round(x * 100) + '%';
  console.log('| Life | Bot | Scoring | Median | Min | Max | Planted | Biggest run (median, worst) | Longest wave run | Trees | Top roots |');
  console.log('|---|---|---|---:|---:|---:|---:|---:|---:|---:|---|');
  for (const ls of [1, 2, 3]) for (const bot of BOTNAMES) for (const scoring of SCORINGS) {
    const R = rows.filter((r) => r.lifeScale === ls && r.bot === bot && r.scoring === scoring);
    if (!R.length) continue;
    const by = {};
    for (const r of R) for (const [n, v] of Object.entries(r.rootBy ?? {})) by[n.includes(' x ') ? 'hybrids' : n] = (by[n.includes(' x ') ? 'hybrids' : n] ?? 0) + v / (r.V || 1) / R.length;
    const roots = Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n, v]) => `${n} ${pc(v)}`).join(', ') || 'n/a';
    console.log(`| x${ls} | ${bot} | ${scoring} | ${f(med(R.map((r) => r.V)))} | ${f(Math.min(...R.map((r) => r.V)))} | ${f(Math.max(...R.map((r) => r.V)))} | ${pc(med(R.map((r) => r.planted)))} | ${pc(med(R.map((r) => r.top)))}, ${pc(Math.max(...R.map((r) => r.top)))} | ${Math.max(...R.map((r) => r.waves))} | ${med(R.map((r) => r.trees))} | ${roots} |`);
  }
}
