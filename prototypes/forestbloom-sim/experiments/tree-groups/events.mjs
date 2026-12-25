// Which trees answer a death, a birth, a clearing (event 'remove') and a wake ('activate')?
// Design and predictions: .cursor/plans/design/2026-12-25-forest-bloom-other-events.md, written before the first game.
//   node events.mjs 1      today and every new tree in every allowed place, seeds 1 to 20
//   node events.mjs 2      today and the best set per event and all together, seeds 101 to 200
//   node events.mjs report
// "Answered" = a tree starts to act because of the event, alone or with another caller.
// One worker, CPU budget as in balance.mjs. Finished games are kept by set, bot and seed in evidence/events.jsonl.
import os from 'node:os';
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GROUPS, groupOf } from '../../src/groups.js';
import { GROUP_PRESETS } from '../../src/presets.js';
import { makePacer } from '../dead-paths/pass-1/pacer.mjs';
import { playJob } from './balance.mjs';
import { ended, mean, steps, sum } from './breed-rule.mjs';
import { newTally, readLog } from './connect.mjs';
import { countAnswered, limits, NEW_TREES, sandboxGame, setKey } from './sandbox.mjs';

export const EVENTS = ['death', 'birth', 'remove', 'activate'], ALL = ['neighbor planted', ...EVENTS];
export const NAME = { 'neighbor planted': 'planting', death: 'death', birth: 'birth', remove: 'clearing', activate: 'wake' };
const BOTS = ['farmer', 'network'], around = { range: 1 };
const EFFECTS = {
  waker: [8, 4, { reach: around, do: [{ verb: 'activate' }] }],
  points: [10, 5, { reach: around, pick: 'per group', do: [{ verb: 'add', amount: 30 }] }],
  breeder: [8, 4, { reach: around, pick: 1, by: 'oldest', do: [{ verb: 'change', op: 'create child' }] }],
};
export const EVENT_TREES = Object.fromEntries(EVENTS.flatMap((on) => Object.entries(EFFECTS).map(([effect, [lifespan, breedAge, rest]]) => {
  const name = `${NAME[on]} ${effect}`, rule = { when: { on }, ...rest };
  return [name, { name, lifespan, breedAge, breedCooldown: 3, rules: [rule], tags: [groupOf(rule)] }];
})));
// The sandbox's swap reads its trees from this list. Added only when a game is played here, so importing this file changes nothing.
const register = () => Object.assign(NEW_TREES, EVENT_TREES);
// Every group keeps at least two trees, as in the sandbox.
const fits = (swaps) => {
  const pool = GROUP_PRESETS.map((p) => EVENT_TREES[swaps.find(([slot]) => slot === p.name)?.[1]] ?? p);
  return GROUPS.every((group) => pool.filter((g) => g.tags[0] === group).length >= 2);
};

export const listeners = (pool, on) => pool.filter((g) => g.rules.some((r) => r.when.on === on)).map((g) => g.name);
// Every place except the only listener of another event.
export function allowedPlaces(event) {
  const locked = new Set(ALL.filter((e) => e !== event).flatMap((e) => (listeners(GROUP_PRESETS, e).length === 1 ? listeners(GROUP_PRESETS, e) : [])));
  return GROUP_PRESETS.map((g) => g.name).filter((n) => !locked.has(n));
}
export const eventOf = (name) => EVENT_TREES[name].rules[0].when.on;
export const singles = () => Object.keys(EVENT_TREES).flatMap((name) => allowedPlaces(eventOf(name)).map((slot) => [[slot, name]])).filter(fits);

export async function readEvents({ swaps, bot, seed }, pacer) {
  register();
  const t = newTally(), events = Object.fromEntries(ALL.map((e) => [e, [0, 0]])); // [happened, answered]
  let answered = 0, plantings = 0;
  const make = (job) => {
    const s = sandboxGame(job);
    s.onEvent = (ev, acts) => { const n = events[ev.type]; if (n) { n[0]++; if (acts) n[1]++; } };
    return s;
  };
  const r = await playJob({ set: 'groups', bot, seed, swaps }, pacer, (s) => {
    readLog(t, s.chainLog);
    answered += countAnswered(s.chainLog, s.marks);
    s.marks.length = 0;
    plantings = s.stats.placements;
  }, make);
  const acted = swaps.map(([, name]) => name).filter((name) => t.kinds[name]);
  return { set: setKey(swaps), swaps, bot, seed, vitality: r.vitality, stopped: !!r.stopped, plantings, answered, chains: t.chains, made: r.made, acted, events };
}

