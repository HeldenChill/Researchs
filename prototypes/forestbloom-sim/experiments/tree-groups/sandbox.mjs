// Tree sandbox (owner approved 2026-12-25). Design: .cursor/plans/design/2026-12-25-forest-bloom-tree-sandbox.md
// Candidate trees take a place in the draw of the group set. The set itself does not change.
//   node sandbox.mjs 1 | 2 | 3   plays what is missing of one stage, node sandbox.mjs report   prints Markdown
// One worker, CPU budget as in balance.mjs. Finished games are kept by set, bot and seed: move evidence/sandbox.jsonl away after a change of numbers.
//
// Fixed before the first game. A set is inside the limits when, for farmer and for network, each alone:
//   score: geometric mean against today's set x 0.8 to x 3    cut: no game ended by the CPU limit
//   share: no drawn tree makes over half of the points of the middle game    acts: each new tree acts in at least half of the games
// Sets are ranked by the share of plantings that are answered, then by chains of 3+ steps per game.
// A set wins when, on new seeds, both bots are inside the limits and the 95% interval of its gain in answered plantings lies above zero.
// Predictions: today answers about 3 in 10. Trees that act on a planting (Maple, breeder, waker) raise that share most, up to 4 or 5 in 10 for one swap.
//   Trees on a death or a timer (Fern, Mushroom, Coffin, Mangrove, Century) do not raise it. The breeder or the waker may miss the score or the cut limit.
// What it cannot show: whether a player sees, understands or enjoys the answer. Bots do not choose a place to get one.
import os from 'node:os';
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GROUPS } from '../../src/groups.js';
import { GROUP_PRESETS } from '../../src/presets.js';
import { makePacer } from '../dead-paths/pass-1/pacer.mjs';
import { newGame, playJob } from './balance.mjs';
import { ended, mean, median, sortOf, steps, sum, topSort } from './breed-rule.mjs';
import { newTally, readLog } from './connect.mjs';
import { NEW_TREES } from './sandbox-trees.mjs';

export { NEW_TREES };

// swaps: [[place of a tree in the set, new tree]].
export const setKey = (swaps) => swaps.map(([slot, name]) => `${slot}:${name}`).sort().join('+');
function swapped(pool, swaps) {
  const out = [...pool];
  for (const [slot, name] of swaps) {
    const i = out.findIndex((g) => g.name === slot);
    if (i < 0 || !NEW_TREES[name]) throw new Error(`no such swap: ${slot} for ${name}`);
    out[i] = structuredClone(NEW_TREES[name]);
  }
  return out;
}
export const groupsOk = (swaps) => {
  const pool = swapped(GROUP_PRESETS, swaps);
  return GROUPS.every((group) => pool.filter((g) => g.tags[0] === group).length >= 2);
};

// A planting and a year end each start a new `answered` set (src/economy.js). The chain log's length at that moment cuts the log into those runs.
export function watchPlantings(state) {
  const marks = [];
  let answered = state.answered;
  Object.defineProperty(state, 'answered', { enumerable: true, configurable: true, get: () => answered, set: (v) => { answered = v; marks.push(state.chainLog.length); } });
  return marks;
}
// Plantings with at least one act. A year end starts no act of the player, so it never counts. An act that changes nothing does.
export const countAnswered = (log, marks) => marks.filter((from, i) => log.slice(from, marks[i + 1] ?? log.length).some((e) => e.origin === 'player')).length;

export function sandboxGame(job) {
  const s = newGame(job);
  s.pool = swapped(s.pool, job.swaps ?? []);
  s.marks = watchPlantings(s);
  return s;
}

// One game, and what the ranking and the limits read from it.
export async function readSandbox({ swaps, bot, seed }, pacer) {
  const t = newTally(), standing = new Set(), planted = {};
  let answered = 0, plantings = 0;
  const r = await playJob({ set: 'groups', bot, seed, swaps }, pacer, (s) => {
    readLog(t, s.chainLog);
    answered += countAnswered(s.chainLog, s.marks);
    s.marks.length = 0;
    plantings = s.stats.placements;
    for (const { id, genome: g } of s.trees) if (g.lineage && !standing.has(id)) { standing.add(id); const sort = sortOf(g.rules[0]); planted[sort] = (planted[sort] ?? 0) + 1; }
  }, sandboxGame);
  const acted = swaps.map(([, name]) => name).filter((name) => t.kinds[name]);
  return { set: setKey(swaps), swaps, bot, seed, vitality: r.vitality, stopped: !!r.stopped, plantings, answered, chains: t.chains, made: r.made, acted, topSort: topSort({ planted }) };
}

