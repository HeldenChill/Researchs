// Walnut, poison as a tool (owner approved, 2026-12-25). Design: .cursor/plans/design/2026-12-25-forest-bloom-poison-hurry.md
//   node walnut.mjs <part>   parts: on, silent (farmer 20 seeds, scorer 8), net-on, net-silent (network 8, the only bot here that plants bred trees)
//                              swap (farmer 20, scorer 8): Walnut in Willow's slot, against the saved games of today's set
//   node walnut.mjs report   One part at a time.
// Both sides draw from the same 15 trees. Silent: Walnut stands there, its rule never fires.
//
// Fixed before the first game. "Pass" needs all four, on the 20 farmer games (geometric mean per seed, 95% interval):
//   1. connections: more chains of 4+ steps than silent      2. points: the interval of the score reaches 1 or more
//   3. no new explosion: score at most x 3, no farmer or scorer game ended by the CPU limit, not more network games ended than silent
//   4. no ruler: no tree makes more than half of the points (mean share)
// If only 3 fails: try "wakes one tree, the oldest".
// Predictions: 1 passes, 1.3 to 2 times the long chains, the new ones at year end. 2 passes, score x 1.0 to 1.6. 4 passes, Maple stays largest.
//   3 passes for farmer and scorer. The network part is the risk: "every year" can reach Linden's job.
// Known flaw of the silent network games: children can inherit "never" from the silent Walnut, so that side is a little too weak.
//
// swap is in the set since then (owner), so it needs no switch. "Today" is the set before it, the switch willow.
// swap (owner said yes after the four parts above failed rule 1). The other side is part feed2 of fig-kill.mjs: today's 14 trees, same seeds,
// same hands until the first bred child differs. Same four rules, "silent" read as "today". No network games in this part.
// Predictions, before its first game: no thinning, so chains of 4+ come close to today's 55, 45 to 65. A coin flip for rule 1, because
//   Walnut still uses up the trees Elder would wake. Score x 1.0 to 1.6. Rules 3 and 4 pass.
import os from 'node:os';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { playJob } from './balance.mjs';
import { newTally, readLog } from './connect.mjs';
import { makePacer } from '../dead-paths/pass-1/pacer.mjs';