const of = (rows, set, bot) => rows.filter((r) => r.set === set && r.bot === bot);
const rate = (r, e) => (r.events[e][0] ? r.events[e][1] / r.events[e][0] : null);
// The answered share of one event over a list of games: the mean of the games in which it happened.
export const shareOf = (games, e) => mean(games.map((r) => rate(r, e)).filter((x) => x !== null));
const beside = (rows, set, bot) => {
  const today = new Map(of(rows, '', bot).map((r) => [r.seed, r]));
  return of(rows, set, bot).filter((w) => !w.stopped && today.get(w.seed)?.stopped === false).map((w) => [today.get(w.seed), w]);
};
// The gain in one event's answered share against today, seed by seed, with its 95% interval.
export function gain(rows, set, bot, e) {
  const d = beside(rows, set, bot).map(([o, w]) => [rate(o, e), rate(w, e)]).filter(([a, b]) => a !== null && b !== null).map(([a, b]) => b - a), n = d.length;
  if (n < 2) return { mean: 0, low: -Infinity, high: Infinity, n };
  const m = mean(d), half = (1.96 + 2.4 / (n - 1)) * Math.sqrt(sum(d, (x) => (x - m) ** 2) / (n - 1) / n);
  return { mean: m, low: m - half, high: m + half, n };
}
const four = (games) => mean(games.map(steps(4)));
export function missed(rows, set, bot) {
  const out = limits(rows, set, bot).filter((v) => !v.ok).map((v) => v.name);
  if (four(of(rows, set, bot)) < 0.8 * four(of(rows, '', bot))) out.push('long chains');
  return out;
}
export const inside = (rows, set) => BOTS.every((bot) => !missed(rows, set, bot).length);
export const wins = (rows, set, e) => inside(rows, set) && BOTS.every((bot) => gain(rows, set, bot, e).low > 0);
const gainOf = (rows, set, e) => mean(BOTS.map((bot) => gain(rows, set, bot, e).mean));

const early = (rows) => rows.filter((r) => r.seed <= 20);
const swapsOfKey = (key) => (key ? key.split('+').map((p) => p.split(':')) : []);
const played = (rows) => [...new Set(rows.map((r) => r.set).filter(Boolean))];
// Per event the set with the largest gain that wins on the choosing seeds.
export function best(rows) {
  const first = early(rows), one = played(first).filter((k) => !k.includes('+'));
  return EVENTS.map((e) => ({ e, key: one.filter((k) => eventOf(swapsOfKey(k)[0][1]) === e && wins(first, k, e)).sort((a, b) => gainOf(first, b, e) - gainOf(first, a, e))[0] }));
}
// All the best together, taken in order of gain; a swap whose place is taken is left out.
export function together(rows) {
  const first = early(rows), taken = new Set(), swaps = [];
  for (const { key, e } of best(rows).filter((b) => b.key).sort((a, b) => gainOf(first, b.key, b.e) - gainOf(first, a.key, a.e))) {
    const [swap] = swapsOfKey(key);
    if (!taken.has(swap[0])) { taken.add(swap[0]); swaps.push(swap); }
  }
  return swaps.length > 1 && fits(swaps) ? swaps : null;
}

const jobsOf = (sets, first, last) => sets.flatMap((swaps) => BOTS.flatMap((bot) => Array.from({ length: last - first + 1 }, (_, i) => ({ swaps, bot, seed: first + i }))));
export const STAGES = {
  1: () => jobsOf([[], ...singles()], 1, 20),
  2: (rows) => {
    if (jobsOf([[], ...singles()], 1, 20).some((j) => !rows.some((r) => r.set === setKey(j.swaps) && r.bot === j.bot && r.seed === j.seed))) throw new Error('finish stage 1 first');
    const all = together(rows);
    return jobsOf([[], ...best(rows).filter((b) => b.key).map((b) => swapsOfKey(b.key)), ...(all ? [all] : [])], 101, 200);
  },
};

const readRows = (file) => (existsSync(file) ? readFileSync(file, 'utf8').split('\n').flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } }) : []);
export async function play(jobs, file, pacer, say = () => {}) {
  const rows = readRows(file), done = new Set(rows.map((r) => `${r.set}|${r.bot}|${r.seed}`));
  const todo = jobs.filter((j) => !done.has(`${setKey(j.swaps)}|${j.bot}|${j.seed}`));
  if (!todo.length) return 0;
  writeFileSync(`${file}.tmp`, rows.map((r) => `${JSON.stringify(r)}\n`).join(''));
  renameSync(`${file}.tmp`, file);
  let n = 0;
  for (const j of todo) {
    appendFileSync(file, `${JSON.stringify(await readEvents(j, pacer))}\n`);
    if (++n % 200 === 0) say(`${n} of ${todo.length}`);
  }
  return todo.length;
}

