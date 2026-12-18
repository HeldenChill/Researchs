// Decision study (handoff 2026-12-18 section 2; R3, R5). Observed opportunities only: real dealt hands and real store
// seeds from a base farmer game. No injected cards (the old F6 probe stays in metrics.mjs, labelled probe).
// At each sampled context the state is cloned (same RNG state) and one decision is applied:
//   skip            : no placement this season.
//   card c at cell x: one placement (hand card or the oldest available store seed), no other placement this season.
// Then the season ends and farmer plays on. Vitality gained (cumulative) after 6, 12, 20 seasons, peak single-season gain
// inside each window, and the immediate gain of the placement chain are kept separately.
// Cells per card: cluster (most neighbours), spread (farthest from trees and snags), plus up to 4 random legal cells drawn
// from a separate RNG (seed*1000+season), never from the game RNG.
// ENGINE=guardtrace node --max-old-space-size=8192 decisions.mjs F2r3 101-120 [tag]  -> results/decisions/<roster>-<tag>.jsonl
import { existsSync, readFileSync, appendFileSync, mkdirSync } from 'node:fs';
if (process.env.ENGINE !== 'guardtrace') throw new Error('run with ENGINE=guardtrace');
const { CFG } = await import('./roster.mjs');
const { STUDY: ROSTERS } = await import('./rosters.mjs');
const root = './variants/guardtrace/';
const { makeState, canPlace, inRange } = await import(root + 'board.js');
const { startSeason, endSeason, play, availableSeeds, nextCost } = await import(root + 'economy.js');
const { BOTS } = await import(root + 'bots.js');
const { cloneState } = await import(root + 'agent.js');
const { makeRng } = await import('../../src/rng.js');

export const HORIZONS = [6, 12, 20];
export const CTX = 10, LAST = 59, RANDOM_CELLS = 4, ROLL_MS = 15000;
const legal = (s) => [...s.cells.values()].filter((c) => canPlace(s, c.x, c.y));
const dist = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
export function clusterCell(s) {
  const cells = legal(s); if (!cells.length) return null;
  if (!s.trees.length) { const m = s.size >> 1; return canPlace(s, m, m) ? s.cells.get(`${m},${m}`) : cells[0]; }
  let top = null, ts = -1;
  for (const c of cells) { const v = inRange(s, c.x, c.y, 1).filter((n) => n.tree).length; if (v > ts) { top = c; ts = v; } }
  return top;
}
export function spreadCell(s) {
  const cells = legal(s); if (!cells.length) return null;
  const occ = [...s.cells.values()].filter((o) => o.tree || o.snag);
  if (!occ.length) return clusterCell(s);
  let top = null, bd = -1;
  for (const c of cells) { const d = Math.min(...occ.map((o) => dist(o, c))); if (d > bd) { bd = d; top = c; } }
  return top;
}
export const tidy = (s) => { s.chainLog = []; s.log = []; s.stats.bornKinds.clear(); for (const t of s.trees) if (t.genome.name.length > 40) t.genome.name = 'hybrid'; for (const it of s.store) if (it.genome.name.length > 40) it.genome.name = 'hybrid'; };
const kind = (n) => (n.includes(' x ') || n.startsWith('hybrid') ? 'hybrid' : n);

// contSeed: after the decision season the game RNG is replaced by makeRng(contSeed), identical for every option of the
// context (common random numbers). Without it the options keep the game RNG, and any difference in RNG use drifts draws.
export const K = +(process.env.CRN_K ?? 0);
export function rollout(s0, move, contSeed = null) {
  const s = cloneState(s0), v0 = s.vitality, t0 = Date.now();
  if (move && !play(s, move).ok) return null;
  const immediate = s.vitality - v0;
  tidy(s); endSeason(s); tidy(s);
  if (contSeed !== null) s.rng = makeRng(contSeed);
  const at = {}, peak = {};
  let best = s.vitality - v0, prev = s.vitality, end = 'complete';
  for (let k = 1; k <= HORIZONS.at(-1); k++) {
    if (HORIZONS.includes(k)) { at[k] = s.vitality - v0; peak[k] = best; }
    if (k === HORIZONS.at(-1)) break;
    startSeason(s); BOTS.farmer(s); tidy(s); endSeason(s); tidy(s);
    best = Math.max(best, s.vitality - prev); prev = s.vitality;
    if (s.stats.runaway) { end = 'guard'; break; }
    if (Date.now() - t0 > ROLL_MS) { end = 'timeout'; break; }
  }
  return { immediate, at, peak, end, trees: s.trees.length };
}

