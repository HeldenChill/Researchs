// Balance run of the group set against the old set (plan 2026-12-25-forest-bloom-tree-groups-simulator, Task 5).
//   node balance.mjs <part>   plays one part, node balance.mjs report   prints Markdown.
// One part at a time: CPU budget in memory/2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first
// Finished games are kept by set, bot, seed and silent name, not by tree numbers: move evidence/ away before a run with new numbers.
import os from 'node:os';
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { makeState } from '../../src/board.js';
import { startSeason, endSeason } from '../../src/economy.js';
import { ECONOMY_CFG } from '../../src/economy-run.js';
import { BOTS } from '../../src/bots.js';
import { GROUPS, breedRuleOf } from '../../src/groups.js';
import { GROUP_PRESETS, REACTION_PRESETS, WALNUT } from '../../src/presets.js';
import { makePacer } from '../dead-paths/pass-1/pacer.mjs';

const CFG = { ...ECONOMY_CFG, scoring: 'd', snagRot: 2, boardSize: 8, lifeScale: 1 };
const MAX_CPU_MS = 15000, REST_AFTER_MS = 100, MAX_STEP_MS = 350;

const jobs = (set, bots, seeds, silents = [undefined]) =>
  silents.flatMap((silent) => bots.flatMap((bot) => Array.from({ length: seeds }, (_, i) => ({ set, bot, seed: i + 1, ...(silent && { silent }) }))));
const QUICK = ['farmer', 'network', 'spreader', 'saver'];
export const PARTS = {
  'bots-old': jobs('reaction', QUICK, 20), 'bots-new': jobs('groups', QUICK, 20),
  'scorer-old': jobs('reaction', ['scorer'], 8), 'scorer-new': jobs('groups', ['scorer'], 8),
  'mute-trees': jobs('groups', ['farmer'], 20, GROUP_PRESETS.map((p) => p.name)),
  'mute-groups': jobs('groups', ['farmer'], 20, GROUPS),
  'mute-fig': jobs('groups', ['scorer'], 8, ['Strangler Fig']),
};
export const keyOf = (j) => [j.set, j.bot, j.seed, j.silent ?? ''].join('|');

// Switches for tests, not in the set: [tree, its rule, world rules]. All were played before Walnut took Willow's place and before
// breeding merged, so all put Willow and the coins back. The set between the two: breedRule 'coins' without a change.
// Games without merging are also older than the hub (2026-12-26): oldBreeding gives them the Linden, the square and the 3 years of rest they were played with.
//   willow: the set before Walnut, with the old poison. walnut: the same with Walnut as a 15th tree, no poison. The others are other kills for Fig:
//   fig-fast: the kill until 2026-12-25, at once, with poison. fig-oldest: the same on the oldest tree. fig-clean: the same without poison.
//   fig-strangle: one year per act, no soil. fig-strangle-feed: one year per act, with soil.
const FIG = 'Strangler Fig', WILLOW = { ...REACTION_PRESETS.find((p) => p.name === 'Willow'), tags: ['pioneer'] };
const poison = { killPoison: true }, noSoil = { ...poison, killSoil: 0 };
const fast = (by) => ({ by: _, ...r }) => ({ ...r, ...(by && { by }), do: [{ verb: 'change', op: 'remove' }, r.do[1]] });
const oneYear = (r) => ({ ...r, do: [{ verb: 'add', amount: -1, to: 'lifespan' }, r.do[1]] });
const CHANGES = {
  'fig-fast': [FIG, fast(), noSoil],
  'fig-oldest': [FIG, fast('oldest'), noSoil],
  'fig-clean': [FIG, fast(), { ...noSoil, killPoison: false }],
  'fig-strangle': [FIG, oneYear, noSoil],
  'fig-strangle-feed': [FIG, oneYear, poison],
  willow: ['Willow', (r) => r, poison],
  walnut: ['Walnut', (r) => r, { killPoison: false }],
};

function oldBreeding(s) {
  s.cfg.breedShape = 'square';
  for (const g of s.pool) {
    g.breedCooldown = 3;
    if (g.name === 'Linden') g.rules = structuredClone(REACTION_PRESETS.find((p) => p.name === 'Linden').rules);
  }
}

