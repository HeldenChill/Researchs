// A breeding rule against today's coins. Bots that plant bred seeds only: network and saver, 20 seeds each.
//   node breed-rule.mjs age, or merge <free | life | rare | open | picky | cost | cost-picky> [fresh | farmer | scorer]   plays what is missing, then prints. fresh: seeds 21 to 40. farmer, scorer: these bots, which
//   never plant a bred seed (farmer pays with them), 20 and 8 seeds, no verdict. One worker, CPU budget as in balance.mjs.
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
// merge, second run: life grows to 12 at most (owner: "ceiling first", 2026-12-25). The first run, without a ceiling, is side free (engine of 800c745), the second side life (2a9038f).
// The coin games are the same ones. The five rules above stay, and three are added, fixed before the first game of this run:
//   6. ceiling: score, geometric mean against coins, at most 3 (the Walnut limit)
//   7. runaway: the best game at most 10 times the middle game of the same side. Coins: 3.4 and 3.9
//   8. variety in one game: the share of the most planted sort of bred tree, in the middle game, at most a third. Coins: 22% and 17%
// The first run fails 6 for both bots, 7 and 8 for network. Its numbers: x 7.2 and x 4.9, 124 and 7.5 times, 38% and 26%.
// Predictions: network loses its runaway games of the second kind (waking or birth past its limit), score x 3 to 4.5, best game 10 to 40 times.
//   Saver hardly changes, x 4 to 5, because its mean life was only 11.4. So 6 fails for both, and 7 is open for network: points from age still multiply.
//   Rule 1 is a danger for network: fewer acts.
// Result: rule 6 failed for both bots, x 6.0 and x 4.9, rule 7 too, 167 and 10.3 times. Life was not the only thing that grows on.
//
// merge, third run. The owner: "it will not always increase stats through breeding, it can decrease too", rarely up. So growing one step is gone. Each number of a
// child (life, reach, every ability number) rolls once: 1 in 10 up, 1 in 10 down, 2 in 10 up if both parents have the ability, else it stays (src/merge.js).
// Why limits too: in the runaway games numbers grew to age x 27 and points 70 (seeds 16 and 12), or everything reached 3 cells and woke the forest (19 and 17).
//   rare:  the rolls, with limits: life 12, reach 2, points 50, age x 14, soil 3, boost 1.5, years taken 4
//   open:  the rolls, only life has a limit. Shows whether the limits are needed when growth is rare
//   picky: rare, and the bot plants the strongest seed and pays with the weakest, as a person would. Against coins played the same way (coins-picky)
// The same eight rules, fixed before the first game. Rule 3 (growth) is kept as it was, but rare growth may fail it with right, so read it with the owner's words.
// Predictions: rare x 1.3 to 3 for both bots and all eight pass. open the same or a little more, best game under 20 times. picky is the hard one:
//   x 2 to 4, best game under 10 times, the most planted sort above a third in one game.
// Result: limits are needed (open x 4.1, best game 31 times the middle one, network). rare: saver passes all eight, network fails 7 (17.7 times) and 8 (35%).
//   Seeds 21 to 40: x 1.5 and x 2.3, network fails 8 (35%), saver 7 (11.6 times). picky: network x 4.5 and 78 times, but its coin games run away too, 22 times.
//   What carries the runaway games is a loop: Cypress with Linden's ability, "when a birth happens beside it: points and breed", hears the births of its own kind.
//
// merge, fourth run. The owner: each birth costs both parents 10% of their whole life, forced births too, and a tree that would die of it cannot breed.
//   cost: rare with this price     cost-picky: the same with the strongest seed planted. Both against the coin games as before, which do not pay it.
// The same eight rules, fixed before the first game. Predictions: births per game fall by 10 to 30%, score x 0.7 to 0.95 of rare. The loop gets weaker but stays,
//   because Linden already took a year for a forced birth, about the same price. So 7 is open for network, 8 fails for network by little, saver passes all.
// Result: births 142 to 57 and 137 to 125 a game, score x 1.5 for both bots, seeds 21 to 40 x 1.8. Each bot fails at most one rule per 20 seeds, never the same one
//   twice. One game of 80 is above 10 times the middle one (network, seed 35), and rich soil makes it, not breeding. See REPORT.md.
// Since then in the group set (owner: "yes"): side cost is the set of that day, without recipe 2, side coins the set before. Played after that answer, without a rule to pass:
//   farmer and scorer, to see whether fewer births hurt a player who only pays with seeds. Prediction: farmer x 0.7 to 1, scorer about 1.
// What neither can show: these bots never choose who stands beside whom. A tree counts as planted when it is alive at a season's end.
import os from 'node:os';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { abilitiesOf, abilityOf } from '../../src/merge.js';
import { PARTS, playJob } from './balance.mjs';
import { newTally, readLog } from './connect.mjs';
import { makePacer } from '../dead-paths/pass-1/pacer.mjs';

