// Recipe 1, clear and wake (owner approved 2026-12-25). Design: .cursor/plans/design/2026-12-25-forest-bloom-recipe-clear-and-wake.md
//   node recipe.mjs games    network and saver, seeds 1 to 40, with the recipe. Without it: side cost of breed-rule.mjs, saved games of the set as it is
//   node recipe.mjs fresh    the same bots on seeds 41 to 80, with and without, then all 80 seeds together
//   node recipe.mjs stress   farmer, 20 seeds, where every Rowan clears and wakes. Bred ones are rare, so this shows what many would do
// Both play what is missing, then print. One worker, CPU budget as in balance.mjs.
//
// Fixed before the first game. The recipe passes when, for BOTH bots:
//   1. seen:    planted in at least 10 of 40 games. Below that the test says nothing
//   2. chains:  chains of 3+ steps at least as many as without it
//   3. score:   the 95% interval reaches 1 or more, geometric mean at most 3
//   4. runaway: not more games above 10 times the middle game than without it (the middle game without it, for both sides)
//   5. variety: the most planted sort, in the middle game, at most 5 points above the set as it is
//   6. safety:  at most one more game ended by the CPU limit
// The stress part has one limit: score at most x 3 and no game ended.
// Predictions, from the design: seen in about half of the games, chains x 1.0 to 1.2, score within luck. Stress: clearly more chains of 3+ and 4+, score x 0.8 to 2.
// Found while building, before any game: Aspen wakes its whole grove at step 2 and a tree acts once per chain, so in a planted chain the recipe tree can only
//   wake trees outside that grove. That speaks for the low end. Most of its work should come at year end.
//
// Added after the games of seeds 1 to 40 and before any game of seeds 41 to 80. First result: network FAILS rule 2, 324 chains of 3+ against 339. Saver passes all.
// That verdict stays. But the gap is -0.38 a game, 95% interval -2.1 to 1.3, and seed 35 alone is -22. Rule 2 has no margin, so a recipe that changes nothing fails
// it about every second time. The rules are not made softer. Fresh seeds decide what to believe:
//   the same six rules on seeds 41 to 80 alone, and the chain gap per game over all 80 seeds.
//   It costs chains only if that interval lies below 0. It gives chains only if the interval lies above 0. Else: no effect that this test can see.
// Prediction: no visible effect for network, a small gain for saver.
import os from 'node:os';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { makePacer } from '../dead-paths/pass-1/pacer.mjs';
import { PLANTERS, ended, median, readGame, steps, sum, topSort } from './breed-rule.mjs';

