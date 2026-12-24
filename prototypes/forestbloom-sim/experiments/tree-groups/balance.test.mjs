// Run from this folder: node --test --test-isolation=none --import ../../paced.mjs balance.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pace } from '../../paced.mjs';
import { startSeason, endSeason } from '../../src/economy.js';
import { multiplier, effectiveN } from '../../src/rules.js';
import { placeTree } from '../../src/board.js';
import { PARTS, keyOf, newGame, playJob, runPart, pacedStep, warnings, summary } from './balance.mjs';

const pacer = { tick: pace };
const job = (more = {}) => ({ set: 'groups', bot: 'farmer', seed: 1, ...more });

test('counts: 544 different games', () => {
  assert.deepEqual(Object.fromEntries(Object.entries(PARTS).map(([k, v]) => [k, v.length])),
    { 'bots-old': 80, 'bots-new': 80, 'scorer-old': 8, 'scorer-new': 8, 'mute-trees': 280, 'mute-groups': 80, 'mute-fig': 8 });
  const keys = Object.values(PARTS).flat().map(keyOf);
  assert.equal(keys.length, 544);
  assert.equal(new Set(keys).size, 544);
});
test('setup: 8 x 8, Shape D, dead trees stand one year, the old set has the cross for Yew', () => {
  const { cfg, pool } = newGame(job({ set: 'reaction' }));
  assert.deepEqual([cfg.boardSize, cfg.scoring, cfg.snagRot, cfg.lifeScale, cfg.years * cfg.seasonsPerYear], [8, 'd', 2, 1, 80]);
  assert.deepEqual(pool.find((g) => g.name === 'Yew').rules[0].reach, { range: 2, shape: 'cross' });
});
test('silent: the tree stays in the draw and scores nothing', async () => {
  const hand = (j) => { const s = newGame(j); startSeason(s); return s.hand.map((g) => g.name); };
  assert.deepEqual(hand(job({ silent: 'Sequoia' })), hand(job()));
  assert.ok((await playJob(job(), pacer)).made.Sequoia > 0);
  assert.equal((await playJob(job({ silent: 'Sequoia' }), pacer)).made.Sequoia ?? 0, 0);
});
test('silent: auras stop too, and a group name silences the whole group', () => {
  const s = newGame(job({ silent: 'pioneer', change: 'willow' })), get = (n) => structuredClone(s.pool.find((g) => g.name === n));
  const oak = placeTree(s, get('Oak'), 2, 2);
  placeTree(s, get('Birch'), 1, 2); placeTree(s, get('Willow'), 3, 2);
  assert.equal(multiplier(s, oak), 1);
  assert.equal(effectiveN(s, oak, 0), 2);
  assert.deepEqual(s.pool.filter((g) => g.rules[0].when.on === 'never').map((g) => g.name), ['Birch', 'Aspen', 'Willow', 'Alder', 'Elder']);
});
test('shares: points per kind add up to Vitality', async () => {
  for (const bot of ['farmer', 'network']) {
    const r = await playJob(job({ bot }), pacer), sum = Object.values(r.made).reduce((a, b) => a + b, 0);
    assert.ok(r.vitality > 0);
    assert.ok(Math.abs(sum - r.vitality) <= 1e-6 * r.vitality, `${bot}: ${sum} of ${r.vitality}`);
  }
});
// Fake clock: the guard is never tested by loading the processor.
test('heavy steps: a full second of rest over 100 ms, the game ends over 350 ms', async () => {
  const run = async (ms) => {
    let clock = 0; const did = [];
    const ended = await pacedStep(() => { clock += ms; did.push('work'); }, { tick: async () => did.push('tick') }, { cpu: () => clock, sleep: async (t) => did.push(t) });
    return [ended, ...did];
  };
  assert.deepEqual(await run(100), [false, 'work', 'tick']);
  assert.deepEqual(await run(101), [false, 'work', 'tick', 1000]);
  assert.deepEqual(await run(350), [false, 'work', 'tick', 1000]);
  assert.deepEqual(await run(351), [true, 'work', 'tick', 1000]);
});
test('resume: finished games are kept and not played again', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'balance-')), file = join(dir, 'x.jsonl'), jobs = [job(), job({ seed: 2 })];
  try {
    assert.equal(await runPart(jobs, file, pacer), 2);
    const full = readFileSync(file, 'utf8'), [first, second] = full.split('\n');
    assert.equal(await runPart(jobs, file, pacer), 0);
    assert.equal(readFileSync(file, 'utf8'), full);
    writeFileSync(file, `${first}\n${second.slice(0, 40)}`);
    assert.equal(await runPart(jobs, file, pacer), 1);
    const again = readFileSync(file, 'utf8').trimEnd().split('\n');
    assert.equal(again[0], first);
    assert.deepEqual(again.map((l) => keyOf(JSON.parse(l))), jobs.map(keyOf));
    assert.equal(JSON.parse(again[1]).vitality, JSON.parse(second).vitality);
  } finally { rmSync(dir, { recursive: true }); }
});

