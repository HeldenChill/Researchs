// Fig study (handoff 2026-12-18 section 1). Paired games: roster with Strangler Fig vs the same roster with Fig
// replaced by Inert in its original slot. Same seed, roster order, budget, initial RNG state, bot and guard.
// ENGINE=guardtrace node --max-old-space-size=8192 fig-study.mjs [A,B,D] [seeds 1-30]
// guardtrace = the loo.json guard engine plus counters (make-variant.mjs). Checkpoint: results/fig/games.jsonl (resume).
import { existsSync, mkdirSync, readFileSync, appendFileSync } from 'node:fs';
if (process.env.ENGINE !== 'guardtrace') throw new Error('run with ENGINE=guardtrace');
const { CFG, PLAY_BOTS } = await import('./roster.mjs');
const { ROSTERS, withoutIndex } = await import('./rosters.mjs');
const root = './variants/guardtrace/';
const { makeState } = await import(root + 'board.js');
const { startSeason, endSeason } = await import(root + 'economy.js');
const { BOTS } = await import(root + 'bots.js');

export const FIG = 'Strangler Fig';
const base = (n) => (n.includes(' x ') || n.startsWith('hybrid') ? 'hybrid' : n);
const bump = (o, k, x = 1) => { o[k] = (o[k] ?? 0) + x; };

// One game with a per-season trace. timeoutMs mirrors roster.mjs playGame (30 s wall clock, recorded separately).
export function tracedGame(seed, pool, botName, { timeoutMs = 30000, seasons = CFG.years * CFG.seasonsPerYear } = {}) {
  const s = makeState(seed, { ...CFG });
  s.pool = structuredClone(pool);
  const slot = new Map(pool.map((t, i) => [t.name, i]));
  const bot = BOTS[botName];
  const rows = [], gain = {}, planted = {}, inHand = {};
  const t0 = Date.now();
  let end = 'complete';
  const fold = (row) => {
    for (const e of s.chainLog) if (e.gained) { const k = base(e.name); bump(gain, k, e.gained); if (k === FIG) row.figGain += e.gained; }
    for (const t of s.trees) if (t.genome.name.length > 40) t.genome.name = 'hybrid';
    for (const it of s.store) if (it.genome.name.length > 40) it.genome.name = 'hybrid';
    s.chainLog = []; s.log = []; s.stats.bornKinds.clear();
  };
  for (let i = 0; i < seasons; i++) {
    const rngBefore = s.rng.state();
    startSeason(s);
    const hand = s.hand.map((g) => slot.get(g.name) ?? -1);
    for (const g of s.hand) bump(inHand, base(g.name));
    const v0 = s.vitality, before = s.nextId;
    const row = { i, rng: rngBefore, hand, figGain: 0 };
    bot(s);
    row.played = s.trees.filter((t) => t.id >= before).map((t) => slot.get(t.genome.name) ?? -1);
    for (const t of s.trees) if (t.id >= before) bump(planted, base(t.genome.name));
    fold(row);
    endSeason(s);
    fold(row);
    const cells = [...s.cells.values()];
    Object.assign(row, { gain: s.vitality - v0, vit: s.vitality, trees: s.trees.length, snags: cells.filter((c) => c.snag).length,
      blight: cells.filter((c) => c.snag?.blight).length, births: s.stats.births, soil: cells.reduce((a, c) => a + c.soil, 0),
      figs: s.trees.filter((t) => t.genome.name === FIG).length, rngAfter: s.rng.state(),
      figKills: s.stats.trace?.removedBy?.[FIG] ?? 0, spread: s.stats.trace?.spread ?? 0, ageDeaths: s.stats.trace?.age ?? 0 });
    rows.push(row);
    if (s.stats.runaway) { end = 'guard'; break; }
    if (Date.now() - t0 > timeoutMs) { end = 'timeout'; break; }
  }
  return { seed, bot: botName, end, seasons: rows.length, vitality: s.vitality, gain, planted, inHand, trace: s.stats.trace ?? {}, rows, ms: Date.now() - t0 };
}

// First season where the two arms differ. Draw drift = same RNG state, different slots; rng = RNG state differs.
// Fig and Inert share a slot index, so the hands match until play differs.
export function firstDivergence(a, b) {
  for (let i = 0; i < Math.min(a.rows.length, b.rows.length); i++) {
    const x = a.rows[i], y = b.rows[i];
    if (x.rng !== y.rng) return { season: i, kind: 'rng state at season start' };
    if (x.hand.join() !== y.hand.join()) return { season: i, kind: 'draw' };
    if (x.played.join() !== y.played.join()) return { season: i, kind: 'play' };
    if (x.vit !== y.vit || x.trees !== y.trees || x.snags !== y.snags) return { season: i, kind: 'board or vitality', figGain: x.figGain };
  }
  return null;
}

const isMain = import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}`;
if (isMain) {
  const names = (process.argv[2] ?? 'A,B,D').split(',');
  const [lo, hi] = (process.argv[3] ?? '1-30').split('-').map(Number);
  const seeds = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  mkdirSync('results/fig', { recursive: true });
  const out = 'results/fig/games.jsonl';
  const done = new Set(existsSync(out) ? readFileSync(out, 'utf8').trim().split('\n').filter(Boolean).map((l) => { const j = JSON.parse(l); return `${j.roster}|${j.arm}|${j.bot}|${j.seed}`; }) : []);
  const log = (...a) => console.error(new Date().toISOString().slice(11, 19), ...a);
  let n = 0;
  for (const r of names) {
    const full = ROSTERS[r]();
    const fi = full.findIndex((t) => t.name === FIG);
    const arms = { fig: full, inert: withoutIndex(full, fi) };
    for (const bot of PLAY_BOTS) for (const seed of seeds) for (const [arm, pool] of Object.entries(arms)) {
      const k = `${r}|${arm}|${bot}|${seed}`;
      if (done.has(k)) continue;
      const g = tracedGame(seed, pool, bot);
      appendFileSync(out, JSON.stringify({ roster: r, arm, figSlot: fi, ...g }) + '\n');
      if (++n % 20 === 0 || g.end !== 'complete') log(k, g.end, Math.round(g.vitality), `${g.ms} ms`);
    }
    log(r, 'done');
  }
  log('all done');
}
