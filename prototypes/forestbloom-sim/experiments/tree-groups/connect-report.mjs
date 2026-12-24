// Tables for connect.mjs. Geometric mean per seed with a 95% interval: the economy explodes, so one game can rule a plain mean.
import { readFileSync } from 'node:fs';
import { GROUP_PRESETS } from '../../src/presets.js';
import { canWake } from './connect.mjs';

const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length, sum = (a, f) => a.reduce((x, r) => x + f(r), 0);
const longer = (n) => (r) => Object.entries(r.chains).reduce((a, [k, v]) => a + (k >= n ? v : 0), 0);
const pct = (x) => `${Math.round(100 * x)}%`;
const T95 = 2.093; // t for 19 degrees of freedom: 20 seeds

const rows = readFileSync(new URL('./evidence/connect.jsonl', import.meta.url), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
console.log(report());

function report() {
  const full = rows.filter((r) => r.bot === 'farmer' && !r.silent), of = new Map(full.map((r) => [r.seed, r])), wake = canWake(), out = [];
  out.push('| Tree | Can wake | Trees woken per act | Own points | Points carried | Silent: score left (95% interval) | Silent: chains of 3+ steps left | 4+ steps left |', '|---|---|---|---|---|---|---|---|');
  for (const { name } of GROUP_PRESETS) {
    const k = full.map((r) => r.kinds[name] ?? { fires: 0, wakes: 0, points: 0, carried: 0 }), quiet = rows.filter((r) => r.silent === name);
    const logs = quiet.map((r) => Math.log(r.vitality / of.get(r.seed).vitality)), m = mean(logs), half = T95 * Math.sqrt(sum(logs, (x) => (x - m) ** 2) / (logs.length - 1) / logs.length);
    const left = (f) => pct(sum(quiet, f) / sum(full, f)), share = (key) => pct(mean(full.map((r, i) => k[i][key] / r.vitality)));
    out.push(`| ${name} | ${wake[name].length} kinds | ${(sum(k, (x) => x.wakes) / Math.max(1, sum(k, (x) => x.fires))).toFixed(2)} | ${share('points')} | ${share('carried')} | × ${Math.exp(m).toFixed(2)} (${Math.exp(m - half).toFixed(2)} to ${Math.exp(m + half).toFixed(2)}) | ${left(longer(3))} | ${left(longer(4))} |`);
  }
  out.push('', '| Bot | Games | Acts per game | Woken by a tree | Biggest chain (mean) | Chains of 1 / 2 / 3 / 4 / 5 steps |', '|---|---|---|---|---|---|');
  for (const bot of ['farmer', 'scorer', 'network', 'saver', 'spreader']) {
    const g = rows.filter((r) => r.bot === bot && !r.silent);
    out.push(`| ${bot} | ${g.length} | ${Math.round(mean(g.map((r) => r.fires)))} | ${pct(sum(g, (r) => r.wokenFires) / sum(g, (r) => r.fires))} | ${mean(g.map((r) => r.biggest)).toFixed(1)} | ${[1, 2, 3, 4, 5].map((n) => sum(g, (r) => r.chains[n] ?? 0)).join(' / ')} |`);
  }
  const links = {};
  for (const r of full) for (const [k, v] of Object.entries(r.links)) links[k] = (links[k] ?? 0) + v;
  out.push('', `Links in the 20 farmer games: ${Object.entries(links).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', ')}.`);
  return out.join('\n');
}
