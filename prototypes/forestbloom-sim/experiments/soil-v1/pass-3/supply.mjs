import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { makeState } from '../../../src/board.js';
import { startSeason, endSeason } from '../../../src/economy.js';
import { ECONOMY_CFG } from '../../../src/economy-run.js';
import { BOTS } from '../../../src/bots.js';
import { EXAMPLES } from '../../../src/soil-examples.js';
import { PLAN } from '../pass-2/games.mjs';

export function setup(seed, bot, delta, arm) {
  const s = makeState(seed, { ...ECONOMY_CFG, scoring: 'd', soilModel: 'v1', soilChargeCaptured: true,
    years: bot === 'plan8' ? 10 : 20, soilDelta: delta });
  const examples = structuredClone(EXAMPLES);
  const card = name => examples.find(g => g.name === name).rules[0];
  card('Ex Deposit').do[0].amount = 1;
  card('Ex Transfer').do[0].amount = 2;
  if (arm === 'half' || arm === 'both') {
    s.cfg.soilLegacy = 2;
    for (const g of examples) g.legacy = 2;
  }
  if (['wide', 'both', 'budget', 'convertOnly'].includes(arm)) {
    card('Ex Convert').reach = { parts: [{ range: 0 }, { range: 1, shape: 'square' }] };
  }
  if (['wide', 'both', 'budget', 'moveOnly'].includes(arm)) {
    card('Ex Transfer').reach = { range: 1, shape: 'square' };
  }
  if (arm === 'budget') {
    // Same maximum per activation on an interior cell, before stock limits.
    card('Ex Convert').do[0].amount = 5 / 9;
    card('Ex Transfer').do[0].amount = 1;
  }
  s.pool.push(...examples);
  s.seedOf = seed;
  s.picks = [];
  return s;
}

export function simulate(seed, bot, delta, arm) {
  const s = setup(seed, bot, delta, arm);
  const cells = [...s.cells.values()];
  const sum = field => cells.reduce((v, c) => v + c[field], 0);
  const initial = sum('p');
  const boards = createHash('sha256'), hands = createHash('sha256');
  const policy = PLAN[bot] ?? BOTS[bot];
  for (let t = 0; t < s.cfg.years * s.cfg.seasonsPerYear; t++) {
    startSeason(s);
    hands.update(JSON.stringify(s.hand.map(g => g.name)));
    policy(s);
    endSeason(s);
    boards.update(JSON.stringify(s.trees.map(t => [t.genome.name, t.x, t.y])));
  }
  const { deathDeposited, deposited, transferred, converted, depleted, nonFinite, peakMc } = s.stats.soil;
  const supply = initial + deposited + deathDeposited, unused = sum('p');
  const residP = unused - (supply - converted), residMc = sum('mc') - (s.cfg.soilK * converted - depleted);
  assert.ok(!nonFinite && Number.isFinite(s.vitality) && Math.abs(residP) < 1e-6 && Math.abs(residMc) < 1e-6);
  const aimed = new Set(), cultivated = new Set();
  let attempts = 0, empty = 0;
  for (const e of s.chainLog) for (const o of e.soil) if (o.op === 'convert') {
    aimed.add(o.cell);
    attempts++;
    if (o.actual > 0) cultivated.add(o.cell);
    else empty++;
  }
  const unusedNeverAimed = cells.reduce((a, c) => a + (aimed.has(c.x + ',' + c.y) ? 0 : c.p), 0);
  return { seed, bot, delta, arm, seasons: s.season, V: s.vitality, supply, initial, deposited, deathDeposited,
    converted, transferred, unused, unusedNeverAimed, depleted, peakMc, aimed: aimed.size, cultivated: cultivated.size,
    attempts, empty, residP, residMc, boards: boards.digest('hex'), hands: hands.digest('hex') };
}
