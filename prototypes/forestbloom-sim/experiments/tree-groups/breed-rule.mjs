// The breeding rule 'age' against today's coins, with full lives and Cypress on birth in both (owner said yes, 2026-12-25).
//   node breed-rule.mjs   plays what is missing of 80 games, then prints. One worker, CPU budget as in balance.mjs.
// Bots that plant bred seeds only: network and saver, 20 seeds each.
//
// Fixed before the first run. The rule passes when, for BOTH bots:
//   1. score:  geometric mean against coins over 1       2. chains of 3+ steps: more than with coins
//   3. growth: base points per act of generation 3 and later at least as high as with coins
//   4. safety: at most one more game ended by the CPU limit than with coins
// Predictions: 1, 2 and 3 hold. 4 is the danger: an older Linden beside an Aspen now always gives "on planting: breed".
import os from 'node:os';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { PARTS, playJob } from './balance.mjs';
import { newTally, readLog } from './connect.mjs';
import { makePacer } from '../dead-paths/pass-1/pacer.mjs';

const FILE = new URL('./evidence/breed-rule.jsonl', import.meta.url), id = (r) => `${r.breedRule}|${r.bot}|${r.seed}`;
const read = () => (existsSync(FILE) ? readFileSync(FILE, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
const JOBS = ['coins', 'age'].flatMap((breedRule) => PARTS['bots-new'].filter((j) => ['network', 'saver'].includes(j.bot)).map((j) => ({ ...j, breedRule })));
const slot = (name) => { const g = Number(name.match(/ g(\d+)$/)?.[1] ?? 0); return g === 0 ? 'first' : g < 3 ? 'gen 1 to 2' : 'gen 3+'; };

async function play(pacer) {
  const done = new Set(read().map(id));
  for (const j of JOBS.filter((x) => !done.has(id(x)))) {
    const t = newTally(), acts = {}, born = { n: 0, kin: 0, life: 0, gen: 0 }, seen = new Set(); let stats;
    const r = await playJob(j, pacer, (s) => {
      stats = s.stats; readLog(t, s.chainLog);
      for (const e of s.chainLog) { const a = (acts[slot(e.name)] ??= { n: 0, base: 0, wakes: 0 }); a.n++; a.base += e.base; for (const w of e.wakers) acts[slot(w.name)].wakes++; }
      for (const { id: k, genome: g } of s.store) if (!seen.has(k)) { seen.add(k); born.n++; born.life += g.lifespan; born.gen = Math.max(born.gen, g.lineage.gen); }
    });
    appendFileSync(FILE, `${JSON.stringify({ ...j, vitality: r.vitality, stopped: r.stopped, seasons: r.seasons, births: r.births, placements: stats.placements, hybrids: stats.hybridsPlanted, trees: r.trees, acts, born, ...t })}\n`);
  }
}

const sum = (a, f) => a.reduce((x, r) => x + f(r), 0), mean = (a) => sum(a, (x) => x) / a.length, steps = (n) => (r) => sum(Object.entries(r.chains), ([k, v]) => (Number(k) >= n ? v : 0));
const T95 = [0, 0, 12.71, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179, 2.160, 2.145, 2.131, 2.120, 2.110, 2.101, 2.093];
function report() {
  const rows = read(), out = [];
  for (const bot of ['network', 'saver']) {
    const all = { coins: rows.filter((r) => r.bot === bot && r.breedRule === 'coins'), age: rows.filter((r) => r.bot === bot && r.breedRule === 'age') };
    const ok = new Set(all.coins.filter((r) => !r.stopped && !all.age.find((x) => x.seed === r.seed)?.stopped).map((r) => r.seed));
    const [c, a] = ['coins', 'age'].map((k) => all[k].filter((r) => ok.has(r.seed))), logs = a.map((r) => Math.log(r.vitality / c.find((x) => x.seed === r.seed).vitality)), m = mean(logs);
    const half = T95[logs.length] * Math.sqrt(sum(logs, (x) => (x - m) ** 2) / (logs.length - 1) / logs.length);
    out.push('', `**${bot}**, ${ok.size} seeds compared, ended by the limit: coins ${all.coins.filter((r) => r.stopped).map((r) => r.seed)} age ${all.age.filter((r) => r.stopped).map((r) => `${r.seed} (year ${Math.ceil(r.seasons / 4)})`)}`);
    out.push(`score age / coins × ${Math.exp(m).toFixed(2)} (${Math.exp(m - half).toFixed(2)} to ${Math.exp(m + half).toFixed(2)}), higher in ${logs.filter((x) => x > 0).length}`, '', '| | coins | age |', '|---|---|---|');
    const row = (label, f) => out.push(`| ${label} | ${f(c)} | ${f(a)} |`), median = (g) => { const v = g.map((r) => r.vitality).sort((x, y) => x - y); return Math.round((v[(v.length - 1) >> 1] + v[v.length >> 1]) / 2); };
    row('median score', median); row('chains of 3+', (g) => sum(g, steps(3))); row('chains of 4+', (g) => sum(g, steps(4))); row('chains of 5+', (g) => sum(g, steps(5)));
    row('births per game', (g) => Math.round(mean(g.map((r) => r.births)))); row('plantings per game', (g) => Math.round(mean(g.map((r) => r.placements)))); row('bred trees planted per game', (g) => Math.round(mean(g.map((r) => r.hybrids))));
    row('mean life at birth', (g) => (sum(g, (r) => r.born.life) / sum(g, (r) => r.born.n)).toFixed(1)); row('deepest generation (mean)', (g) => mean(g.map((r) => r.born.gen)).toFixed(1));
    for (const k of ['first', 'gen 1 to 2', 'gen 3+']) row(`${k}: acts, base points per act, woken per act`, (g) => { const t = (f) => sum(g, (r) => r.acts[k]?.[f] ?? 0); return `${t('n')}, ${(t('base') / t('n')).toFixed(1)}, ${(t('wakes') / t('n')).toFixed(2)}`; });
    row('own points of bred trees (mean share)', (g) => `${Math.round(100 * mean(g.map((r) => (r.kinds.hybrid?.points ?? 0) / r.vitality)))}%`);
  }
  return out.join('\n');
}

os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
const pacer = makePacer();
try { await play(pacer); await pacer.finish(); } finally { console.log('CPU', JSON.stringify(pacer.report())); }
console.log(report());