const rowKey = (r) => `${r.set}|${r.bot}|${r.seed}`;
const jobKey = (j) => rowKey({ ...j, set: setKey(j.swaps) });
// Rows of a file; a line cut off by a stop is dropped.
const readRows = (file) => (existsSync(file) ? readFileSync(file, 'utf8').split('\n').flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } }) : []);
// Plays the jobs that have no row yet, one line per finished game. Returns how many it played.
export async function play(jobs, file, pacer) {
  const rows = readRows(file), done = new Set(rows.map(rowKey)), todo = jobs.filter((j) => !done.has(jobKey(j)));
  if (!todo.length) return 0;
  writeFileSync(`${file}.tmp`, rows.map((r) => `${JSON.stringify(r)}\n`).join(''));
  renameSync(`${file}.tmp`, file);
  for (const j of todo) appendFileSync(file, `${JSON.stringify(await readSandbox(j, pacer))}\n`);
  return todo.length;
}

const QUICK = ['farmer', 'network'];
const parse = (key) => (key ? key.split('+').map((p) => p.split(':')) : []);
const of = (rows, set, bot) => rows.filter((r) => r.set === set && r.bot === bot);
export const share = (r) => (r.plantings ? r.answered / r.plantings : 0);
const shareOf = (rows, set, bot) => mean(of(rows, set, bot).map(share));
const chainsOf = (rows, set, bot) => mean(of(rows, set, bot).map(steps(3)));
// Games of a set, and those that stand beside a game of today on the same seed, both ended normally.
function pairs(rows, set, bot) {
  const today = new Map(of(rows, '', bot).map((r) => [r.seed, r])), games = of(rows, set, bot);
  return { games, both: games.filter((w) => !w.stopped && today.get(w.seed)?.stopped === false).map((w) => [today.get(w.seed), w]) };
}
// Each drawn tree's share of the points in the middle game, largest first. Bred trees together are not one drawn tree.
function drawnShares(games) {
  const drawn = [...new Set(games.flatMap((r) => Object.keys(r.made)))].filter((k) => k !== 'hybrid');
  return drawn.map((k) => [k, median(games.map((r) => (r.vitality ? (r.made[k] ?? 0) / r.vitality : 0)))]).sort((a, b) => b[1] - a[1]);
}
const pct = (x) => `${Math.round(100 * x)}%`;

export function limits(rows, set, bot) {
  const { games, both } = pairs(rows, set, bot);
  const score = both.length ? Math.exp(mean(both.map(([o, w]) => Math.log(Math.max(w.vitality, 1) / Math.max(o.vitality, 1))))) : 0;
  const top = drawnShares(games)[0] ?? ['none', 0], acts = parse(set).map(([, name]) => [name, games.filter((r) => r.acted.includes(name)).length]);
  return [
    { name: 'score', ok: score >= 0.8 - 1e-9 && score <= 3 + 1e-9, value: `× ${score.toFixed(2)}` },
    { name: 'cut', ok: !ended(games), value: `${ended(games)} games cut` },
    { name: 'share', ok: top[1] <= 0.5, value: `${top[0]} ${pct(top[1])}` },
    { name: 'acts', ok: acts.every(([, n]) => n >= games.length / 2), value: acts.map(([name, n]) => `${name} in ${n} of ${games.length}`).join(', ') },
  ];
}

// The answered share against today, seed by seed, with its 95% interval.
export function gain(rows, set, bot) {
  const d = pairs(rows, set, bot).both.map(([o, w]) => share(w) - share(o)), n = d.length;
  if (n < 2) return { mean: d[0] ?? 0, low: -Infinity, high: Infinity };
  const m = mean(d), half = (1.96 + 2.4 / (n - 1)) * Math.sqrt(sum(d, (x) => (x - m) ** 2) / (n - 1) / n); // within 1% of Student from 20 games on
  return { mean: m, low: m - half, high: m + half };
}

