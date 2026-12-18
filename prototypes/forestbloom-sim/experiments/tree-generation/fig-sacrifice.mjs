// Fig decision replay (handoff 2026-12-18 section 1, Q1). Real farmer games; at seasons where Strangler Fig is in the
// dealt hand, branch from the same cloned state (same RNG state) into legal plays, then follow farmer.
//   actual   : farmer unchanged (plays hand order on the most-neighbour cell).
//   sacrifice: Fig first, on the legal cell with the most living broadleaf trees in range 1 (Fig will remove one).
//   avoid    : Fig first, on a legal cell with no broadleaf tree in range 1 (most other neighbours). Ineligible if none.
//   skip     : Fig taken out of the hand, farmer plays the other cards.
// Diagnostics, labelled, not player actions: forcedKill = skip + remove the youngest broadleaf next to the farmer cell
// (young removal makes a blight snag); clearBlight = skip + delete every blight snag at the branch point.
// ENGINE=guardtrace node --max-old-space-size=8192 fig-sacrifice.mjs [A,B,D] [1-30]  -> results/fig/sacrifice.jsonl
import { existsSync, readFileSync, appendFileSync, mkdirSync } from 'node:fs';
if (process.env.ENGINE !== 'guardtrace') throw new Error('run with ENGINE=guardtrace');
const { CFG } = await import('./roster.mjs');
const { ROSTERS } = await import('./rosters.mjs');
const root = './variants/guardtrace/';
const { makeState, canPlace, inRange } = await import(root + 'board.js');
const { startSeason, endSeason, play } = await import(root + 'economy.js');
const { BOTS } = await import(root + 'bots.js');
const { cloneState } = await import(root + 'agent.js');
const { killTree } = await import(root + 'season.js');

export const FIG = 'Strangler Fig';
export const HORIZONS = [6, 12, 20];
const MAX_CTX = 10, LAST = CFG.years * CFG.seasonsPerYear - Math.max(...HORIZONS);
const broad = (c) => c.tree && c.tree.alive && c.tree.genome.tags.includes('broadleaf');
const legal = (s) => [...s.cells.values()].filter((c) => canPlace(s, c.x, c.y));
const around = (s, c) => inRange(s, c.x, c.y, 1).filter((n) => n.x !== c.x || n.y !== c.y);
function bestBy(cells, f) { let b = null, v = -Infinity; for (const c of cells) { const x = f(c); if (x > v) { v = x; b = c; } } return b; }
export const sacrificeCell = (s) => { const c = bestBy(legal(s), (c) => around(s, c).filter(broad).length * 100 + around(s, c).filter((n) => n.tree).length); return c && around(s, c).some(broad) ? c : null; };
export const avoidCell = (s) => bestBy(legal(s).filter((c) => !around(s, c).some(broad)), (c) => around(s, c).filter((n) => n.tree).length);
const tidy = (s) => { s.chainLog = []; s.log = []; s.stats.bornKinds.clear(); for (const t of s.trees) if (t.genome.name.length > 40) t.genome.name = 'hybrid'; for (const it of s.store) if (it.genome.name.length > 40) it.genome.name = 'hybrid'; };

// Finish the current season with `first` (or none), then farmer for the max horizon. Returns Vitality gained at each horizon.
function rollout(s0, first) {
  const s = cloneState(s0), v0 = s.vitality, t0 = Date.now();
  const tr0 = JSON.stringify(s.stats.trace ?? {});
  if (first && first(s) === false) return null;
  BOTS.farmer(s); tidy(s); endSeason(s); tidy(s);
  const at = {}, blight = [];
  let guard = false;
  for (let k = 1; k <= Math.max(...HORIZONS); k++) {
    if (HORIZONS.includes(k)) at[k] = s.vitality - v0;
    blight.push([...s.cells.values()].filter((c) => c.snag?.blight).length);
    if (k === Math.max(...HORIZONS)) break;
    startSeason(s); BOTS.farmer(s); tidy(s); endSeason(s); tidy(s);
    if (s.stats.runaway || Date.now() - t0 > 30000) { guard = true; break; }
  }
  const tr = s.stats.trace ?? {}, before = JSON.parse(tr0);
  const d = (k) => (tr[k] ?? 0) - (before[k] ?? 0);
  return { at, guard, trees: s.trees.length, blightMean: blight.reduce((a, b) => a + b, 0) / blight.length, spread: d('spread'), removedBlight: d('removed-blight'), age: d('age') };
}