const FILES = { age: 'breed-rule', merge: 'merge-rule' };
const fileOf = (rule) => new URL(`./evidence/${FILES[rule]}.jsonl`, import.meta.url), sideOf = (r) => r.side ?? r.breedRule, id = (r) => `${sideOf(r)}|${r.bot}|${r.seed}`;
const read = (rule) => (existsSync(fileOf(rule)) ? readFileSync(fileOf(rule), 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
const OPEN = { range: 3, points: Infinity, times: Infinity, soil: Infinity, boost: Infinity, years: Infinity };
const NONE = { recipes: [] }; // played before recipe 2 was in the set
const SIDES = { rare: { breedCost: 0, ...NONE }, open: { mergeMax: OPEN, breedCost: 0, ...NONE }, picky: { bestSeeds: true, breedCost: 0, ...NONE }, cost: NONE, 'cost-picky': { bestSeeds: true, ...NONE } }, OLD = ['free', 'life'], coinsOf = (side) => (side.includes('picky') ? 'coins-picky' : 'coins');
export const PLANTERS = ['network', 'saver'];
const jobs = (side, first, bots) => (OLD.includes(side) ? [] : [coinsOf(side), side]).flatMap((k) => [...PARTS['bots-new'], ...PARTS['scorer-new']].filter((j) => bots.includes(j.bot)).map((j) => ({ ...j, seed: j.seed + first, side: k, breedRule: SIDES[k] ? 'merge' : k.replace('-picky', '') })));
const slot = (name) => { const g = Number(name.match(/ g(\d+)$/)?.[1] ?? 0); return g === 0 ? 'first' : g < 3 ? 'gen 1 to 2' : 'gen 3+'; };

// What a tree does, without its sizes.
export function sortOf(rule) {
  const { when, reach, filter, pick } = rule, part = reach.parts?.[0] ?? reach;
  return [abilitiesOf(rule).map(abilityOf).join(' + '), when.on ?? (when.every ? 'timer' : 'always'), reach.roots ? 'roots' : part.range === 0 ? 'itself' : part.shape ?? 'around', filter?.tags.join('/') ?? 'any', pick ?? 'all'].join(', ');
}

// Sums and counts of each number, by generation: how sizes really move.
function readSizes(sizes, g) {
  const at = (sizes[g.lineage.gen < 3 ? 'gen 1 to 2' : g.lineage.gen < 6 ? 'gen 3 to 5' : 'gen 6+'] ??= {}), rule = g.rules[0], add = (k, v) => { const x = (at[k] ??= [0, 0]); x[0] += v; x[1]++; };
  add('life', g.lifespan); add('abilities', abilitiesOf(rule).length);
  const range = (rule.reach.parts?.[0] ?? rule.reach).range; if (range > 0) add('reach', range);
  for (const d of abilitiesOf(rule)) if (abilityOf(d) === 'points') add(d.amount.times ? 'age x' : 'points', d.amount.times ?? d.amount);
}

// One game, and what the tests on breeding read from it.
export async function readGame(job, pacer) {
  const t = newTally(), acts = {}, born = { n: 0, kin: 0, life: 0, gen: 0, sizes: {} }, seen = new Set(), planted = {}, standing = new Set(); let stats;
  const raised = { acts: 0, called: 0, acted: 0, carried: 0 }; // L20: trees that cleared and woke, whom they called, who acted on it, Vitality that passed through
  const brought = { acts: 0, seeds: 0, bred: 0, heard: 0, planted: 0, left: 0 }, back = new Set(); // L21: clearings by such trees, seeds they brought back, those of bred trees, who heard the birth, planted again, left in the store
  const r = await playJob(job, pacer, (s) => {
    stats = s.stats; readLog(t, s.chainLog);
    const mult = new Map();
    for (const e of s.chainLog) {
      const a = (acts[slot(e.name)] ??= { n: 0, base: 0, wakes: 0 }); a.n++; a.base += e.base; for (const w of e.wakers) acts[slot(w.name)].wakes++;
      mult.set(e, e.own * (e.wakers.length ? e.wakers.reduce((x, w) => x + mult.get(w), 0) : 1));
      if (e.raised !== undefined) { raised.acts++; raised.called += e.raised; raised.carried += (e.absorbed ?? 0) * mult.get(e); }
      if (e.event === 'activate' && e.wakers.some((w) => w.raised)) raised.acted++;
      if (e.brought !== undefined) { brought.acts++; if (e.brought) { brought.seeds++; back.add(e.brought); if (e.brought.lineage) brought.bred++; } }
      if (e.event === 'birth' && e.wakers.some((w) => w.brought)) brought.heard++;
    }
    for (const { id: k, genome: g } of s.store) if (!seen.has(k)) { seen.add(k); born.n++; born.life += g.lifespan; born.gen = Math.max(born.gen, g.lineage?.gen ?? 0); if (g.lineage) readSizes(born.sizes, g); }
    brought.left = s.store.filter((it) => back.has(it.genome)).length;
    for (const { id: k, genome: g } of s.trees) if (!standing.has(k)) { standing.add(k); if (back.has(g)) brought.planted++; if (!g.lineage) continue; const sort = sortOf(g.rules[0]); planted[sort] = (planted[sort] ?? 0) + 1; }
  });
  return { vitality: r.vitality, stopped: r.stopped, seasons: r.seasons, births: r.births, placements: stats.placements, hybrids: stats.hybridsPlanted, trees: r.trees, acts, born, planted, ...(raised.acts && { raised }), ...(brought.acts && { brought }), ...t };
}

async function play(rule, side, first, bots, pacer) {
  const done = new Set(read(rule).map(id));
  for (const j of jobs(side, first, bots).filter((x) => !done.has(id(x)))) {
    const row = await readGame({ ...j, ...SIDES[j.side], ...(j.side === 'coins-picky' && { bestSeeds: true }) }, pacer);
    appendFileSync(fileOf(rule), `${JSON.stringify({ ...j, ...row })}\n`);
  }
}

export const sum = (a, f) => a.reduce((x, r) => x + f(r), 0), mean = (a) => sum(a, (x) => x) / a.length;
export const steps = (n) => (r) => sum(Object.entries(r.chains), ([k, v]) => (Number(k) >= n ? v : 0));
const T95 = [0, 0, 12.71, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179, 2.160, 2.145, 2.131, 2.120, 2.110, 2.101, 2.093];
const perAct = (g, k, f) => sum(g, (r) => r.acts[k]?.[f] ?? 0) / sum(g, (r) => r.acts[k]?.n ?? 0);
export const median = (xs) => { const v = [...xs].sort((x, y) => x - y); return (v[(v.length - 1) >> 1] + v[v.length >> 1]) / 2; };
export const ended = (g) => g.filter((r) => r.stopped).length;

// c and a: the games of coins and of the rule on the seeds where both ended normally. logs: score against coins, one per seed.
function compare(rows, bot, side) {
  const [coins, other] = [coinsOf(side), side].map((k) => rows.filter((r) => r.bot === bot && sideOf(r) === k));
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
export const topSort = (r) => sorts([r])[0]?.[1] ?? 0, highest = (g) => Math.max(...g.map((r) => r.vitality)) / median(g.map((r) => r.vitality));
export function verdict(rows, bot, side = 'merge') {
  const { coins, other, c, a, logs } = compare(rows, bot, side);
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

function report(rule, side, first, bots) {
  const rows = read(rule).filter((r) => (r.seed > 20) === (first > 0)), out = [];
  for (const bot of bots) {
    const { coins, other, ok, c, a, logs } = compare(rows, bot, side), m = mean(logs);
    const half = T95[logs.length] * Math.sqrt(sum(logs, (x) => (x - m) ** 2) / (logs.length - 1) / logs.length);
    out.push('', `**${bot}**, ${ok.size} seeds compared, ended by the limit: coins ${coins.filter((r) => r.stopped).map((r) => r.seed)} ${side} ${other.filter((r) => r.stopped).map((r) => `${r.seed} (year ${Math.ceil(r.seasons / 4)})`)}`);
    out.push(`score ${side} / coins × ${Math.exp(m).toFixed(2)} (${Math.exp(m - half).toFixed(2)} to ${Math.exp(m + half).toFixed(2)}), higher in ${logs.filter((x) => x > 0).length}`, '', `| | coins | ${side} |`, '|---|---|---|');
    const row = (label, f) => out.push(`| ${label} | ${f(c)} | ${f(a)} |`);
    row('median score', (g) => Math.round(median(g.map((r) => r.vitality)))); row('best game / middle game', (g) => highest(g).toFixed(1)); row('chains of 3+', (g) => sum(g, steps(3))); row('chains of 4+', (g) => sum(g, steps(4))); row('chains of 5+', (g) => sum(g, steps(5)));
    row('births per game', (g) => Math.round(mean(g.map((r) => r.births)))); row('plantings per game', (g) => Math.round(mean(g.map((r) => r.placements)))); row('bred trees planted per game', (g) => Math.round(mean(g.map((r) => r.hybrids))));
    row('mean life at birth', (g) => (sum(g, (r) => r.born.life) / sum(g, (r) => r.born.n)).toFixed(1)); row('deepest generation (mean)', (g) => mean(g.map((r) => r.born.gen)).toFixed(1));
    for (const k of ['first', 'gen 1 to 2', 'gen 3+']) if (a.some((r) => r.acts[k])) row(`${k}: acts, base points per act, woken per act`, (g) => `${sum(g, (r) => r.acts[k]?.n ?? 0)}, ${perAct(g, k, 'base').toFixed(1)}, ${perAct(g, k, 'wakes').toFixed(2)}`);
    row('own points of bred trees (mean share)', (g) => `${Math.round(100 * mean(g.map((r) => (r.kinds.hybrid?.points ?? 0) / r.vitality)))}%`);
    for (const k of ['gen 1 to 2', 'gen 3 to 5', 'gen 6+']) if (a.some((r) => r.born.sizes)) row(`${k} at birth: life, reach, points, age x, abilities`, (g) => (g.some((r) => !r.born.sizes) ? 'not saved' : ['life', 'reach', 'points', 'age x', 'abilities'].map((s) => { const v = g.map((r) => r.born.sizes[k]?.[s] ?? [0, 0]); const n = sum(v, (x) => x[1]); return n ? (sum(v, (x) => x[0]) / n).toFixed(1) : 'none'; }).join(', ')));
    if (rule !== 'merge' || !PLANTERS.includes(bot)) continue;
    row('chains of 3+ per 1,000 acts', (g) => (1000 * sum(g, steps(3)) / sum(g, (r) => sum(Object.values(r.acts), (x) => x.n))).toFixed(1));
    row('most planted sort in one game, middle; games above a third', (g) => `${Math.round(100 * median(g.map(topSort)))}%, ${g.filter((r) => topSort(r) > 1 / 3).length}`);
    row('sorts of bred trees planted', (g) => sorts(g).length);
    row('most planted sorts', (g) => sorts(g).slice(0, 3).map(([k, s]) => `${k}: ${Math.round(100 * s)}%`).join('<br>'));
    out.push('', ...verdict(rows, bot, side).map((v) => `- ${v.name}: ${v.ok ? 'pass' : 'FAIL'}, ${v.value}`));
  }
  return out.join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [rule, part, seeds] = process.argv.slice(2), side = rule === 'merge' ? part : rule, first = seeds === 'fresh' ? 20 : 0, bots = ['farmer', 'scorer'].includes(seeds) ? [seeds] : PLANTERS;
  if (!FILES[rule] || (rule === 'merge' && !SIDES[side] && !OLD.includes(side))) { console.error(`age, or merge ${[...OLD, ...Object.keys(SIDES)].join(' | ')} [fresh]`); process.exitCode = 1; }
  else {
    os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
    const pacer = makePacer();
    try { await play(rule, side, first, bots, pacer); await pacer.finish(); } finally { console.log('CPU', JSON.stringify(pacer.report())); }
    console.log(report(rule, side, first, bots));
  }
}
