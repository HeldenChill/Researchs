// Pass 4: Ex Transfer idle, pulling or pushing. Everything else is the pass 3 game.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { startSeason, endSeason } from '../../../src/economy.js';
import { BOTS } from '../../../src/bots.js';
import { PLAN } from '../pass-2/games.mjs';
import { setup } from '../pass-3/supply.mjs';

const STEP = { idle: { verb: 'transfer', amount: 0, dir: 'in' }, pull: { verb: 'transfer', amount: 2, dir: 'in' }, push: { verb: 'transfer', amount: 2, dir: 'out' } };
export const MODES = Object.keys(STEP), ARM = { cross: 'baseline', square: 'convertOnly' };

export function setDirection(genome, mode) {
  if (!STEP[mode]) throw new Error(`unknown mode "${mode}"`);
  assert.deepEqual([genome.name, genome.rules.length, genome.rules[0].do], ['Ex Transfer', 1, [STEP.pull]], 'unexpected mover rule');
  const g = structuredClone(genome);
  g.rules[0].do = [{ ...STEP[mode] }];
  return g;
}

// Same loop as pass 3 simulate. Returns the row, plus the final state for traces.
export function play(seed, bot, delta, reach, mode) {
  assert.ok(ARM[reach] && (bot === 'farmer' || bot === 'plan8'));
  const s = setup(seed, bot, delta, ARM[reach]), i = s.pool.findIndex((g) => g.name === 'Ex Transfer');
  s.pool[i] = setDirection(s.pool[i], mode);
  const cells = [...s.cells.values()], sum = (f) => cells.reduce((v, c) => v + c[f], 0), initial = sum('p');
  const land = createHash('sha256').update(JSON.stringify(cells.map((c) => [c.m0, c.p]))).digest('hex');
  const boards = createHash('sha256'), hands = createHash('sha256'), policy = PLAN[bot] ?? BOTS[bot];
  let moverSeasons = 0;
  for (let t = 0; t < s.cfg.years * s.cfg.seasonsPerYear; t++) {
    startSeason(s); hands.update(JSON.stringify(s.hand.map((g) => g.name)));
    policy(s);
    moverSeasons += s.trees.filter((x) => x.genome.rules.some((r) => r.do.some((d) => d.verb === 'transfer'))).length;
    endSeason(s); boards.update(JSON.stringify(s.trees.map((x) => [x.genome.name, x.x, x.y])));
  }
  const { deathDeposited, deposited, transferred, converted, depleted, nonFinite, peakMc } = s.stats.soil, supply = initial + deposited + deathDeposited, unused = sum('p');
  const row = { seed, bot, delta, reach, mode, seasons: s.season, V: s.vitality, supply, initial, deposited, deathDeposited, converted, transferred, unused, depleted, peakMc,
    residP: unused - (supply - converted), residMc: sum('mc') - (s.cfg.soilK * converted - depleted), nonFinite };
  return { s, row: { ...row, ...diagnose(s), moverSeasons, land, boards: boards.digest('hex'), hands: hands.digest('hex') } };
}
export const simulate = (...a) => play(...a).row;

// Transfers: positive, empty (asked for P, none there), disabled (asked for 0). Where moved P went is judged by whether a converter aims
// at the source or destination at that moment or later. One group = consecutive log entries of one season and wave; transfers apply before conversions in it.
export function diagnose(s) {
  const aimedLast = new Map(), ops = [], net = new Map(); let group = -1, prev = null;
  for (const e of s.chainLog) { const k = `${e.season}|${e.wave}`; if (k !== prev) { group++; prev = k; }
    for (const o of e.soil) { if (o.op === 'convert') { aimedLast.set(o.cell, group); ops.push(o); } else if (o.op === 'transfer') ops.push({ ...o, group }); } }
  const d = { positive: 0, empty: 0, disabled: 0, delivered: 0, diverted: 0, betweenAimed: 0, betweenUnaimed: 0, netMoved: 0, convertAttempts: 0, convertEmpty: 0, unusedNeverAimed: 0 };
  for (const o of ops) {
    if (o.op === 'convert') { d.convertAttempts++; if (!(o.actual > 0)) d.convertEmpty++; continue; }
    if (o.requested === 0) { d.disabled++; continue; }
    if (!(o.actual > 0)) { d.empty++; continue; }
    d.positive++; net.set(o.from, (net.get(o.from) ?? 0) - o.actual); net.set(o.cell, (net.get(o.cell) ?? 0) + o.actual);
    const a = (aimedLast.get(o.from) ?? -1) >= o.group, b = (aimedLast.get(o.cell) ?? -1) >= o.group;
    d[b && !a ? 'delivered' : a && !b ? 'diverted' : a ? 'betweenAimed' : 'betweenUnaimed'] += o.actual;
  }
  d.netMoved = [...net.values()].reduce((v, x) => v + Math.abs(x), 0) / 2;
  for (const c of s.cells.values()) if (!aimedLast.has(`${c.x},${c.y}`)) d.unusedNeverAimed += c.p;
  return d;
}