// A silent tree, or every tree of a silent group, stays in the draw but its rule never fires.
export function newGame({ set, seed, silent, change, breedRule, mergeMax, bestSeeds, breedCost, recipes, rowanWakes, rowanBears }) {
  const s = makeState(seed, { ...CFG, presetSet: set, ...(change && { breedRule: 'coins' }), ...(breedRule && { breedRule }), ...(mergeMax && { mergeMax }), ...(bestSeeds && { bestSeeds }), ...(breedCost !== undefined && { breedCost }), ...(recipes && { recipes }), ...CHANGES[change]?.[2] });
  const second = rowanWakes ? { verb: 'activate' } : rowanBears ? { verb: 'change', op: 'create child' } : null; // stress tests of recipes 1 and 2
  if (second) s.pool.find((g) => g.name === 'Rowan').rules[0].do = [{ verb: 'change', op: 'remove' }, second];
  if (set === 'reaction') s.pool.find((g) => g.name === 'Yew').rules[0].reach = { range: 2, shape: 'cross' }; // as agreed 2026-12-17
  if (CHANGES[change]) s.pool[s.pool.findIndex((g) => g.name === 'Walnut')] = structuredClone(WILLOW);
  if (change === 'walnut') s.pool.push(structuredClone(WALNUT));
  if (change) { const [name, edit] = CHANGES[change], g = s.pool.find((p) => p.name === name); g.rules = g.rules.map(edit); }
  if (breedRuleOf(s.cfg) !== 'merge') oldBreeding(s);
  for (const g of s.pool) if (silent && (g.name === silent || g.tags[0] === silent)) for (const r of g.rules) r.when = { on: 'never' };
  return s;
}

const isHybrid = (name) => name.includes(' x ');
// Shape D: a fire's own points are multiplied by its boosts and by every fire above it in its chain.
// Wakers stand before the fires they wake, so one pass is enough. The points of all kinds add up to Vitality.
function addPoints(made, log) {
  const mult = new Map();
  for (const e of log) {
    mult.set(e, e.own * (e.wakers.length ? e.wakers.reduce((a, w) => a + mult.get(w), 0) : 1));
    const kind = isHybrid(e.name) ? 'hybrid' : e.name;
    if (e.base) made[kind] = (made[kind] ?? 0) + e.base * mult.get(e);
  }
}
const cpuMs = (from) => { const u = process.cpuUsage(from); return (u.user + u.system) / 1000; };
const rest = (ms) => new Promise((r) => setTimeout(r, ms));

// One step cannot pause inside. After a heavy one, rest a full second, so two never fall into the same second.
// Returns true when the step was so heavy that the game must end: breeding of hybrids can explode.
export async function pacedStep(work, pacer, { cpu = cpuMs, sleep = rest } = {}) {
  const before = cpu();
  work();
  const used = cpu() - before;
  await pacer.tick();
  if (used > REST_AFTER_MS) await sleep(1000);
  return used > MAX_STEP_MS;
}

export async function playJob(job, pacer, seen = () => {}, make = newGame) { // seen(state) reads each season before its log is cleared; make(job): a sandbox builds its own game
  const s = make(job), made = {}, start = process.cpuUsage();
  let stopped = false;
  for (let i = 0; i < CFG.years * CFG.seasonsPerYear && !stopped; i++) {
    const heavyPlay = await pacedStep(() => { startSeason(s); BOTS[job.bot](s); }, pacer);
    const heavyEnd = await pacedStep(() => {
      endSeason(s);
      seen(s);
      addPoints(made, s.chainLog);
      s.chainLog = []; s.log = []; s.stats.bornKinds.clear();
      // Names of hybrids double in length per generation.
      for (const { genome: g } of [...s.trees, ...s.store]) if (isHybrid(g.name) && g.name.length > 40) g.name = `hybrid x g${g.lineage?.gen ?? 0}`;
    }, pacer);
    stopped = heavyPlay || heavyEnd || cpuMs(start) > MAX_CPU_MS;
  }
  return { ...job, vitality: s.vitality, made, seasons: s.season, births: s.stats.births, trees: s.trees.length, cpuMs: Math.round(cpuMs(start)), ...(stopped && { stopped }) };
}

// Rows of a file; a line cut off by a stop is dropped.
function readRows(file) {
  if (!existsSync(file)) return [];
  return readFileSync(file, 'utf8').split('\n').flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } });
}
// Plays the jobs that have no row yet, one line per finished game. Returns how many it played.
export async function runPart(part, file, pacer) {
  const rows = readRows(file), done = new Set(rows.map(keyOf)), todo = part.filter((j) => !done.has(keyOf(j)));
  if (!todo.length) return 0;
  writeFileSync(`${file}.tmp`, rows.map((r) => `${JSON.stringify(r)}\n`).join(''));
  renameSync(`${file}.tmp`, file);
  for (const j of todo) appendFileSync(file, `${JSON.stringify(await playJob(j, pacer))}\n`);
  return todo.length;
}