const passes = (rows, set) => QUICK.every((bot) => limits(rows, set, bot).every((v) => v.ok));
export const wins = (rows, set) => passes(rows, set) && QUICK.every((bot) => gain(rows, set, bot).low > 0);
const gainOf = (rows, set) => mean(QUICK.map((bot) => gain(rows, set, bot).mean));
const rank = (rows, keys) => keys.map((k) => ({ k, gain: gainOf(rows, k), chains: mean(QUICK.map((bot) => chainsOf(rows, k, bot))) }))
  .sort((a, b) => b.gain - a.gain || b.chains - a.chains).map((x) => x.k);
// Stages 1 and 2 choose on seeds 1 to 20. The new seeds of stage 3 never choose.
const early = (rows) => rows.filter((r) => r.seed <= 20);

export const singles = () => Object.keys(NEW_TREES).flatMap((name) => GROUP_PRESETS.map((g) => [[g.name, name]]));

export function combos(all) {
  const rows = early(all), passing = singles().map(setKey).filter((k) => passes(rows, k));
  const places = Object.keys(NEW_TREES).flatMap((name) => rank(rows, passing.filter((k) => k.endsWith(`:${name}`))).slice(0, 2));
  const ten = rank(rows, places).slice(0, 10).map((k) => ({ swap: parse(k)[0], gain: gainOf(rows, k) })), out = [];
  const add = (...list) => {
    const swaps = list.map((x) => x.swap);
    if ([0, 1].every((i) => new Set(swaps.map((x) => x[i])).size === swaps.length) && groupsOk(swaps)) out.push({ swaps, gain: sum(list, (x) => x.gain) });
  };
  ten.forEach((a, i) => ten.slice(i + 1).forEach((b, j) => { add(a, b); for (const c of ten.slice(i + j + 2)) add(a, b, c); }));
  return out.sort((a, b) => b.gain - a.gain).slice(0, 80).map((x) => x.swaps);
}

export function finalists(all) {
  const rows = early(all), sets = [...new Set(rows.map((r) => r.set).filter(Boolean))];
  return rank(rows, sets.filter((k) => passes(rows, k))).slice(0, 3).map(parse);
}

const jobsOf = (sets, bots, first, last) => sets.flatMap((swaps) => bots.flatMap((bot) => Array.from({ length: last - first + 1 }, (_, i) => ({ swaps, bot, seed: first + i }))));
// A later stage is chosen from the earlier ones, so these must be whole.
function need(stage, rows) {
  const done = new Set(rows.map(rowKey));
  if (STAGES[stage](rows).some((j) => !done.has(jobKey(j)))) throw new Error(`stage ${stage} is not complete`);
}
export const STAGES = {
  1: () => jobsOf([[], ...singles()], QUICK, 1, 20),
  2: (rows) => { need(1, rows); return jobsOf(combos(rows), QUICK, 1, 20); },
  3: (rows) => { need(1, rows); need(2, rows); const sets = [[], ...finalists(rows)]; return [...jobsOf(sets, QUICK, 101, 200), ...jobsOf(sets, ['scorer'], 101, 108)]; },
};