const figFirst = (cellOf) => (s) => {
  const h = s.hand.findIndex((g) => g.name === FIG), c = cellOf(s);
  if (h < 0 || !c) return false;
  return play(s, { from: 'hand', index: h, x: c.x, y: c.y }).ok;
};
const dropFig = (s) => { s.hand = s.hand.filter((g) => g.name !== FIG); };
const BRANCHES = {
  actual: null,
  sacrifice: figFirst(sacrificeCell),
  avoid: figFirst(avoidCell),
  skip: dropFig,
  diagForcedKill: (s) => {
    dropFig(s);
    const c = bestBy(legal(s), (c) => around(s, c).filter((n) => n.tree).length);
    const young = c && around(s, c).filter(broad).map((n) => n.tree).filter((t) => t.age < t.genome.lifespan - s.cfg.oldAgeMargin).sort((a, b) => a.age - b.age)[0];
    if (!young) return false;
    killTree(s, young, 'removed');
  },
  diagClearBlight: (s) => { dropFig(s); let n = 0; for (const c of s.cells.values()) if (c.snag?.blight) { c.snag = null; n++; } if (!n) return false; },
};

const isMain = import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}`;
if (isMain) {
  const names = (process.argv[2] ?? 'A,B,D').split(',');
  const [lo, hi] = (process.argv[3] ?? '1-30').split('-').map(Number);
  mkdirSync('results/fig', { recursive: true });
  const out = 'results/fig/sacrifice.jsonl';
  const done = new Set(existsSync(out) ? readFileSync(out, 'utf8').trim().split('\n').filter(Boolean).map((l) => { const j = JSON.parse(l); return `${j.roster}|${j.seed}`; }) : []);
  const log = (...a) => console.error(new Date().toISOString().slice(11, 19), ...a);
  for (const r of names) for (let seed = lo; seed <= hi; seed++) {
    if (done.has(`${r}|${seed}`)) continue;
    const s = makeState(seed, { ...CFG }); s.pool = ROSTERS[r]();
    const eligible = [];
    // Pass 1: find seasons with Fig in the real hand (the farmer game itself does not depend on branching).
    const probe = makeState(seed, { ...CFG }); probe.pool = ROSTERS[r]();
    for (let i = 0; i < LAST; i++) { startSeason(probe); if (probe.hand.some((g) => g.name === FIG)) eligible.push(i); BOTS.farmer(probe); tidy(probe); endSeason(probe); tidy(probe); if (probe.stats.runaway) break; }
    // Up to MAX_CTX contexts, evenly spaced over the eligible seasons (fixed rule, set before results).
    const pick = eligible.length <= MAX_CTX ? eligible : Array.from({ length: MAX_CTX }, (_, k) => eligible[Math.floor((k * eligible.length) / MAX_CTX)]);
    const ctx = [];
    for (let i = 0; i < LAST && ctx.length < pick.length; i++) {
      startSeason(s);
      if (pick.includes(i)) {
        const res = {};
        for (const [b, f] of Object.entries(BRANCHES)) res[b] = rollout(s, f);
        const figPos = s.hand.findIndex((g) => g.name === FIG);
        ctx.push({ season: i, hand: s.hand.map((g) => g.name), figPos, trees: s.trees.length, broadleaf: s.trees.filter((t) => t.genome.tags.includes('broadleaf')).length,
          blight: [...s.cells.values()].filter((c) => c.snag?.blight).length, legal: legal(s).length, hasAvoid: !!avoidCell(s), hasSacrifice: !!sacrificeCell(s), res });
      }
      BOTS.farmer(s); tidy(s); endSeason(s); tidy(s);
      if (s.stats.runaway) break;
    }
    appendFileSync(out, JSON.stringify({ roster: r, seed, eligibleSeasons: eligible.length, contexts: ctx }) + '\n');
    log(r, seed, 'eligible', eligible.length, 'contexts', ctx.length);
  }
  log('all done');
}
