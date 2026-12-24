// A new kill for Fig in place of poison (owner said yes, 2026-12-25). Ideas: .cursor/plans/design/2026-12-25-forest-bloom-fig-kill-ideas.md
//   node fig-kill.mjs <part>   parts: today, silent, clean, strangle, feed, feed2. 28 games each: farmer 20 seeds, scorer 8. One part at a time.
//   node fig-kill.mjs report
// The set changed after the older games (Cypress on birth, full lives), so "today" and "silent" are played again.
//
//   clean:    today's kill, no poison. A control: what does the poison alone cost?
//   strangle: holds the oldest Broadleaf or Conifer, each act takes one year of its life and scores its age x 10, the last year kills
//   feed:     strangle, and the ground gets 1 soil per year the victim lived
//
// Fixed before the first run. "Keep" needs all three, on the 20 farmer games (geometric mean per seed, 95% interval):
//   1. score above today, whole interval over 1     2. chains of 4+ steps at least 80% of today     3. Fig's own points under 50%
// The goal behind it: a forest without Fig's rule should no longer score more (today about x 3).
// Predictions: clean helps a little (x 1.1 to 1.4) and Fig still costs its owner. strangle passes 1 and 3, and fails 2, because kills
//   come later and so there are fewer. feed scores more than strangle, with the same chains.
//
//   feed2:    feed, but each act takes two years (owner said yes, 2026-12-25, after the five parts above). Same three rules.
// The question: does a faster kill bring back the long chains? Predictions, before its first game: passes 1 and 3. Kills 60 to 75% of
//   today (feed 48%), victims about 5 years old, chains of 4+ steps 40 to 55% of today, so rule 2 fails again. Score 0.6 to 0.9 of feed.
// feed2 was the set until Walnut took Willow's place the same day, now the switch willow. "today" means the kill before it, the switch fig-fast. All 168 games can still be played again.
import os from 'node:os';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { PARTS, playJob } from './balance.mjs';
import { newTally, readLog } from './connect.mjs';
import { makePacer } from '../dead-paths/pass-1/pacer.mjs';