const FILE = new URL('./evidence/walnut.jsonl', import.meta.url), NAME = 'Walnut', id = (r) => `${r.side}|${r.bot}|${r.seed}`;
const seeds = (bot, n) => Array.from({ length: n }, (_, i) => ({ set: 'groups', bot, seed: i + 1, change: 'walnut' }));
const main = [...seeds('farmer', 20), ...seeds('scorer', 8)], net = seeds('network', 8), silent = (jobs) => jobs.map((j) => ({ ...j, silent: NAME }));
const PARTS = { on: main, silent: silent(main), 'net-on': net, 'net-silent': silent(net), swap: main.map((j) => ({ ...j, change: undefined, breedRule: 'coins' })) };
const read = () => (existsSync(FILE) ? readFileSync(FILE, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
const bump = (o, k, x = 1) => { o[k] = (o[k] ?? 0) + x; };

async function play(part, pacer) {
  const done = new Set(read().map(id));
  for (const job of PARTS[part]) {
    const j = { ...job, side: job.silent ? 'silent' : part === 'swap' ? 'swap' : 'on' };
    if (done.has(id(j))) continue;
    const t = newTally(), end = newTally(), w = { acts: 0, paid: 0, died: 0, heard: 0, payers: {} }, alive = {}; let stats, years = 0, kills = 0;
    const r = await playJob(j, pacer, (s) => {
      stats = s.stats; years++; readLog(t, s.chainLog); readLog(end, s.chainLog.filter((e) => e.origin !== 'player'));
      const wakes = new Set(s.chainLog.flatMap((e) => e.wakers));
      for (const e of s.chainLog) {
        if (e.name === NAME) w.acts++;
        if (e.toll) { w.paid++; bump(w.payers, e.name.includes(' x ') ? 'hybrid' : e.name); }
        if (e.died) { w.died++; if (wakes.has(e)) w.heard++; }
        kills += e.kills ?? 0;
      }
      for (const x of s.trees) bump(alive, x.genome.tags[0]);
    });
    appendFileSync(FILE, `${JSON.stringify({ ...j, vitality: r.vitality, stopped: r.stopped, births: r.births, placements: stats.placements, hybrids: stats.hybridsPlanted, poison: stats.blightSnags, kills, walnut: w, alive, years, endChains: end.chains, ...t })}\n`);
  }
}

const sum = (a, f) => a.reduce((x, r) => x + f(r), 0), mean = (a) => sum(a, (x) => x) / a.length, longer = (key, n) => (r) => sum(Object.entries(r[key]), ([k, v]) => (Number(k) >= n ? v : 0));
const T95 = { 20: 2.093, 8: 2.365 };
function half(xs) { const m = mean(xs); return [m, (T95[xs.length] ?? NaN) * Math.sqrt(sum(xs, (x) => (x - m) ** 2) / (xs.length - 1) / xs.length)]; }
function report() {
  const rows = read(), out = [`Games ${rows.length}, ended by the CPU limit: ${rows.filter((r) => r.stopped).map(id).join(', ') || 0}`];
  const none = { acts: 0, paid: 0, died: 0, heard: 0, payers: {} }, figFile = new URL('./evidence/fig-kill.jsonl', import.meta.url);
  const now = readFileSync(figFile, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).filter((r) => r.kill === 'feed2')
    .map((r) => ({ ...r, side: 'today', walnut: none, kills: r.fig.kills, poison: r.blight, hybrids: 0, endChains: {} })); // chains at year end were not saved there
  for (const [bot, was, is] of [['farmer', 'today', 'swap'], ['scorer', 'today', 'swap'], ['farmer', 'silent', 'on'], ['scorer', 'silent', 'on'], ['network', 'silent', 'on']]) {
    const get = (side) => [...rows, ...now].filter((r) => r.side === side && r.bot === bot).sort((a, b) => a.seed - b.seed), off = get(was), on = get(is);
    if (!on.length || on.length !== off.length) continue;
    const row = (label, f) => out.push(`| ${label} | ${f(off)} | ${f(on)} |`), of = (f) => (g) => `${sum(g, f)}${sum(off, f) ? ` (${Math.round(100 * sum(g, f) / sum(off, f))}%)` : ''}`;
    const ok = on.map((r, i) => [r, off[i]]).filter(([a, b]) => !a.stopped && !b.stopped);
    const [m, h] = half(ok.map(([a, b]) => Math.log(a.vitality / b.vitality))), [d, e] = half(ok.map(([a, b]) => longer('chains', 4)(a) - longer('chains', 4)(b)));
    out.push('', `**${bot}**, ${on.length} seeds`, '', `| | ${was} | ${is} |`, '|---|---|---|');
    out.push(`| score against ${was}, ${ok.length} pairs | 1 | × ${Math.exp(m).toFixed(2)} (${Math.exp(m - h).toFixed(2)} to ${Math.exp(m + h).toFixed(2)}), higher in ${ok.filter(([a, b]) => a.vitality > b.vitality).length} |`);
    out.push(`| chains of 4+ per game, difference | | ${d.toFixed(2)} (${(d - e).toFixed(2)} to ${(d + e).toFixed(2)}), more in ${ok.filter(([a, b]) => longer('chains', 4)(a) > longer('chains', 4)(b)).length}, fewer in ${ok.filter(([a, b]) => longer('chains', 4)(a) < longer('chains', 4)(b)).length} |`);
    for (const n of [3, 4, 5, 6]) row(`chains of ${n}+ steps`, of(longer('chains', n)));
    row('of these 4+, at year end', (g) => (g[0].side === 'today' ? 'not saved' : sum(g, longer('endChains', 4))));
    const kinds = [...new Set(rows.flatMap((r) => Object.keys(r.kinds)))], share = (g, k, key = 'points') => mean(g.map((r) => (r.kinds[k]?.[key] ?? 0) / r.vitality));
    const top = (key) => (g) => kinds.map((k) => [k, share(g, k, key)]).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, s]) => `${k} ${Math.round(100 * s)}%`).join(', ');
    row('own points, largest', top('points')); row('points carried, largest', top('carried')); row('Walnut carried', (g) => `${Math.round(100 * share(g, NAME, 'carried'))}%`);
    row('Walnut acts, extra acts paid, died paying, heard by a tree', (g) => ['acts', 'paid', 'died', 'heard'].map((k) => sum(g, (r) => r.walnut[k])).join(', '));
    row('who pays', (g) => { const p = {}; for (const r of g) for (const [k, v] of Object.entries(r.walnut.payers)) bump(p, k, v); return Object.entries(p).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', '); });
    row('kills by Fig or bred trees', of((r) => r.kills)); row('births', of((r) => r.births)); row('plantings', of((r) => r.placements)); row('bred trees planted', (g) => sum(g, (r) => r.hybrids)); row('poisoned trees', (g) => sum(g, (r) => r.poison));
    row('trees alive per year', (g) => (sum(g, (r) => sum(Object.values(r.alive), (x) => x)) / sum(g, (r) => r.years)).toFixed(1)); row('ended by the CPU limit', (g) => g.filter((r) => r.stopped).length);
  }
  return out.join('\n');
}

const part = process.argv[2];
if (part === 'report') console.log(report());
else if (!PARTS[part]) { console.error(`parts: ${Object.keys(PARTS).join(', ')}, or report`); process.exitCode = 1; }
else {
  os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
  const pacer = makePacer();
  try { await play(part, pacer); await pacer.finish(); } finally { const c = pacer.report(); console.log(part, 'CPU', JSON.stringify({ wallMs: c.wallMs, avg: c.avgOneCpu, peak: c.peak1sMsUpperBound, overruns: c.overruns })); }
}