const median = (xs) => { const a = [...xs].sort((p, q) => p - q), m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
const by = (rows, key) => Map.groupBy(rows, key);
const num = (x) => Math.round(x).toLocaleString('en-US');
const pct = (x) => `${Math.round(100 * x)}%`;

// Full games: per set and bot, the median share of each kind, largest first.
function botTable(rows) {
  return [...by(rows.filter((r) => !r.silent), (r) => `${r.set}|${r.bot}`).values()].map((games) => {
    const kinds = [...new Set(games.flatMap((r) => Object.keys(r.made)))];
    const shares = kinds.map((k) => [k, median(games.map((r) => (r.vitality ? (r.made[k] ?? 0) / r.vitality : 0)))]).sort((a, b) => b[1] - a[1]);
    return { set: games[0].set, bot: games[0].bot, games, shares };
  });
}
// Silent games: silent / full with the same set, bot and seed.
function silentTable(rows) {
  const full = new Map(rows.filter((r) => !r.silent).map((r) => [keyOf(r), r.vitality]));
  return [...by(rows.filter((r) => r.silent), (r) => `${r.silent}|${r.bot}`).values()].flatMap((games) => {
    const ratios = games.flatMap((r) => { const f = full.get(keyOf({ ...r, silent: undefined })); return f ? [r.vitality / f] : []; });
    return ratios.length ? [{ silent: games[0].silent, bot: games[0].bot, ratios, mid: median(ratios), better: ratios.filter((x) => x > 1).length }] : [];
  });
}

export function warnings(all) {
  const rows = all.filter((r) => !r.stopped), out = [], quiet = silentTable(rows);
  for (const t of botTable(rows)) for (const [kind, share] of t.shares) if (share > 0.5) out.push(`One tree dominates: ${kind} makes ${pct(share)} of the points for ${t.bot}, set ${t.set}.`);
  for (const q of quiet) {
    const text = `(silent / full ${q.mid.toFixed(2)}, ${q.bot}, better silent in ${q.better} of ${q.ratios.length} seeds)`;
    if (GROUPS.includes(q.silent)) {
      if (q.mid >= 0.95 && q.mid <= 1.05) out.push(`Group does nothing: ${q.silent} ${text}.`);
      if (q.better === q.ratios.length) out.push(`Group always harms: ${q.silent} ${text}.`);
    } else if (q.mid >= 2) out.push(`Tree harms its owner: ${q.silent} ${text}.`);
  }
  const [rowan, cypress] = ['Rowan', 'Cypress'].map((n) => quiet.find((q) => q.silent === n && q.bot === 'farmer'));
  if (rowan && cypress && Math.max(rowan.better, cypress.better) >= 18 && Math.min(rowan.better, cypress.better) <= 2)
    out.push(`Rowan against Cypress is one-sided: better silent in ${rowan.better} seeds for Rowan, ${cypress.better} for Cypress.`);
  return out;
}

export function summary(all) {
  const rows = all.filter((r) => !r.stopped), cut = all.filter((r) => r.stopped), flags = warnings(all);
  return [
    '| Set | Bot | Games | Median Vitality | Lowest | Highest | Largest shares (median) |', '|---|---|---|---|---|---|---|',
    ...botTable(rows).map((t) => { const v = t.games.map((r) => r.vitality);
      return `| ${t.set} | ${t.bot} | ${v.length} | ${num(median(v))} | ${num(Math.min(...v))} | ${num(Math.max(...v))} | ${t.shares.slice(0, 3).map(([k, s]) => `${k} ${pct(s)}`).join(', ')} |`; }),
    '', '| Silent | Bot | Silent / full (median) | Better silent |', '|---|---|---|---|',
    ...silentTable(rows).map((q) => `| ${q.silent} | ${q.bot} | ${q.mid.toFixed(2)} | ${q.better} of ${q.ratios.length} seeds |`),
    '', 'Warnings:', '', ...(flags.length ? flags.map((f) => `- ${f}`) : ['- none']),
    ...(cut.length ? ['', `Stopped (over ${MAX_CPU_MS / 1000} s in all or ${MAX_STEP_MS} ms in one step), not compared: ${cut.map(keyOf).join(', ')}`] : []),
  ].join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [name] = process.argv.slice(2), at = (p) => fileURLToPath(new URL(`./evidence/${p}.jsonl`, import.meta.url));
  if (name === 'report') console.log(summary(Object.keys(PARTS).flatMap((p) => readRows(at(p)))));
  else if (!PARTS[name]) { console.error(`parts: ${Object.keys(PARTS).join(', ')}, or report`); process.exitCode = 1; }
  else {
    os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
    mkdirSync(new URL('./evidence/', import.meta.url), { recursive: true });
    const pacer = makePacer();
    try { console.log(name, 'played', await runPart(PARTS[name], at(name), pacer), 'of', PARTS[name].length); await pacer.finish(); }
    finally { console.log('CPU', JSON.stringify(pacer.report())); }
  }
}
