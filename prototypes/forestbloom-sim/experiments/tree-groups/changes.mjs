// Two changes, one at a time, against the same seeds of today's set (owner said yes, 2026-12-25). 56 new games, 28 replays.
// Its games were played at commit adb39a4, before the life repair and before Cypress heard births. To play them again, check out that commit.
//   node changes.mjs   plays what is missing, then prints the tables. One worker, CPU budget as in balance.mjs.
//
// Fixed before the first run. "Keep" needs both, on the 20 farmer games (geometric mean per seed, 95% interval):
//   fig-oldest:    score above today with the whole interval over 1, and chains of 4+ steps at least 80% of today
//   cypress-birth: its rule earns its place (score without it below 0.95, whole interval under 1), and chains of 3+ steps above today
// Predictions: fig-oldest helps, but Fig still costs its owner (score without Fig stays over 1). cypress-birth gives more chains
//   of 3 steps, none of 4+, since Cypress still wakes nobody.
// The silent games are reused: a silent rule never runs, so its text does not matter, and the farmer plants no bred seed.
import os from 'node:os';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { PARTS, keyOf, playJob } from './balance.mjs';
import { newTally, readLog } from './connect.mjs';
import { makePacer } from '../dead-paths/pass-1/pacer.mjs';

const read = (name) => { const f = new URL(`./evidence/${name}.jsonl`, import.meta.url); return existsSync(f) ? readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []; };
const SETS = ['today', 'fig-oldest', 'cypress-birth'], id = (r) => `${r.change}|${r.bot}|${r.seed}`;
const JOBS = SETS.flatMap((change) => [...PARTS['bots-new'].filter((j) => j.bot === 'farmer'), ...PARTS['scorer-new']].map((j) => ({ ...j, change })));

async function play(pacer) {
  const done = new Set(read('changes').map(id)), old = new Map(read('connect').map((r) => [keyOf(r), r.vitality]));
  for (const j of JOBS.filter((x) => !done.has(id(x)))) {
    const t = newTally(); let stats, kills = 0;
    const r = await playJob({ ...j, change: j.change === 'today' ? undefined : j.change }, pacer, (s) => {
      readLog(t, s.chainLog); stats = s.stats;
      for (const e of s.chainLog) if (e.name === 'Strangler Fig' && e.targets.length > e.fizzled.length) kills++;
    });
    if (j.change === 'today' && r.vitality !== old.get(keyOf(j))) throw new Error(`not the same game: ${id(j)}`);
    appendFileSync(new URL('./evidence/changes.jsonl', import.meta.url), `${JSON.stringify({ ...j, vitality: r.vitality, stopped: r.stopped, births: r.births, placements: stats.placements, blight: stats.blightSnags, kills, ...t })}\n`);
  }
}

const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length, sum = (a, f) => a.reduce((x, r) => x + f(r), 0);
const steps = (n) => (r) => sum(Object.entries(r.chains), ([k, v]) => (Number(k) >= n ? v : 0));
const T95 = { 20: 2.093, 8: 2.365 };
function ratio(a, b) { // score of a / score of b, seed by seed
  const at = new Map(b.map((r) => [r.seed, r.vitality])), logs = a.map((r) => Math.log(r.vitality / at.get(r.seed))), m = mean(logs);
  const half = T95[logs.length] * Math.sqrt(sum(logs, (x) => (x - m) ** 2) / (logs.length - 1) / logs.length);
  return `× ${Math.exp(m).toFixed(2)} (${Math.exp(m - half).toFixed(2)} to ${Math.exp(m + half).toFixed(2)}), better in ${logs.filter((x) => x > 0).length} of ${logs.length}`;
}
function report() {
  const rows = read('changes'), quiet = [...read('connect'), ...read('mute-fig')].filter((r) => r.silent), get = (c, bot) => rows.filter((r) => r.change === c && r.bot === bot);
  const out = [`Games ended by the CPU limit: ${rows.filter((r) => r.stopped).length}`, '', '| Bot | Set | Score against today | Chains of 3+ | Chains of 4+ | Biggest chain | Births | Plantings | Fig kills | Blighted trees |', '|---|---|---|---|---|---|---|---|---|---|'];
  for (const bot of ['farmer', 'scorer']) for (const c of SETS) {
    const g = get(c, bot), t = get('today', bot), pct = (f) => `${sum(g, f)} (${Math.round(100 * sum(g, f) / sum(t, f))}%)`;
    out.push(`| ${bot} | ${c} | ${c === 'today' ? '1' : ratio(g, t)} | ${pct(steps(3))} | ${pct(steps(4))} | ${mean(g.map((r) => r.biggest)).toFixed(1)} | ${pct((r) => r.births)} | ${pct((r) => r.placements)} | ${pct((r) => r.kills)} | ${pct((r) => r.blight)} |`);
  }
  out.push('', '| Score without the tree | Bot | Today | After its change |', '|---|---|---|---|');
  for (const [n, c, bot] of [['Strangler Fig', 'fig-oldest', 'farmer'], ['Strangler Fig', 'fig-oldest', 'scorer'], ['Cypress', 'cypress-birth', 'farmer']]) {
    const q = quiet.filter((r) => r.silent === n && r.bot === bot);
    out.push(`| ${n} | ${bot} | ${ratio(q, get('today', bot))} | ${ratio(q, get(c, bot))} |`);
  }
  out.push('', '| Tree | Set | Acts | Woken | Own points | Carried | Woken by |', '|---|---|---|---|---|---|---|');
  for (const n of ['Strangler Fig', 'Cypress', 'Linden', 'Rowan', 'Elder', 'Aspen']) for (const c of SETS) {
    const g = get(c, 'farmer'), k = (key) => sum(g, (r) => r.kinds[n]?.[key] ?? 0), share = (key) => `${Math.round(100 * mean(g.map((r) => (r.kinds[n]?.[key] ?? 0) / r.vitality)))}%`, by = {};
    for (const r of g) for (const [l, v] of Object.entries(r.links)) if (l.endsWith(`> ${n}`)) by[l.split(' >')[0]] = (by[l.split(' >')[0]] ?? 0) + v;
    out.push(`| ${n} | ${c} | ${k('fires')} | ${Math.round(100 * k('woken') / k('fires'))}% | ${share('points')} | ${share('carried')} | ${Object.entries(by).map(([a, v]) => `${a} ${v}`).join(', ')} |`);
  }
  return out.join('\n');
}

os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
const pacer = makePacer();
try { await play(pacer); await pacer.finish(); } finally { console.log('CPU', JSON.stringify(pacer.report())); }
console.log(report());
