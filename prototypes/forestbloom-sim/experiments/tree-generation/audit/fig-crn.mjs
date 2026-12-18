// Section 4: Fig sacrifice revisited with common-seed continuations (K=5), a low-harm sacrifice, and a Fig-aware follower.
// Same contexts as fig-sacrifice.mjs (real farmer hands with Fig). Every branch starts from the same hand and store.
// Legal player options: sacrifice, safe, avoid, skip (leave Fig unplayed), actual (farmer unchanged).
// Followers after the first play: farmer, or aware (farmer, but broadleaf cards never go within range 1 of a living Fig).
// ENGINE=guardtrace node audit/fig-crn.mjs A,B,D 1-30 -> results/audit/fig-crn.jsonl (checkpoint per roster+seed)
import { existsSync, readFileSync, appendFileSync } from 'node:fs';
if (process.env.ENGINE !== 'guardtrace') throw new Error('run with ENGINE=guardtrace');
const { CFG } = await import('../roster.mjs');
const { ROSTERS } = await import('../rosters.mjs');
const root = '../variants/guardtrace/';
const { makeState, canPlace, inRange } = await import(root + 'board.js');
const { startSeason, endSeason, play, nextCost } = await import(root + 'economy.js');
const { BOTS, oldestSeeds } = await import(root + 'bots.js');
const { cloneState } = await import(root + 'agent.js');
const { lifeOf } = await import(root + 'season.js');
const { makeRng } = await import('../../../src/rng.js');
const { sacrificeCell, avoidCell, FIG } = await import('../fig-sacrifice.mjs');
const H = [6, 12, 20], MAXH = 20, K = 5, MAX_CTX = 10, LAST = CFG.years * CFG.seasonsPerYear - MAXH;
const isBroad = (t) => t && t.genome.tags.includes('broadleaf');
const around = (s, c) => inRange(s, c.x, c.y, 1).filter((n) => (n.x !== c.x || n.y !== c.y) && n.tree);
const legal = (s) => [...s.cells.values()].filter((c) => canPlace(s, c.x, c.y));
export function safeCell(s) {
  let top = null, v = 0;
  for (const c of legal(s)) { const b = around(s, c).map((n) => n.tree).filter(isBroad); if (!b.length || b.some((t) => lifeOf(s, t) - t.age > 3)) continue; const a = b.reduce((x, t) => x + t.age, 0); if (a > v) { v = a; top = c; } }
  return top;
}
export function aware(s) {
  for (;;) {
    if (!s.hand.length) return;
    const g = s.hand[0], pay = oldestSeeds(s, nextCost(s) - s.energy); if (!pay) return;
    let cells = legal(s); if (!cells.length) return;
    if (g.tags.includes('broadleaf')) {
      const ok = cells.filter((c) => !around(s, c).some((n) => n.tree.genome.name === FIG));
      if (!ok.length) { s.hand.splice(0, 1); continue; }
      cells = ok;
    }
    if (!s.trees.length) { const m = s.size >> 1, c = cells.find((q) => q.x === m && q.y === m) ?? cells[0]; if (!play(s, { from: 'hand', index: 0, x: c.x, y: c.y, pay }).ok) return; continue; }
    let top = null, v = -1; for (const c of cells) { const n = around(s, c).length; if (n > v) { v = n; top = c; } }
    if (!play(s, { from: 'hand', index: 0, x: top.x, y: top.y, pay }).ok) return;
  }
}
export const FOLLOW = { farmer: BOTS.farmer, aware };
export const tidy = (s) => { s.chainLog = []; s.log = []; s.stats.bornKinds.clear(); for (const t of s.trees) if (t.genome.name.length > 40) t.genome.name = 'hybrid'; for (const it of s.store) if (it.genome.name.length > 40) it.genome.name = 'hybrid'; };
const figAt = (cellOf) => (s) => { const h = s.hand.findIndex((g) => g.name === FIG), c = cellOf(s); return h >= 0 && c ? play(s, { from: 'hand', index: h, x: c.x, y: c.y }).ok : false; };
export const FIRST = { actual: () => true, sacrifice: figAt(sacrificeCell), safe: figAt(safeCell), avoid: figAt(avoidCell), skip: (s) => { s.hand = s.hand.filter((g) => g.name !== FIG); return true; } };
export function rollout(s0, first, follow, cs) {
  const s = cloneState(s0), v0 = s.vitality, tr0 = { ...(s.stats.trace ?? {}) };
  if (first(s) === false) return null;
  follow(s); tidy(s); endSeason(s); tidy(s); s.rng = makeRng(cs);
  const at = {}; let guard = false;
  for (let k = 1; k <= MAXH; k++) { if (H.includes(k)) at[k] = s.vitality - v0; if (k === MAXH) break; startSeason(s); follow(s); tidy(s); endSeason(s); tidy(s); if (s.stats.runaway) { guard = true; break; } }
  const tr = s.stats.trace ?? {}, d = (k) => (tr[k] ?? 0) - (tr0[k] ?? 0);
  return { at, guard, youngKills: d('removed-blight'), oldKills: d('removed'), spread: d('spread') };
}
const isMain = import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}`;
if (isMain) {
  const names = process.argv[2].split(','), [lo, hi] = process.argv[3].split('-').map(Number);
  const out = new URL(`../results/audit/${process.env.OUT ?? 'fig-crn'}.jsonl`, import.meta.url);
  const done = new Set(existsSync(out) ? readFileSync(out, 'utf8').trim().split('\n').filter(Boolean).map((l) => { const j = JSON.parse(l); return `${j.roster}|${j.seed}`; }) : []);
  for (const r of names) for (let seed = lo; seed <= hi; seed++) {
    if (done.has(`${r}|${seed}`)) continue;
    const t0 = Date.now(), probe = makeState(seed, { ...CFG }); probe.pool = ROSTERS[r]();
    const el = [];
    for (let i = 0; i < LAST; i++) { startSeason(probe); if (probe.hand.some((g) => g.name === FIG)) el.push(i); BOTS.farmer(probe); tidy(probe); endSeason(probe); tidy(probe); if (probe.stats.runaway) break; }
    const pick = el.length <= MAX_CTX ? el : Array.from({ length: MAX_CTX }, (_, k) => el[Math.floor((k * el.length) / MAX_CTX)]);
    const s = makeState(seed, { ...CFG }); s.pool = ROSTERS[r]();
    const ctx = [];
    for (let i = 0; i < LAST && ctx.length < pick.length; i++) {
      startSeason(s);
      if (pick.includes(i)) {
        const res = {};
        for (const [fn, fo] of Object.entries(FOLLOW)) for (const [b, f] of Object.entries(FIRST)) { const runs = Array.from({ length: K }, (_, k) => rollout(s, f, fo, seed * 100000 + i * 100 + k)); res[`${fn}:${b}`] = runs[0] ? runs : null; }
        ctx.push({ season: i, hand: s.hand.map((g) => g.name), store: s.store.length, energy: s.energy, trees: s.trees.length, legal: legal(s).length, res });
      }
      BOTS.farmer(s); tidy(s); endSeason(s); tidy(s); if (s.stats.runaway) break;
    }
    appendFileSync(out, JSON.stringify({ roster: r, seed, contexts: ctx }) + '\n');
    console.error(new Date().toISOString().slice(11, 19), r, seed, 'contexts', ctx.length, `${Date.now() - t0} ms`);
  }
  console.error('all done');
}