// Hand-made rows: 20 full farmer games of 100 points, and silent games at a given score per seed.
const row = (more, vitality = 100, made = { Oak: 40, Yew: 30, Maple: 30 }) => ({ ...job(more), vitality, made });
const seeds = [...Array(20).keys()].map((i) => i + 1);
const full = seeds.map((seed) => row({ seed }));
const mute = (silent, score) => seeds.map((seed) => row({ seed, silent }, typeof score === 'function' ? score(seed) : score));
test('flags: each warning once', () => {
  const only = (rows, text) => { const w = warnings([...full, ...rows]); assert.equal(w.length, 1, w.join('\n')); assert.match(w[0], text); };
  only([row({ bot: 'saver' }, 100, { Yew: 51, Oak: 49 })], /^One tree dominates.*Yew.*saver/);
  only(mute('Elder', 200), /^Tree harms its owner.*Elder/);
  only(mute('conifer', (s) => (s % 2 ? 97 : 103)), /^Group does nothing.*conifer/);
  only(mute('conifer', 120), /^Group always harms.*conifer/);
  only([...mute('Rowan', (s) => (s > 2 ? 110 : 90)), ...mute('Cypress', (s) => (s > 18 ? 110 : 90))], /^Rowan against Cypress is one-sided/);
});
test('flags: nothing inside the limits', () => {
  assert.deepEqual(warnings([...full, row({ bot: 'saver' }, 100, { Yew: 50, Oak: 50 }), ...mute('Elder', 199), ...mute('conifer', (s) => (s > 1 ? 120 : 90)),
    ...mute('Rowan', (s) => (s > 3 ? 110 : 90)), ...mute('Cypress', (s) => (s > 18 ? 110 : 90))]), []);
});
test('a stopped game is listed and not compared', () => {
  const rows = [...full, ...mute('Elder', 100), { ...row({ seed: 21, silent: 'Elder' }, 9999), stopped: true }];
  assert.deepEqual(warnings(rows), []);
  assert.match(summary(rows), /Stopped.*Elder/);
});

test('kills of Fig: one tree differs from the set with Willow, nothing else', () => {
  const rules = (change) => Object.fromEntries(newGame({ set: 'groups', seed: 1, change }).pool.map((g) => [g.name, [g.tags, g.rules]]));
  const now = rules('willow'), differs = (c) => { const r = rules(c); return Object.keys(now).filter((n) => JSON.stringify(now[n]) !== JSON.stringify(r[n])); };
  for (const c of ['fig-fast', 'fig-oldest', 'fig-clean', 'fig-strangle', 'fig-strangle-feed']) assert.deepEqual(differs(c), ['Strangler Fig'], c);
  assert.throws(() => newGame({ set: 'groups', seed: 1, change: 'typo' }));
});
// One year with Fig beside one Oak (life 12): Oak's age, years taken, kills in the chain, Fig's base points, soil under Oak.
const hostYear = (change, age) => {
  const s = newGame(job({ change })), g = (n) => structuredClone(s.pool.find((p) => p.name === n));
  placeTree(s, g('Strangler Fig'), 2, 2, { countdown: [1] });
  const oak = placeTree(s, g('Oak'), 3, 2, { age, countdown: [9] });
  endSeason(s);
  return [oak.alive, oak.worn, s.chainLog.map((e) => e.kills ?? 0), s.chainLog.map((e) => e.base), s.cells.get('3,2').soil, s.stats.blightSnags];
};
test('Fig in the set and its older kills: years taken, points, soil, poison', () => {
  assert.deepEqual(hostYear(undefined, 8), [true, 2, [0], [80], 0, 0]);
  assert.deepEqual(hostYear(undefined, 10), [false, 2, [1], [100], 10, 0]);
  assert.deepEqual(hostYear('fig-fast', 8), [false, undefined, [1], [80], 0, 1]);
  assert.deepEqual(hostYear('fig-clean', 8), [false, undefined, [1], [80], 0, 0]);
  assert.deepEqual(hostYear('fig-strangle', 11), [false, 1, [1], [110], 0, 0]);
  assert.deepEqual(hostYear('fig-strangle-feed', 11), [false, 1, [1], [110], 11, 0]);
});
test("switches from before Walnut: Willow stands in its slot, old poison on, and a seed draws the same hands", () => {
  const names = (pool) => pool.map((g) => g.name), now = newGame(job()), old = newGame(job({ change: 'willow' })), both = newGame(job({ change: 'walnut' }));
  assert.deepEqual([now.pool.length, names(now.pool).includes('Willow'), now.cfg.killPoison], [14, false, undefined]);
  assert.deepEqual(names(old.pool), names(now.pool).map((n) => (n === 'Walnut' ? 'Willow' : n)));
  assert.deepEqual([old.cfg.killPoison, old.pool.find((g) => g.name === 'Willow').tags], [true, ['pioneer']]);
  assert.deepEqual([both.pool.length, both.pool.at(-1).name, both.cfg.killPoison], [15, 'Walnut', false]);
  assert.deepEqual(newGame(job({ change: 'walnut', silent: 'Walnut' })).pool.at(-1).rules[0].when, { on: 'never' });
  const hand = (change) => { const s = newGame(job({ change })); startSeason(s); startSeason(s); startSeason(s); return names(s.hand); };
  assert.deepEqual(hand('willow').map((n) => (n === 'Willow' ? 'Walnut' : n)), hand());
});
// These games were played before breeding merged, so they need the coins. A change must not move them.
test('saved games replay to the same score', async () => {
  const rows = readFileSync(new URL('./evidence/walnut.jsonl', import.meta.url), 'utf8').trim().split('\n').map((l) => JSON.parse(l))
    .filter((r) => r.side === 'swap' && r.bot === 'farmer' && r.seed <= 5);
  assert.equal(rows.length, 5);
  for (const r of rows) assert.equal((await playJob(job({ seed: r.seed, breedRule: 'coins' }), pacer)).vitality, r.vitality, `seed ${r.seed}`);
});
