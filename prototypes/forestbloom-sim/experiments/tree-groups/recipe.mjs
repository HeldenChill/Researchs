// Recipe 1, clear and wake (owner approved 2026-12-25). Design: .cursor/plans/design/2026-12-25-forest-bloom-recipe-clear-and-wake.md
//   node recipe.mjs games    network and saver, seeds 1 to 40, with the recipe. Without it: side cost of breed-rule.mjs, saved games of the set as it is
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
import os from 'node:os';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { makePacer } from '../dead-paths/pass-1/pacer.mjs';
import { PLANTERS, ended, median, readGame, steps, sum, topSort } from './breed-rule.mjs';

const at = (name) => new URL(`./evidence/${name}.jsonl`, import.meta.url), id = (r) => `${r.part}|${r.bot}|${r.seed}`;
const read = (name) => (existsSync(at(name)) ? readFileSync(at(name), 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
const SORT = 'clear + wake', PARTS = { games: [PLANTERS, 40, { recipes: ['wake'] }], stress: [['farmer'], 20, { rowanWakes: true }] };

async function play(part, pacer) {
  const done = new Set(read('recipes').map(id)), [bots, seeds, more] = PARTS[part];
  for (const bot of bots) for (let seed = 1; seed <= seeds; seed++) {
    const job = { set: 'groups', bot, seed, part };
    if (!done.has(id(job))) appendFileSync(at('recipes'), `${JSON.stringify({ ...job, ...(await readGame({ ...job, ...more }, pacer)) })}\n`);
  }
}

const T95 = { 20: 2.093, 40: 2.023 }; // 95%, by number of games; a few less than 40 hardly change it
function compare(rows, bot) {
  const [without, withIt] = ['without', 'with'].map((side) => rows.filter((r) => r.bot === bot && r.side === side)), other = new Map(withIt.map((r) => [r.seed, r]));
  const pairs = without.filter((r) => !r.stopped && other.has(r.seed) && !other.get(r.seed).stopped).map((r) => [r, other.get(r.seed)]);
  const logs = pairs.map(([o, w]) => Math.log(w.vitality / o.vitality)), m = sum(logs, (x) => x) / logs.length;
  const half = (T95[logs.length] ?? 2.05) * Math.sqrt(sum(logs, (x) => (x - m) ** 2) / (logs.length - 1) / logs.length);
  return { without, withIt, o: pairs.map((p) => p[0]), w: pairs.map((p) => p[1]), logs, score: Math.exp(m), low: Math.exp(m - half), high: Math.exp(m + half) };
}
const plantedSort = (r, sort) => sum(Object.entries(r.planted), ([k, v]) => (k.startsWith(sort) ? v : 0));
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
  const [bots, seeds] = PARTS[part], out = [];
  const rows = [...read('merge-rule').filter((r) => r.side === 'cost' && r.seed <= seeds).map((r) => ({ ...r, side: 'without' })), ...read('recipes').filter((r) => r.part === part).map((r) => ({ ...r, side: 'with' }))];
  for (const bot of bots) {
    const { o, w, logs, score, low, high } = compare(rows, bot), row = (label, f) => out.push(`| ${label} | ${f(o)} | ${f(w)} |`), per = (f) => (g) => Math.round(sum(g, f) / g.length);
    out.push('', `**${bot}**, ${logs.length} seeds compared, score × ${score.toFixed(2)} (${low.toFixed(2)} to ${high.toFixed(2)}), higher in ${logs.filter((x) => x > 1e-9).length}, the same in ${logs.filter((x) => Math.abs(x) <= 1e-9).length}`, '', '| | without | with |', '|---|---|---|');
    row('middle score', (g) => Math.round(median(g.map((r) => r.vitality)))); row('best game / middle game', (g) => (Math.max(...g.map((r) => r.vitality)) / median(g.map((r) => r.vitality))).toFixed(1));
    for (const n of [3, 4, 5]) row(`chains of ${n}+`, (g) => sum(g, steps(n)));
    row('acts per game', per((r) => r.fires)); row('births per game', per((r) => r.births)); row('clear + wake trees planted', (g) => sum(g, (r) => plantedSort(r, SORT)));
    const x = w.filter((r) => r.raised).map((r) => r.raised), n = sum(x, (r) => r.acts);
    out.push('', `Clear and wake acted ${n} times in ${x.length} games. Per act: ${(sum(x, (r) => r.called) / n).toFixed(1)} trees called, ${(sum(x, (r) => r.acted) / n).toFixed(2)} acted. It carried ${(100 * sum(w, (r) => (r.raised?.carried ?? 0) / r.vitality) / w.length).toFixed(1)}% of a game's points on average.`);
    if (part === 'games') out.push('', ...recipeVerdict(rows, bot).map((v) => `- ${v.name}: ${v.ok ? 'pass' : 'FAIL'}, ${v.value}`));
  }
  return out.join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const part = process.argv[2];
  if (!PARTS[part]) { console.error(`parts: ${Object.keys(PARTS).join(', ')}`); process.exitCode = 1; }
  else {
    os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
    const pacer = makePacer();
    try { await play(part, pacer); await pacer.finish(); } finally { console.log('CPU', JSON.stringify(pacer.report())); }
    console.log(report(part));
  }
}