export function contextSeasons(seed, pool) {
  // Pass 1: eligible seasons of the base farmer game (hand or store card, and a legal cell). Fixed even spacing after.
  const s = makeState(seed, { ...CFG }); s.pool = structuredClone(pool);
  const el = [];
  for (let i = 0; i <= LAST; i++) {
    startSeason(s);
    if ((s.hand.length || availableSeeds(s).length) && legal(s).length) el.push(i);
    BOTS.farmer(s); tidy(s); endSeason(s); tidy(s);
    if (s.stats.runaway) return { eligible: el, picked: el.filter((x) => x < i).length ? spaced(el) : [], truncatedAt: i };
  }
  return { eligible: el, picked: spaced(el), truncatedAt: null };
}
const spaced = (el) => (el.length <= CTX ? el : Array.from({ length: CTX }, (_, k) => el[Math.floor((k * el.length) / CTX)]));

export function sampleSeed(seed, pool) {
  const { eligible, picked, truncatedAt } = contextSeasons(seed, pool);
  const s = makeState(seed, { ...CFG }); s.pool = structuredClone(pool);
  const contexts = [];
  for (let i = 0; i <= LAST && contexts.length < picked.length; i++) {
    startSeason(s);
    if (picked.includes(i)) {
      const cells = legal(s), rng = makeRng(seed * 1000 + i);
      const named = [['cluster', clusterCell(s)], ['spread', spreadCell(s)], ...rng.shuffle(cells).slice(0, RANDOM_CELLS).map((c) => ['random', c])];
      const uniq = []; for (const [tag, c] of named) if (c && !uniq.some((u) => u.c === c)) uniq.push({ tag, c }); else if (c) uniq.find((u) => u.c === c).tag += '+' + tag;
      const cards = [];
      s.hand.forEach((g, index) => { if (!cards.some((x) => x.name === g.name)) cards.push({ name: g.name, src: 'hand', move: { from: 'hand', index } }); });
      const st = availableSeeds(s)[0];
      if (st) cards.push({ name: kind(st.genome.name), src: 'store', move: { from: 'store', id: st.id } });
      // K = 0: one rollout on the game RNG (res). K > 0: K common-random-number rollouts (runs), no game-RNG rollout.
      const eval_ = (mv) => (K ? { runs: Array.from({ length: K }, (_, k) => rollout(s, mv, seed * 100000 + i * 100 + k)) } : { res: rollout(s, mv) });
      const options = [{ card: null, ...eval_(null) }];
      for (const cd of cards) for (const u of uniq) options.push({ card: cd.name, src: cd.src, cell: u.tag, x: u.c.x, y: u.c.y, ...eval_({ ...cd.move, x: u.c.x, y: u.c.y }) });
      contexts.push({ season: i, hand: s.hand.map((g) => kind(g.name)), store: availableSeeds(s).length, cost: nextCost(s), energy: s.energy, legal: cells.length,
        trees: s.trees.length, snags: [...s.cells.values()].filter((c) => c.snag).length, vitality: s.vitality, options });
    }
    BOTS.farmer(s); tidy(s); endSeason(s); tidy(s);
    if (s.stats.runaway) break;
  }
  return { seed, eligible: eligible.length, truncatedAt, contexts };
}

const isMain = import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}`;
if (isMain) {
  const names = process.argv[2].split(',');
  const [lo, hi] = process.argv[3].split('-').map(Number);
  const tag = process.argv[4] ?? `${lo}-${hi}`;
  mkdirSync('results/decisions', { recursive: true });
  const log = (...a) => console.error(new Date().toISOString().slice(11, 19), ...a);
  for (const r of names) {
    const out = `results/decisions/${r}-${tag}.jsonl`;
    const done = new Set(existsSync(out) ? readFileSync(out, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l).seed) : []);
    const pool = ROSTERS[r]();
    for (let seed = lo; seed <= hi; seed++) {
      if (done.has(seed)) continue;
      const t0 = Date.now();
      const row = sampleSeed(seed, pool);
      appendFileSync(out, JSON.stringify({ roster: r, ...row }) + '\n');
      log(r, seed, 'contexts', row.contexts.length, 'options', row.contexts.reduce((a, c) => a + c.options.length, 0), `${Math.round((Date.now() - t0) / 1000)} s`);
    }
  }
  log('all done');
}
