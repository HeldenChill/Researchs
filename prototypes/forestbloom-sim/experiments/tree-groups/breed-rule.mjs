// A breeding rule against today's coins. Bots that plant bred seeds only: network and saver, 20 seeds each.
//   node breed-rule.mjs <age | merge>   plays what is missing of 80 games, then prints. One worker, CPU budget as in balance.mjs.
//
// age: with full lives and Cypress on birth in both (owner said yes, 2026-12-25). Played while Willow was in the set: to play it again, check out ea0723c.
// Fixed before its first run. The rule passes when, for BOTH bots:
//   1. score:  geometric mean against coins over 1       2. chains of 3+ steps: more than with coins
//   3. growth: base points per act of generation 3 and later at least as high as with coins
//   4. safety: at most one more game ended by the CPU limit than with coins
// Predictions: 1, 2 and 3 hold. 4 is the danger: an older Linden beside an Aspen now always gives "on planting: breed".
//
// merge: abilities merge and grow (design 2026-12-25-forest-bloom-merging-abilities, owner approved). It plays its own coin games, with Walnut in the set.
// Fixed before its first run. The rule passes when, for BOTH bots (1 to 3 over the seeds where both games ended normally):
//   1. chains:  chains of 3+ steps at least as many as with coins
//   2. score:   geometric mean against coins at least 1
//   3. growth:  base points per act of generation 3 and later above those of drawn trees in the same games
//   4. variety: the most planted sort of bred tree is at most a third of all bred trees planted, all games. Sizes and distance make no new sort.
//   5. safety:  at most one more game ended by the CPU limit than with coins, all games
// Predictions: 1 to 4 hold, since a child never loses its body's main ability and sizes only rise. Chains x 1.2 to 2, score x 1.2 to 3.
//   5 is the danger: waking and points together in Aspen's body.
//
// merge, second run: life grows to 12 at most (owner: "ceiling first", 2026-12-25). The first run, without a ceiling, is in evidence/merge-free.jsonl
// (engine of 800c745). The coin games are the same ones. The five rules above stay, and three are added, fixed before the first game of this run:
//   6. ceiling: score, geometric mean against coins, at most 3 (the Walnut limit)
//   7. runaway: the best game at most 10 times the middle game of the same side. Coins: 3.4 and 3.9
//   8. variety in one game: the share of the most planted sort of bred tree, in the middle game, at most a third. Coins: 22% and 17%
// The first run fails 6 for both bots, 7 and 8 for network. Its numbers: x 7.2 and x 4.9, 112 and 7.5 times, 38% and 26%.
// Predictions: network loses its runaway games of the second kind (waking or birth past its limit), score x 3 to 4.5, best game 10 to 40 times.
//   Saver hardly changes, x 4 to 5, because its mean life was only 11.4. So 6 fails for both, and 7 is open for network: points from age still multiply.
//   Rule 1 is a danger for network: fewer acts.
// What neither can show: these bots never choose who stands beside whom. A tree counts as planted when it is alive at a season's end.
import os from 'node:os';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { abilitiesOf, abilityOf } from '../../src/merge.js';
import { PARTS, playJob } from './balance.mjs';
import { newTally, readLog } from './connect.mjs';
import { makePacer } from '../dead-paths/pass-1/pacer.mjs';