const pct = (x) => `${Math.round(100 * x)}%`, pts = (x) => `${x >= 0 ? '+' : '−'}${Math.abs(Math.round(100 * x))}`;
const label = (key) => (key ? swapsOfKey(key).map(([slot, name]) => `${name} for ${slot}`).join(', ') : 'today');
export function report(rows) {
  const first = early(rows), late = rows.filter((r) => r.seed > 100);
  const out = [`${rows.length} games saved, ${ended(rows)} ended by the CPU limit.`, '', '## Today, seeds 1 to 20', '', '| event | times a game, farmer / network | answered |', '|---|---|---|'];
  for (const e of ALL) out.push(`| ${NAME[e]} | ${BOTS.map((b) => Math.round(mean(of(first, '', b).map((r) => r.events[e][0])))).join(' / ')} | ${BOTS.map((b) => pct(shareOf(of(first, '', b), e))).join(' / ')} |`);
  const one = played(first).filter((k) => !k.includes('+'));
  out.push('', '## Stage 1: one new tree in one place', '', '| new tree | places inside the limits | best place | gain in answered share, farmer / network | chains of 4+ per game, today then set, farmer |', '|---|---|---|---|---|');
  for (const name of Object.keys(EVENT_TREES)) {
    const e = eventOf(name), keys = one.filter((k) => k.endsWith(`:${name}`)), ok = keys.filter((k) => inside(first, k)), top = [...ok].sort((a, b) => gainOf(first, b, e) - gainOf(first, a, e))[0];
    out.push(`| ${name} | ${ok.length} of ${keys.length} | ${top ? swapsOfKey(top)[0][0] : 'none'} | ${top ? BOTS.map((b) => pts(gain(first, top, b, e).mean)).join(' / ') : ''} | ${top ? `${four(of(first, '', 'farmer')).toFixed(1)} then ${four(of(first, top, 'farmer')).toFixed(1)}` : ''} |`);
  }
  out.push('', '## Stage 2: new seeds 101 to 200');
  for (const key of played(late)) {
    const events = [...new Set(swapsOfKey(key).map(([, name]) => eventOf(name)))];
    out.push('', `**${label(key)}**`, '', '| | farmer | network |', '|---|---|---|');
    for (const e of ALL) out.push(`| ${NAME[e]} answered, today then set | ${BOTS.map((b) => `${pct(shareOf(of(late, '', b), e))} then ${pct(shareOf(of(late, key, b), e))}`).join(' | ')} |`);
    for (const e of events) out.push(`| gain for ${NAME[e]}, points, 95% | ${BOTS.map((b) => { const g = gain(late, key, b, e); return `${pts(g.mean)} (${pts(g.low)} to ${pts(g.high)})`; }).join(' | ')} |`);
    out.push(`| score against today | ${BOTS.map((b) => limits(late, key, b)[0].value).join(' | ')} |`);
    out.push(`| chains of 4+ per game, today then set | ${BOTS.map((b) => `${four(of(late, '', b)).toFixed(2)} then ${four(of(late, key, b)).toFixed(2)}`).join(' | ')} |`);
    out.push(`| limits missed | ${BOTS.map((b) => missed(late, key, b).join(', ') || 'none').join(' | ')} |`);
    out.push('', `Verdict: ${events.every((e) => wins(late, key, e)) ? 'wins' : 'does not win'}.`);
  }
  if (!late.length) out.push('', 'no games yet');
  return out.join('\n');
}

const FILE = fileURLToPath(new URL('./evidence/events.jsonl', import.meta.url));
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [name] = process.argv.slice(2);
  if (name === 'report') console.log(report(readRows(FILE)));
  else if (!STAGES[name]) { console.error('1, 2 or report'); process.exitCode = 1; }
  else {
    os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
    mkdirSync(new URL('./evidence/', import.meta.url), { recursive: true });
    const pacer = makePacer(), jobs = STAGES[name](readRows(FILE));
    console.log(`stage ${name}: ${jobs.length} games`);
    try { console.log(`played ${await play(jobs, FILE, pacer, (m) => console.log(m))}`); await pacer.finish(); } finally { console.log('CPU', JSON.stringify(pacer.report())); }
  }
}
