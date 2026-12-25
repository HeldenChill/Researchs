// Recipe 2, clear and birth (owner approved 2026-12-25). Design: .cursor/plans/design/2026-12-25-forest-bloom-recipe-clear-and-birth.md
//   node recipe-birth.mjs games    network and saver, seeds 101 to 300, with and without the recipe
//   node recipe-birth.mjs stress   the same bots, seeds 101 to 200, planting their strongest seed (bestSeeds), where every Rowan clears and bears, and without all that but bestSeeds
// Both play what is missing, then print. One worker, CPU budget as in balance.mjs.
//
// Fixed before the first game. The recipe passes when, for BOTH bots:
//   1. seen:    planted in at least 1 of 4 games. Below that the test says nothing
//   2. job:     in at least half of those games, a tree it brought back is planted again
//   3. chains:  chains of 3+ steps, 95% interval of the gap per game above -15% of the games without it
//   4. score:   the 95% interval above 0.8, geometric mean at most 3
//   5. runaway: at most 4 more games above 10 times the middle game than without it (the middle game without it, for both sides)
//   6. variety: the most planted sort of bred tree, in the middle game, at most 5 points above the games without it
//   7. safety:  at most 2 more games ended by the CPU limit
// The margins come from the noise in the 80 games per bot of recipe 1: half an interval is about 9% of chains and x 1.13 at 200 seeds, network, less for saver.
// So a recipe that changes nothing passes 3 and 4 about 9 times in 10. Passing means it does no harm and does its job, not that it belongs in the set.
// The stress part has two limits: score at most x 3, at most 2 more games ended.
// Predictions, from the design: planted in about 60% (network) and 35% (saver) of games. Job in 60% to 80% of them. Chains -3% to +8%, score x 0.95 to 1.15. Stress x 1 to 2.
// What it cannot show: no bot stands such a tree beside its best tree on purpose.
import os from 'node:os';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { makePacer } from '../dead-paths/pass-1/pacer.mjs';
import { PLANTERS, ended, median, readGame, steps, sum, topSort } from './breed-rule.mjs';
import { chainGap, compare, plantedSort } from './recipe.mjs';

const SORT = 'clear + birth', FILE = new URL('./evidence/recipe-birth.jsonl', import.meta.url), id = (r) => `${r.part}|${r.side}|${r.bot}|${r.seed}`;
const PARTS = {
  games: { last: 300, without: { recipes: [] }, with: { recipes: ['birth'] } },
  stress: { last: 200, without: { bestSeeds: true, recipes: [] }, with: { bestSeeds: true, recipes: ['birth'], rowanBears: true } },
};
const read = () => (existsSync(FILE) ? readFileSync(FILE, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);

async function play(part, pacer) {
  const done = new Set(read().map(id));
  for (const bot of PLANTERS) for (let seed = 101; seed <= PARTS[part].last; seed++) for (const side of ['without', 'with']) {
    const job = { part, side, bot, seed };
    if (done.has(id(job))) continue;
    const { vitality, stopped, births, placements, hybrids, planted, chains, fires, brought } = await readGame({ set: 'groups', bot, seed, ...PARTS[part][side] }, pacer);
    appendFileSync(FILE, `${JSON.stringify({ ...job, vitality, stopped, births, placements, hybrids, planted, chains, fires, brought })}\n`);
  }
}

const pct = (x) => `${Math.round(100 * x)}%`, share = (gap, o) => { const base = sum(o, steps(3)) / o.length; return [gap.mean, gap.low, gap.high].map((x) => x / base); };
export function birthVerdict(rows, bot) {
  const { without, withIt, o, w, score, low, high } = compare(rows, bot), middle = median(o.map((r) => r.vitality)), [gap, least, most] = share(chainGap(rows, bot), o);
  const seen = withIt.filter((r) => plantedSort(r, SORT)), job = seen.filter((r) => r.brought?.planted).length;
  const far = [o, w].map((g) => g.filter((r) => r.vitality > 10 * middle).length), top = [without, withIt].map((g) => median(g.map(topSort)));
  return [
    { name: 'seen', value: `planted in ${seen.length} of ${withIt.length} games`, ok: seen.length >= withIt.length / 4 },
    { name: 'job', value: `a tree it brought back planted again in ${job} of ${seen.length}`, ok: job >= seen.length / 2 },
    { name: 'chains', value: `${pct(gap)} (${pct(least)} to ${pct(most)})`, ok: least > -0.15 },
    { name: 'score', value: `× ${score.toFixed(2)} (${low.toFixed(2)} to ${high.toFixed(2)})`, ok: low > 0.8 && score <= 3 + 1e-9 },
    { name: 'runaway', value: `${far[1]} against ${far[0]} games`, ok: far[1] <= far[0] + 4 },
    { name: 'variety', value: `${pct(top[1])} against ${pct(top[0])}`, ok: top[1] <= top[0] + 0.05 },
    { name: 'safety', value: `${ended(withIt)} against ${ended(without)}`, ok: ended(withIt) <= ended(without) + 2 },
  ];
}

function report(part) {
  const all = read().filter((r) => r.part === part), out = [];
  for (const bot of PLANTERS) {
    const { o, w, logs, score } = compare(all, bot), row = (label, f) => out.push(`| ${label} | ${f(o)} | ${f(w)} |`), per = (f) => (g) => (sum(g, f) / g.length).toFixed(1), mid = (f) => (g) => Math.round(median(g.map(f)));
    out.push('', `**${bot}**, ${logs.length} seeds compared, the same game in ${logs.filter((x) => Math.abs(x) <= 1e-9).length}`, '', '| | without | with |', '|---|---|---|');
    row('middle score', mid((r) => r.vitality)); row('best game / middle game', (g) => (Math.max(...g.map((r) => r.vitality)) / median(g.map((r) => r.vitality))).toFixed(1));
    for (const n of [3, 4, 5]) row(`chains of ${n}+ per game`, per(steps(n)));
    row('acts per game', per((r) => r.fires)); row('births, middle game', mid((r) => r.births)); row('plantings per game', per((r) => r.placements)); row('seeds planted per game', per((r) => r.hybrids));
    const x = w.filter((r) => r.brought).map((r) => r.brought), n = (k) => sum(x, (r) => r[k]), seeds = n('seeds');
    out.push('', `In ${x.length} games such trees cleared ${n('acts')} times and brought back ${seeds} seeds, ${(seeds / x.length).toFixed(1)} a game. ${pct(n('bred') / seeds)} were bred trees. Planted again ${pct(n('planted') / seeds)}, left in the store ${pct(n('left') / seeds)}, the rest paid. ${n('heard')} trees heard a birth and acted.`, '');
    const verdict = birthVerdict(all, bot);
    out.push(...(part === 'stress' ? [`- chains ${verdict[2].value}`, `- score ${verdict[3].value}: ${score <= 3 ? 'pass' : 'FAIL'}`, `- games above 10 times the middle ${verdict[4].value}`, `- most planted sort ${verdict[5].value}`, `- ended ${verdict[6].value}: ${verdict[6].ok ? 'pass' : 'FAIL'}`]
      : verdict.map((v) => `- ${v.name}: ${v.ok ? 'pass' : 'FAIL'}, ${v.value}`)));
  }
  return out.join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const part = process.argv[2];
  if (!PARTS[part]) { console.error('parts: games, stress'); process.exitCode = 1; }
  else {
    os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
    const pacer = makePacer();
    try { await play(part, pacer); await pacer.finish(); } finally { console.log('CPU', JSON.stringify(pacer.report())); }
    console.log(report(part));
  }
}