const at = (name) => new URL(`./evidence/${name}.jsonl`, import.meta.url), id = (r) => `${r.part}|${r.bot}|${r.seed}`;
const read = (name) => (existsSync(at(name)) ? readFileSync(at(name), 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
const SORT = 'clear + wake', PARTS = {
  games: [PLANTERS, 1, 40, { recipes: ['wake'] }], stress: [['farmer'], 1, 20, { rowanWakes: true, recipes: [] }],
  fresh: [PLANTERS, 41, 80, { recipes: ['wake'] }], 'fresh without': [PLANTERS, 41, 80, { recipes: [] }],
};

async function play(part, pacer) {
  const done = new Set(read('recipes').map(id)), [bots, first, last, more] = PARTS[part];
  for (const bot of bots) for (let seed = first; seed <= last; seed++) {
    const job = { set: 'groups', bot, seed, part };
    if (!done.has(id(job))) appendFileSync(at('recipes'), `${JSON.stringify({ ...job, ...(await readGame({ ...job, ...more }, pacer)) })}\n`);
  }
}

const T95 = { 20: 2.093, 40: 2.023, 100: 1.984, 200: 1.972 }, t95 = (n, other) => T95[n] ?? (n > 90 ? 1.98 : other); // 95%, by number of games; a few less hardly change it
export function compare(rows, bot) {
  const [without, withIt] = ['without', 'with'].map((side) => rows.filter((r) => r.bot === bot && r.side === side)), other = new Map(withIt.map((r) => [r.seed, r]));
  const pairs = without.filter((r) => !r.stopped && other.has(r.seed) && !other.get(r.seed).stopped).map((r) => [r, other.get(r.seed)]);
  const logs = pairs.map(([o, w]) => (w.vitality === o.vitality ? 0 : Math.log(w.vitality / o.vitality))), m = sum(logs, (x) => x) / logs.length;
  const half = t95(logs.length, 2.05) * Math.sqrt(sum(logs, (x) => (x - m) ** 2) / (logs.length - 1) / logs.length);
  return { without, withIt, o: pairs.map((p) => p[0]), w: pairs.map((p) => p[1]), logs, score: Math.exp(m), low: Math.exp(m - half), high: Math.exp(m + half) };
}
export function chainGap(rows, bot) {
  const { o, w } = compare(rows, bot), d = o.map((r, i) => steps(3)(w[i]) - steps(3)(r)), mean = sum(d, (x) => x) / d.length;
  const half = t95(d.length, 2) * Math.sqrt(sum(d, (x) => (x - mean) ** 2) / (d.length - 1) / d.length);
  return { mean, low: mean - half, high: mean + half };
}
export const plantedSort = (r, sort) => sum(Object.entries(r.planted), ([k, v]) => (k.startsWith(sort) ? v : 0));
export function recipeVerdict(rows, bot, sort = SORT) {
  const { without, withIt, o, w, score, low, high } = compare(rows, bot), middle = median(o.map((r) => r.vitality));
  const seen = withIt.filter((r) => plantedSort(r, sort)).length, long = [o, w].map((g) => sum(g, steps(3)));
  const far = [o, w].map((g) => g.filter((r) => r.vitality > 10 * middle).length), top = [without, withIt].map((g) => median(g.map(topSort)));
  const pct = (x) => `${Math.round(100 * x)}%`;
  return [
    { name: 'seen', value: `planted in ${seen} of ${withIt.length} games`, ok: seen >= 10 },
    { name: 'chains', value: `${long[1]} against ${long[0]}`, ok: long[1] >= long[0] },
    { name: 'score', value: `× ${score.toFixed(2)} (${low.toFixed(2)} to ${high.toFixed(2)})`, ok: high >= 1 - 1e-9 && score <= 3 + 1e-9 },
    { name: 'runaway', value: `${far[1]} against ${far[0]} games`, ok: far[1] <= far[0] },
    { name: 'variety', value: `${pct(top[1])} against ${pct(top[0])}`, ok: top[1] <= top[0] + 0.05 },
    { name: 'safety', value: `${ended(withIt)} against ${ended(without)}`, ok: ended(withIt) <= ended(without) + 1 },
  ];
}

function report(part) {
  const [bots, , last] = PARTS[part], out = [], side = (rows, name) => rows.map((r) => ({ ...r, side: name })), saved = read('recipes'), of = (p) => saved.filter((r) => r.part === p);
  const before = side(read('merge-rule').filter((r) => r.side === 'cost' && r.seed <= Math.min(last, 40)), 'without'), rows = [...(part === 'fresh' ? side(of('fresh without'), 'without') : before), ...side(of(part), 'with')];
  for (const bot of bots) {
    const { o, w, logs, score, low, high } = compare(rows, bot), row = (label, f) => out.push(`| ${label} | ${f(o)} | ${f(w)} |`), per = (f) => (g) => Math.round(sum(g, f) / g.length);
    out.push('', `**${bot}**, ${logs.length} seeds compared, score × ${score.toFixed(2)} (${low.toFixed(2)} to ${high.toFixed(2)}), higher in ${logs.filter((x) => x > 1e-9).length}, the same in ${logs.filter((x) => Math.abs(x) <= 1e-9).length}`, '', '| | without | with |', '|---|---|---|');
    row('middle score', (g) => Math.round(median(g.map((r) => r.vitality)))); row('best game / middle game', (g) => (Math.max(...g.map((r) => r.vitality)) / median(g.map((r) => r.vitality))).toFixed(1));
    for (const n of [3, 4, 5]) row(`chains of ${n}+`, (g) => sum(g, steps(n)));
    row('acts per game', per((r) => r.fires)); row('births per game', per((r) => r.births)); row('clear + wake trees planted', (g) => sum(g, (r) => plantedSort(r, SORT)));
    const x = w.filter((r) => r.raised).map((r) => r.raised), n = sum(x, (r) => r.acts);
    out.push('', `Clear and wake acted ${n} times in ${x.length} games. Per act: ${(sum(x, (r) => r.called) / n).toFixed(1)} trees called, ${(sum(x, (r) => r.acted) / n).toFixed(2)} acted. It carried ${(100 * sum(w, (r) => (r.raised?.carried ?? 0) / r.vitality) / w.length).toFixed(1)}% of a game's points on average.`);
    const gap = (r) => { const g = chainGap(r, bot); return `${g.mean.toFixed(2)} (${g.low.toFixed(2)} to ${g.high.toFixed(2)})`; };
    out.push('', `Chains of 3+ per game, with less without: ${gap(rows)}`);
    if (part === 'fresh') { const all = [...rows, ...before, ...side(of('games'), 'with')], c = compare(all, bot); out.push(`All ${c.logs.length} seeds: chains ${gap(all)}, score × ${c.score.toFixed(2)} (${c.low.toFixed(2)} to ${c.high.toFixed(2)})`); }
    if (part !== 'stress') out.push('', ...recipeVerdict(rows, bot).map((v) => `- ${v.name}: ${v.ok ? 'pass' : 'FAIL'}, ${v.value}`));
  }
  return out.join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const part = process.argv[2];
  if (!PARTS[part]) { console.error('parts: games, stress, fresh'); process.exitCode = 1; }
  else {
    os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
    const pacer = makePacer();
    try { await play(part, pacer); if (part === 'fresh') await play('fresh without', pacer); await pacer.finish(); } finally { console.log('CPU', JSON.stringify(pacer.report())); }
    console.log(report(part));
  }
}