const FILE = new URL('./evidence/fig-kill.jsonl', import.meta.url), FIG = 'Strangler Fig', id = (r) => `${r.kill}|${r.bot}|${r.seed}`;
const KILLS = { today: { change: 'fig-fast' }, silent: { silent: FIG, change: 'fig-fast' }, clean: { change: 'fig-clean' }, strangle: { change: 'fig-strangle' }, feed: { change: 'fig-strangle-feed' }, feed2: { change: 'willow' } };
const read = () => (existsSync(FILE) ? readFileSync(FILE, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
const jobs = (kill) => [...PARTS['bots-new'].filter((j) => j.bot === 'farmer'), ...PARTS['scorer-new']].map((j) => ({ ...j, ...KILLS[kill], kill }));

async function play(kill, pacer) {
  const done = new Set(read().map(id));
  for (const j of jobs(kill).filter((x) => !done.has(id(x)))) {
    const t = newTally(), fig = { acts: 0, idle: 0, kills: 0, heard: 0, inPlay: 0, ages: 0, young: 0 }, alive = {}; let stats, soil = 0, years = 0;
    const r = await playJob(j, pacer, (s) => {
      stats = s.stats; years++; readLog(t, s.chainLog);
      const wakes = new Set(s.chainLog.flatMap((e) => e.wakers));
      for (const e of s.chainLog) if (e.name === FIG) {
        fig.acts++; if (!e.targets.length) fig.idle++;
        if (e.kills) { const age = e.base / 10; fig.kills++; fig.ages += age; if (age <= 3) fig.young++; if (wakes.has(e)) fig.heard++; if (e.origin === 'player') fig.inPlay++; }
      }
      for (const x of s.trees) alive[x.genome.tags[0]] = (alive[x.genome.tags[0]] ?? 0) + 1;
      soil += [...s.cells.values()].reduce((a, c) => a + c.soil, 0) / s.cells.size;
    });
    appendFileSync(FILE, `${JSON.stringify({ ...j, vitality: r.vitality, stopped: r.stopped, births: r.births, placements: stats.placements, blight: stats.blightSnags, fig, alive, years, soil: soil / years, ...t })}\n`);
  }
}

const sum = (a, f) => a.reduce((x, r) => x + f(r), 0), mean = (a) => sum(a, (x) => x) / a.length, steps = (n) => (r) => sum(Object.entries(r.chains), ([k, v]) => (Number(k) >= n ? v : 0));
const T95 = { 20: 2.093, 8: 2.365 };
function ratio(a, b) { // score of a / score of b, seed by seed
  const at = new Map(b.map((r) => [r.seed, r.vitality])), logs = a.map((r) => Math.log(r.vitality / at.get(r.seed))), m = mean(logs);
  const half = T95[logs.length] * Math.sqrt(sum(logs, (x) => (x - m) ** 2) / (logs.length - 1) / logs.length);
  return `× ${Math.exp(m).toFixed(2)} (${Math.exp(m - half).toFixed(2)} to ${Math.exp(m + half).toFixed(2)}), higher in ${logs.filter((x) => x > 0).length} of ${logs.length}`;
}
function report() {
  const rows = read(), out = [`Games ${rows.length}, ended by the CPU limit: ${rows.filter((r) => r.stopped).map(id).join(', ') || 0}`];
  for (const bot of ['farmer', 'scorer']) {
    const get = (k) => rows.filter((r) => r.kill === k && r.bot === bot), t = get('today'), have = Object.keys(KILLS).filter((k) => get(k).length === t.length);
    out.push('', `**${bot}**`, '', `| | ${have.join(' | ')} |`, `|---|${have.map(() => '---|').join('')}`);
    const row = (label, f) => out.push(`| ${label} | ${have.map((k) => f(get(k), k)).join(' | ')} |`), of = (f) => (g) => `${sum(g, f)} (${Math.round(100 * sum(g, f) / sum(t, f))}%)`;
    const share = (n, key) => (g) => `${Math.round(100 * mean(g.map((r) => (r.kinds[n]?.[key] ?? 0) / r.vitality)))}%`, figs = (f) => (g, k) => (k === 'silent' ? '' : f(g));
    row('score against today', (g, k) => (k === 'today' ? 1 : ratio(g, t))); row('score against feed', (g, k) => (k === 'feed2' ? ratio(g, get('feed')) : '')); row('score without Fig against this', (g, k) => (k === 'silent' ? '' : ratio(get('silent'), g)));
    row('chains of 3+ steps', of(steps(3))); row('chains of 4+ steps', of(steps(4))); row('chains of 5+ steps', (g) => sum(g, steps(5)));
    row('Fig own points', share(FIG, 'points')); row('Fig points carried', share(FIG, 'carried')); row('Rowan own points', share('Rowan', 'points'));
    row('Fig acts, without a host', figs((g) => `${sum(g, (r) => r.fig.acts)}, ${sum(g, (r) => r.fig.idle)}`)); row('kills', figs(of((r) => r.fig.kills)));
    row('kills heard by a tree', figs((g) => `${Math.round(100 * sum(g, (r) => r.fig.heard) / sum(g, (r) => r.fig.kills))}%`)); row('kills right after a planting', figs((g) => `${sum(g, (r) => r.fig.inPlay)}`));
    row('mean age of victim, 3 or younger', figs((g) => `${(sum(g, (r) => r.fig.ages) / sum(g, (r) => r.fig.kills)).toFixed(1)}, ${Math.round(100 * sum(g, (r) => r.fig.young) / sum(g, (r) => r.fig.kills))}%`));
    row('poisoned trees', (g) => sum(g, (r) => r.blight)); row('births', of((r) => r.births)); row('plantings', of((r) => r.placements));
    row('trees alive per year: Broadleaf, Conifer', (g) => ['broadleaf', 'conifer'].map((n) => (sum(g, (r) => r.alive[n] ?? 0) / sum(g, (r) => r.years)).toFixed(1)).join(', ')); row('soil per cell', (g) => mean(g.map((r) => r.soil)).toFixed(1));
  }
  return out.join('\n');
}

const part = process.argv[2];
if (part === 'report') console.log(report());
else if (!KILLS[part]) { console.error(`parts: ${Object.keys(KILLS).join(', ')}, or report`); process.exitCode = 1; }
else {
  os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
  const pacer = makePacer();
  try { await play(part, pacer); await pacer.finish(); } finally { const c = pacer.report(); console.log(part, 'CPU', JSON.stringify({ wallMs: c.wallMs, avg: c.avgOneCpu, peak: c.peak1sMsUpperBound, overruns: c.overruns })); }
}
