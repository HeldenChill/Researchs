// Multi-placement baseline report (doc 11): 5 bots and the old single-placement loop, seeds 1 to 10.
// Stop rule: one game over 120 s stops the sweep and names the bot and seed.
import { runEconomyGame, ECONOMY_CFG } from './economy-run.js';
import { BOTS } from './bots.js';
import { runGame } from './run.js';
import { greedyAgent } from './agent.js';
import { CONFIG } from './config.js';

const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
// CLI: --snagRot N (default off), --no-old (skip the slow old single loop).
const arg = (name) => { const i = process.argv.indexOf(name); return i < 0 ? undefined : process.argv[i + 1]; };
const snagRot = arg('--snagRot') ? Number(arg('--snagRot')) : Infinity;
const withOld = !process.argv.includes('--no-old');
const lifeScale = arg('--lifeScale') ? Number(arg('--lifeScale')) : 1;
const ECO = { ...ECONOMY_CFG, snagRot, lifeScale };
const LIMIT_MS = 120000;
const median = (xs) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r1 = (x) => Math.round(x * 10) / 10;

const rows = [];
const runners = [
  ...Object.entries(BOTS).map(([name, bot]) => [name, (seed) => runEconomyGame(seed, ECO, bot)]),
  ...(withOld ? [['old single', (seed) => {
    const r = runGame(seed, { ...CONFIG, chainMode: 'waves', presetSet: 'reaction', snagRot, lifeScale }, greedyAgent);
    return { ...r, placements: null, extraPlacements: 0, hybridsPlanted: null, converted: 0, storeEnd: null, storeMax: null, boardFill: r.treesAtEnd / 144 };
  }]] : []),
];
console.log(`snagRot: ${snagRot}, lifeScale: ${lifeScale}`);
for (const [name, run] of runners) {
  const results = [];
  const t0 = Date.now();
  let stopped = '';
  for (const seed of SEEDS) {
    const t = Date.now();
    results.push(run(seed));
    if (Date.now() - t > LIMIT_MS) { stopped = `STOPPED at seed ${seed} (${Math.round((Date.now() - t) / 1000)} s)`; break; }
  }
  const med = (k) => (results[0][k] === null || results[0][k] === undefined ? 'n/a' : r1(median(results.map((r) => r[k]))));
  const v = results.map((r) => r.finalVitality);
  const share = median(results.map((r) => (r.gainPlayer + r.gainAuto ? r.gainPlayer / (r.gainPlayer + r.gainAuto) : 0)));
  rows.push([name, med('finalVitality'), r1(Math.min(...v)), r1(Math.max(...v)), med('placements'), med('extraPlacements'), med('births'),
    med('hybridsPlanted'), med('converted'), med('storeEnd'), med('storeMax'), med('treesAtEnd'), med('snagsAtEnd'), r1(median(results.map((r) => r.boardFill)) * 100) + '%', r1(share * 100) + '%',
    med('maxWaves'), med('waveCapHits'), `${Math.round((Date.now() - t0) / 1000)} s, ${results.length} seeds${stopped ? ', ' + stopped : ''}`]);
  console.error(`done ${name}`);
}
const head = ['bot', 'final V (median)', 'min V', 'max V', 'placements', 'extras', 'births', 'hybrids planted', 'converted', 'store end', 'store max',
  'trees', 'snags', 'board fill', 'player gain share', 'max waves', 'wave cap hits', 'time'];
console.log(`| ${head.join(' | ')} |\n|${head.map(() => '---').join('|')}|`);
for (const r of rows) console.log(`| ${r.join(' | ')} |`);