const FILES = { age: 'breed-rule', merge: 'merge-rule' };
const fileOf = (rule) => new URL(`./evidence/${FILES[rule]}.jsonl`, import.meta.url), id = (r) => `${r.breedRule}|${r.bot}|${r.seed}`;
const read = (rule) => (existsSync(fileOf(rule)) ? readFileSync(fileOf(rule), 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
const jobs = (rule) => ['coins', rule].flatMap((breedRule) => PARTS['bots-new'].filter((j) => ['network', 'saver'].includes(j.bot)).map((j) => ({ ...j, breedRule })));
const slot = (name) => { const g = Number(name.match(/ g(\d+)$/)?.[1] ?? 0); return g === 0 ? 'first' : g < 3 ? 'gen 1 to 2' : 'gen 3+'; };

// What a tree does, without its sizes.
export function sortOf(rule) {
  const { when, reach, filter, pick } = rule, part = reach.parts?.[0] ?? reach;
  return [abilitiesOf(rule).map(abilityOf).join(' + '), when.on ?? (when.every ? 'timer' : 'always'), reach.roots ? 'roots' : part.range === 0 ? 'itself' : part.shape ?? 'around', filter?.tags.join('/') ?? 'any', pick ?? 'all'].join(', ');
}

async function play(rule, pacer) {
  const done = new Set(read(rule).map(id));
  for (const j of jobs(rule).filter((x) => !done.has(id(x)))) {
    const t = newTally(), acts = {}, born = { n: 0, kin: 0, life: 0, gen: 0 }, seen = new Set(), planted = {}, standing = new Set(); let stats;
    const r = await playJob(j, pacer, (s) => {
      stats = s.stats; readLog(t, s.chainLog);
      for (const e of s.chainLog) { const a = (acts[slot(e.name)] ??= { n: 0, base: 0, wakes: 0 }); a.n++; a.base += e.base; for (const w of e.wakers) acts[slot(w.name)].wakes++; }
      for (const { id: k, genome: g } of s.store) if (!seen.has(k)) { seen.add(k); born.n++; born.life += g.lifespan; born.gen = Math.max(born.gen, g.lineage.gen); }
      for (const { id: k, genome: g } of s.trees) if (g.lineage && !standing.has(k)) { standing.add(k); const sort = sortOf(g.rules[0]); planted[sort] = (planted[sort] ?? 0) + 1; }
    });
    appendFileSync(fileOf(rule), `${JSON.stringify({ ...j, vitality: r.vitality, stopped: r.stopped, seasons: r.seasons, births: r.births, placements: stats.placements, hybrids: stats.hybridsPlanted, trees: r.trees, acts, born, planted, ...t })}\n`);
  }
}

const sum = (a, f) => a.reduce((x, r) => x + f(r), 0), mean = (a) => sum(a, (x) => x) / a.length, steps = (n) => (r) => sum(Object.entries(r.chains), ([k, v]) => (Number(k) >= n ? v : 0));
const T95 = [0, 0, 12.71, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179, 2.160, 2.145, 2.131, 2.120, 2.110, 2.101, 2.093];
const perAct = (g, k, f) => sum(g, (r) => r.acts[k]?.[f] ?? 0) / sum(g, (r) => r.acts[k]?.n ?? 0);
const median = (xs) => { const v = [...xs].sort((x, y) => x - y); return (v[(v.length - 1) >> 1] + v[v.length >> 1]) / 2; };
const ended = (g) => g.filter((r) => r.stopped).length;

// c and a: the games of coins and of the rule on the seeds where both ended normally. logs: score against coins, one per seed.
function compare(rows, bot, rule) {
  const [coins, other] = ['coins', rule].map((k) => rows.filter((r) => r.bot === bot && r.breedRule === k));
  const ok = new Set(coins.filter((r) => !r.stopped && !other.find((x) => x.seed === r.seed)?.stopped).map((r) => r.seed));
  const [c, a] = [coins, other].map((g) => g.filter((r) => ok.has(r.seed)));
  return { coins, other, ok, c, a, logs: a.map((r) => Math.log(r.vitality / c.find((x) => x.seed === r.seed).vitality)) };
}
function sorts(games) {
  const n = {};
  for (const r of games) for (const [k, v] of Object.entries(r.planted)) n[k] = (n[k] ?? 0) + v;
  const total = sum(Object.values(n), (x) => x);
  return Object.entries(n).map(([k, v]) => [k, v / total]).sort((x, y) => y[1] - x[1]);
}
const topSort = (r) => sorts([r])[0]?.[1] ?? 0, highest = (g) => Math.max(...g.map((r) => r.vitality)) / median(g.map((r) => r.vitality));
export function verdict(rows, bot) {
  const { coins, other, c, a, logs } = compare(rows, bot, 'merge');
  const best = highest(a), one = median(other.map(topSort));
  const long = [c, a].map((g) => sum(g, steps(3))), score = Math.exp(mean(logs)), old = perAct(a, 'gen 3+', 'base'), drawn = perAct(a, 'first', 'base'), [top] = sorts(other);
  return [
    { name: 'chains', value: `${long[1]} against ${long[0]}`, ok: long[1] >= long[0] },
    { name: 'score', value: `× ${score.toFixed(2)}`, ok: score >= 1 },
    { name: 'growth', value: `${old.toFixed(1)} against ${drawn.toFixed(1)}`, ok: old > drawn },
    { name: 'variety', value: `${Math.round(100 * top?.[1])}%: ${top?.[0]}`, ok: top?.[1] <= 1 / 3 },
    { name: 'safety', value: `${ended(other)} against ${ended(coins)}`, ok: ended(other) <= ended(coins) + 1 },
    { name: 'ceiling', value: `× ${score.toFixed(2)}`, ok: score <= 3 + 1e-9 },
    { name: 'runaway', value: `best game ${best.toFixed(1)} times the middle one`, ok: best <= 10 },
    { name: 'variety in one game', value: `${Math.round(100 * one)}% in the middle game`, ok: one <= 1 / 3 },
  ];
}

function report(rule) {
  const rows = read(rule), out = [];
  for (const bot of ['network', 'saver']) {
    const { coins, other, ok, c, a, logs } = compare(rows, bot, rule), m = mean(logs);
    const half = T95[logs.length] * Math.sqrt(sum(logs, (x) => (x - m) ** 2) / (logs.length - 1) / logs.length);
    out.push('', `**${bot}**, ${ok.size} seeds compared, ended by the limit: coins ${coins.filter((r) => r.stopped).map((r) => r.seed)} ${rule} ${other.filter((r) => r.stopped).map((r) => `${r.seed} (year ${Math.ceil(r.seasons / 4)})`)}`);
    out.push(`score ${rule} / coins × ${Math.exp(m).toFixed(2)} (${Math.exp(m - half).toFixed(2)} to ${Math.exp(m + half).toFixed(2)}), higher in ${logs.filter((x) => x > 0).length}`, '', `| | coins | ${rule} |`, '|---|---|---|');
    const row = (label, f) => out.push(`| ${label} | ${f(c)} | ${f(a)} |`);
    row('median score', (g) => Math.round(median(g.map((r) => r.vitality)))); row('best game / middle game', (g) => highest(g).toFixed(1)); row('chains of 3+', (g) => sum(g, steps(3))); row('chains of 4+', (g) => sum(g, steps(4))); row('chains of 5+', (g) => sum(g, steps(5)));
    row('births per game', (g) => Math.round(mean(g.map((r) => r.births)))); row('plantings per game', (g) => Math.round(mean(g.map((r) => r.placements)))); row('bred trees planted per game', (g) => Math.round(mean(g.map((r) => r.hybrids))));
    row('mean life at birth', (g) => (sum(g, (r) => r.born.life) / sum(g, (r) => r.born.n)).toFixed(1)); row('deepest generation (mean)', (g) => mean(g.map((r) => r.born.gen)).toFixed(1));
    for (const k of ['first', 'gen 1 to 2', 'gen 3+']) row(`${k}: acts, base points per act, woken per act`, (g) => `${sum(g, (r) => r.acts[k]?.n ?? 0)}, ${perAct(g, k, 'base').toFixed(1)}, ${perAct(g, k, 'wakes').toFixed(2)}`);
    row('own points of bred trees (mean share)', (g) => `${Math.round(100 * mean(g.map((r) => (r.kinds.hybrid?.points ?? 0) / r.vitality)))}%`);
    if (rule !== 'merge') continue;
    row('chains of 3+ per 1,000 acts', (g) => (1000 * sum(g, steps(3)) / sum(g, (r) => sum(Object.values(r.acts), (x) => x.n))).toFixed(1));
    row('most planted sort in one game, middle; games above a third', (g) => `${Math.round(100 * median(g.map(topSort)))}%, ${g.filter((r) => topSort(r) > 1 / 3).length}`);
    row('sorts of bred trees planted', (g) => sorts(g).length);
    row('most planted sorts', (g) => sorts(g).slice(0, 3).map(([k, s]) => `${k}: ${Math.round(100 * s)}%`).join('<br>'));
    out.push('', ...verdict(rows, bot).map((v) => `- ${v.name}: ${v.ok ? 'pass' : 'FAIL'}, ${v.value}`));
  }
  return out.join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const rule = process.argv[2];
  if (!FILES[rule]) { console.error(`rules: ${Object.keys(FILES).join(', ')}`); process.exitCode = 1; }
  else {
    os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
    const pacer = makePacer();
    try { await play(rule, pacer); await pacer.finish(); } finally { console.log('CPU', JSON.stringify(pacer.report())); }
    console.log(report(rule));
  }
}