const label = (key) => parse(key).map(([slot, name]) => `${name} for ${slot}`).join(', ') || 'today';
const per = (f) => QUICK.map(f).join(' / ');
const missed = (rows, set, bot) => limits(rows, set, bot).filter((v) => !v.ok).map((v) => v.name);
const HEAD = ['| set | plantings answered, farmer / network | chains of 3+ per game | score | limits missed |', '|---|---|---|---|---|'];
const line = (rows, key) => `| ${label(key)} | ${per((b) => pct(shareOf(rows, key, b)))} | ${per((b) => chainsOf(rows, key, b).toFixed(1))} | ${per((b) => limits(rows, key, b)[0].value)} | ${per((b) => missed(rows, key, b).join(' ') || 'none')} |`;
function screen(rows, title, keys) {
  const out = ['', `## ${title}`, ''];
  if (!keys.length) return [...out, '- no games yet'];
  const pass = keys.filter((k) => passes(rows, k)), count = {};
  for (const k of keys) for (const name of new Set(QUICK.flatMap((b) => missed(rows, k, b)))) count[name] = (count[name] ?? 0) + 1;
  return [...out, `${pass.length} of ${keys.length} sets are inside the limits. Missed: ${Object.entries(count).map(([k, n]) => `${k} ${n}`).join(', ') || 'none'}.`, '',
    ...HEAD, line(rows, ''), ...rank(rows, pass).slice(0, 10).map((k) => line(rows, k))];
}
const points = (gap) => `${(100 * gap).toFixed(1)}`;
function fresh(rows, key) {
  const bots = [...QUICK, 'scorer'], row = (name, f) => `| ${name} | ${bots.map(f).join(' | ')} |`, interval = (g) => `${points(g.mean)} (${points(g.low)} to ${points(g.high)})`;
  return ['', `### ${label(key)}: ${wins(rows, key) ? 'wins' : 'does not win'}`, '', `| | ${bots.join(' | ')} |`, '|---|---|---|---|',
    row('plantings answered, today then set', (b) => `${pct(shareOf(rows, '', b))} then ${pct(shareOf(rows, key, b))}`),
    row('gain in points of that share, 95%', (b) => (b === 'scorer' ? points(gain(rows, key, b).mean) : interval(gain(rows, key, b)))),
    row('chains of 3+ per game, today then set', (b) => `${chainsOf(rows, '', b).toFixed(1)} then ${chainsOf(rows, key, b).toFixed(1)}`),
    row('score against today', (b) => limits(rows, key, b)[0].value),
    row('limits missed', (b) => missed(rows, key, b).join(' ') || 'none'),
    row('most points from, middle game', (b) => drawnShares(of(rows, key, b)).slice(0, 3).map(([k, s]) => `${k} ${pct(s)}`).join(', ')),
    row('most planted sort of bred tree in one game', (b) => pct(median(of(rows, key, b).map((r) => r.topSort))))];
}

export function report(rows) {
  const first = early(rows), one = singles().map(setKey).filter((k) => first.some((r) => r.set === k));
  const two = [...new Set(first.map((r) => r.set).filter((k) => k.includes('+')))], late = rows.filter((r) => r.seed > 100);
  const out = [`${rows.length} games saved, ${ended(rows)} ended by the CPU limit.`, ...screen(first, 'Stage 1: one new tree in one place', one)];
  if (one.length) out.push('', '| new tree | places inside the limits | gain in points of answered share, mean of 14 places | best place inside the limits |', '|---|---|---|---|',
    ...Object.keys(NEW_TREES).map((name) => {
      const keys = one.filter((k) => k.endsWith(`:${name}`)), pass = keys.filter((k) => passes(first, k)), best = rank(first, pass)[0];
      return `| ${name} | ${pass.length} of ${keys.length} | ${points(mean(keys.map((k) => gainOf(first, k))))} | ${best ? `${parse(best)[0][0]}, ${points(gainOf(first, best))}` : 'none'} |`;
    }));
  out.push(...screen(first, 'Stage 2: two or three new trees together', two), '', '## Stage 3: new seeds');
  const finals = rank(late, [...new Set(late.map((r) => r.set).filter(Boolean))]);
  out.push(...(finals.length ? finals.flatMap((k) => fresh(late, k)) : ['', '- no games yet']));
  return out.join('\n');
}

const FILE = fileURLToPath(new URL('./evidence/sandbox.jsonl', import.meta.url));
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [name] = process.argv.slice(2);
  if (name === 'report') console.log(report(readRows(FILE)));
  else if (!STAGES[name]) { console.error('1, 2, 3 or report'); process.exitCode = 1; }
  else {
    os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
    mkdirSync(new URL('./evidence/', import.meta.url), { recursive: true });
    const pacer = makePacer(), jobs = STAGES[name](readRows(FILE));
    try { console.log('stage', name, 'played', await play(jobs, FILE, pacer), 'of', jobs.length); await pacer.finish(); }
    finally { console.log('CPU', JSON.stringify(pacer.report())); }
  }
}
