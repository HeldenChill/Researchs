// Fig study checks: node --test fig-check.mjs  (sets ENGINE=guardtrace itself; separate process from check.mjs).
process.env.ENGINE = 'guardtrace';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
const { makeVariant } = await import('./make-variant.mjs');
if (!existsSync(new URL('./variants/guardtrace/waves.js', import.meta.url))) makeVariant('guardtrace');
const { tracedGame, firstDivergence, FIG } = await import('./fig-study.mjs');
const { ROSTERS, withoutIndex } = await import('./rosters.mjs');
const { sacrificeCell, avoidCell } = await import('./fig-sacrifice.mjs');

test('slot preservation: Fig replaced in place, size, order and every other tree unchanged', () => {
  for (const r of ['A', 'B', 'D']) {
    const full = ROSTERS[r](), i = full.findIndex((t) => t.name === FIG), w = withoutIndex(full, i);
    assert.equal(i, 6, r);
    assert.equal(w.length, full.length);
    w.forEach((t, j) => (j === i ? assert.equal(t.name, 'InertLOO') : assert.deepEqual(t, full[j])));
  }
});

test('guardtrace engine reproduces loo.json Vitality (guard engine) exactly', () => {
  const loo = JSON.parse(readFileSync(new URL('./results/loo.json', import.meta.url), 'utf8'));
  // perSeedVitality order: network, farmer, saver, spreader x seeds 1-30 (saver and spreader share the letter s).
  const pv = loo.rosters.A.full.perSeedVitality, bots = ['network', 'farmer', 'saver', 'spreader'];
  for (const [b, seed] of [['farmer', 18], ['spreader', 3], ['network', 26]]) {
    const exp = pv[bots.indexOf(b) * 30 + seed - 1];
    assert.equal(exp[1], seed);
    const g = tracedGame(seed, ROSTERS.A(), b);
    assert.equal(Math.round(g.vitality), exp[2], `${b} ${seed}`);
    assert.equal(g.end !== 'complete' ? 1 : 0, exp[3], `${b} ${seed} truncation flag`);
  }
});

test('pairing: same RNG state, hands and board until the first divergence; divergence found', () => {
  const full = ROSTERS.A(), f = tracedGame(18, full, 'farmer'), n = tracedGame(18, withoutIndex(full, 6), 'farmer');
  const d = firstDivergence(f, n);
  assert.deepEqual(d && { season: d.season, kind: d.kind }, { season: 3, kind: 'board or vitality' });
  for (let i = 0; i < d.season; i++) for (const k of ['rng', 'vit', 'trees', 'snags']) assert.equal(f.rows[i][k], n.rows[i][k], `season ${i} ${k}`);
  for (let i = 0; i <= d.season; i++) assert.deepEqual(f.rows[i].hand, n.rows[i].hand);
  assert.equal(firstDivergence(f, f), null);
});

test('truncation accounting: guard games end early and are labelled; complete games run 80 seasons', () => {
  const g = tracedGame(7, withoutIndex(ROSTERS.A(), 6), 'network'); // guard hit in the study run
  assert.equal(g.end, 'guard');
  assert.ok(g.seasons < 80);
  const c = tracedGame(18, ROSTERS.A(), 'farmer');
  assert.equal(c.end, 'complete');
  assert.equal(c.seasons, 80);
});

test('study file reproduces the historical Fig ratios when present', { skip: !existsSync(new URL('./results/fig/summary.json', import.meta.url)) }, () => {
  const s = JSON.parse(readFileSync(new URL('./results/fig/summary.json', import.meta.url), 'utf8'));
  for (const r of ['A', 'B', 'D']) assert.ok(Math.abs(s[r].ratioReproduced - s[r].ratioHistorical) < 1e-9, r);
  for (const r of ['A', 'B', 'D']) assert.equal(s[r].pairs.length, 120, r);
});

test('decision cells: sacrifice touches a living broadleaf, avoid touches none', async () => {
  const { makeState } = await import('./variants/guardtrace/board.js');
  const { startSeason, endSeason } = await import('./variants/guardtrace/economy.js');
  const { BOTS } = await import('./variants/guardtrace/bots.js');
  const { CFG } = await import('./roster.mjs');
  const { inRange } = await import('./variants/guardtrace/board.js');
  const s = makeState(18, { ...CFG }); s.pool = ROSTERS.A();
  let checked = 0;
  const near = (c) => inRange(s, c.x, c.y, 1).filter((n) => (n.x !== c.x || n.y !== c.y) && n.tree?.genome.tags.includes('broadleaf'));
  for (let i = 0; i < 40; i++) {
    startSeason(s);
    const sc = sacrificeCell(s), av = avoidCell(s);
    if (sc) { assert.ok(near(sc).length > 0); checked++; }
    if (av) assert.equal(near(av).length, 0);
    BOTS.farmer(s); s.chainLog = []; endSeason(s); s.chainLog = [];
  }
  assert.ok(checked > 0);
});
