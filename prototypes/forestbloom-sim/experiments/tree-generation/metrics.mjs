// Phase 4 objective metrics. Each is a hypothesis, defined here before any optimization (README section 9).
//   F1 productivity    : geometric-mean Vitality vs original A, 4 bots, same seeds.
//   F2 contributors    : effective number of Vitality contributors, exp(Shannon) over tree kinds (hybrids one kind).
//   F3 resilience      : min over trees of retained Vitality when that tree becomes Inert (vs the roster itself).
//   F4 interactions    : effective number of (tree kind, trigger event) pairs among fires, exp(Shannon).
//   F5 strategies      : specialist bots (one per tree, prefers planting it). Viable = geometric mean >= 0.8 x best specialist
//                        AND it really builds differently (its tree's planted share >= 1.5x that under the plain farmer).
//   F6 value inversion : matched counterfactual rollouts of player placement choices; fraction of (tree, choice) pairs
//                        whose better option flips sign across reachable contexts (2 x min(p+, p-)), mean over pairs.
// Floor for F2-F6: F1 >= 0.25, else the roster scores 0 (blocks "everyone equally useless").
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { evaluate, relScore, ENGINE, CFG, INERT, ORIGINAL, effective } from './roster.mjs';

const root = ENGINE === 'src' ? '../../src/' : `./variants/${ENGINE}/`;
const { makeState, canPlace, inRange } = await import(root + 'board.js');
const { startSeason, endSeason, play, availableSeeds, nextCost } = await import(root + 'economy.js');
const { BOTS, oldestSeeds } = await import(root + 'bots.js');
const { cloneState } = await import(root + 'agent.js');

export const FLOOR = 0.25;
const CACHE = new URL('./results/cache/', import.meta.url);
const cached = (tag, key, f) => {
  const file = new URL(`${tag}-${createHash('sha1').update(JSON.stringify([ENGINE, key])).digest('hex').slice(0, 16)}.json`, CACHE);
  if (existsSync(file)) return JSON.parse(readFileSync(file, 'utf8'));
  const v = f(); writeFileSync(file, JSON.stringify(v)); return v;
};
const baseA = new Map();
const baseOf = (opt) => { const k = opt.seeds.join(); if (!baseA.has(k)) baseA.set(k, evaluate(ORIGINAL(), opt)); return baseA.get(k); };

export function cheap(pool, opt) {
  const ev = evaluate(pool, opt);
  return { ev, F1: relScore(ev, baseOf(opt)), F2: ev.effective, F4: effective(ev.pairs ?? {}) };
}

export function resilience(pool, opt) {
  const full = evaluate(pool, opt);
  const r = pool.map((t, i) => ({ tree: t.name, retained: relScore(evaluate(pool.map((u, j) => (j === i ? { ...INERT(), name: 'InertLOO' } : u)), opt), full) }));
  return { F3: Math.min(...r.map((x) => x.retained)), loo: r };
}

// ---- Specialist bots (experiment only): farmer cell rule, card rule "plant my tree first" ----
const legal = (s) => [...s.cells.values()].filter((c) => canPlace(s, c.x, c.y));
function farmerCell(s) {
  const cells = legal(s);
  if (!cells.length) return null;
  if (!s.trees.length) { const m = s.size >> 1; return canPlace(s, m, m) ? s.cells.get(`${m},${m}`) : cells[0]; }
  let top = null, ts = -1;
  for (const c of cells) { const v = inRange(s, c.x, c.y, 1).filter((n) => n.tree).length; if (v > ts) { top = c; ts = v; } }
  return top;
}
export function specialist(fav) {
  const card = (s) => {
    const h = s.hand.findIndex((g) => g.name === fav);
    if (h >= 0) return { from: 'hand', index: h };
    const st = availableSeeds(s).find((it) => it.genome.name === fav);
    if (st) return { from: 'store', id: st.id };
    return s.hand.length ? { from: 'hand', index: 0 } : null;
  };
  return (s) => { for (;;) {
    const c = card(s); if (!c) return;
    const pay = oldestSeeds(s, nextCost(s) - s.energy, c.id); if (!pay) return;
    const at = farmerCell(s); if (!at) return;
    if (!play(s, { ...c, x: at.x, y: at.y, pay }).ok) return;
  } };
}
function playWith(seed, pool, bot) {
  const s = makeState(seed, { ...CFG }); s.pool = structuredClone(pool);
  const planted = {}; const t0 = Date.now();
  for (let i = 0; i < CFG.years * CFG.seasonsPerYear; i++) {
    startSeason(s); const before = s.nextId; bot(s);
    for (const t of s.trees) if (t.id >= before) planted[t.genome.name] = (planted[t.genome.name] ?? 0) + 1;
    s.chainLog = []; s.log = []; s.stats.bornKinds.clear();
    for (const t of s.trees) if (t.genome.name.length > 40) t.genome.name = 'hybrid';
    for (const it of s.store) if (it.genome.name.length > 40) it.genome.name = 'hybrid';
    endSeason(s); s.chainLog = [];
    if (s.stats.runaway || Date.now() - t0 > 30000) return { vitality: s.vitality, planted, runaway: true };
  }
  return { vitality: s.vitality, planted, runaway: false };
}
export function strategies(pool, opt) {
  return cached('F5', [pool, opt.seeds], () => {
    const gm = (rs) => Math.exp(rs.reduce((a, r) => a + Math.log(1 + r.vitality), 0) / rs.length);
    const share = (rs, n) => { let a = 0, t = 0; for (const r of rs) for (const [k, v] of Object.entries(r.planted)) { t += v; if (k === n) a += v; } return t ? a / t : 0; };
    const farmer = opt.seeds.map((sd) => playWith(sd, pool, BOTS.farmer));
    const names = [...new Set(pool.map((t) => t.name))].filter((n) => !n.startsWith('Inert'));
    const spec = names.map((n) => { const rs = opt.seeds.map((sd) => playWith(sd, pool, specialist(n))); return { tree: n, gm: gm(rs), share: share(rs, n), farmerShare: share(farmer, n), runaways: rs.filter((r) => r.runaway).length }; });
    const best = Math.max(...spec.map((x) => x.gm));
    for (const x of spec) { x.rel = x.gm / best; x.distinct = x.share >= 1.5 * x.farmerShare && x.share > 0; x.viable = x.rel >= 0.8 && x.distinct; }
    return { F5: spec.filter((x) => x.viable).length, specialists: spec, farmerGm: gm(farmer) };
  });
}

// ---- F6: matched counterfactual placements (player decisions only) ----
// Contexts: farmer plays seeds x decision seasons; at the start of the decision season (hand dealt, nothing played) branch:
//   skip  : end the season without planting.     adj : plant tree c on the farmer cell (most neighbours).
//   iso   : plant c on the empty cell farthest from any tree or snag.
// Each branch then plays H more seasons with the farmer bot from the same cloned RNG state. Value = Vitality gained.
// Choices: plant-vs-skip (adj vs skip) and connect-vs-separate (adj vs iso). Delta counts when |delta| > 5% of the larger branch.
const H = 6, DECIDE = [8, 16, 24, 32];
function isoCell(s) {
  let best = null, bd = -1;
  for (const c of legal(s)) { let d = Infinity; for (const o of s.cells.values()) if (o.tree || o.snag) d = Math.min(d, Math.max(Math.abs(o.x - c.x), Math.abs(o.y - c.y))); if (d > bd) { bd = d; best = c; } }
  return best;
}
function branch(s0, genome, cell) {
  const s = cloneState(s0); const v0 = s.vitality;
  if (genome) { s.hand.unshift(structuredClone(genome)); if (!play(s, { from: 'hand', index: 0, x: cell.x, y: cell.y }).ok) return null; }
  endSeason(s);
  for (let k = 0; k < H; k++) { startSeason(s); BOTS.farmer(s); s.chainLog = []; endSeason(s); s.chainLog = []; if (s.stats.runaway) break; }
  return s.vitality - v0;
}
export function inversion(pool, seeds = [1, 2, 3]) {
  return cached('F6', [pool, seeds], () => {
    const names = [...new Set(pool.map((t) => t.name))].filter((n) => !n.startsWith('Inert'));
    const d = Object.fromEntries(names.flatMap((n) => [[`${n}|plant`, []], [`${n}|connect`, []]]));
    let contexts = 0;
    for (const seed of seeds) {
      const s = makeState(seed, { ...CFG }); s.pool = structuredClone(pool);
      for (let season = 0; season <= DECIDE[DECIDE.length - 1]; season++) {
        startSeason(s);
        if (DECIDE.includes(season) && s.placementsThisSeason === 0) {
          const adj = farmerCell(s), iso = isoCell(s);
          if (adj && iso) {
            contexts++;
            const skip = branch(s, null);
            for (const n of names) {
              const g = pool.find((t) => t.name === n);
              const a = branch(s, g, adj), b = adj === iso ? a : branch(s, g, iso);
              const rec = (k, x, y) => { if (x === null || y === null) return; const tol = 0.05 * Math.max(Math.abs(x), Math.abs(y), 1); d[k].push(Math.abs(x - y) <= tol ? 0 : Math.sign(x - y)); };
              rec(`${n}|plant`, a, skip); rec(`${n}|connect`, a, b);
            }
          }
        }
        BOTS.farmer(s); s.chainLog = []; endSeason(s); s.chainLog = [];
        for (const t of s.trees) if (t.genome.name.length > 40) t.genome.name = 'hybrid';
        if (s.stats.runaway) break;
      }
    }
    const pairs = Object.entries(d).filter(([, v]) => v.length).map(([k, v]) => {
      const p = v.filter((x) => x > 0).length / v.length, m = v.filter((x) => x < 0).length / v.length;
      return { pair: k, n: v.length, pPlus: p, pMinus: m, flip: 2 * Math.min(p, m) };
    });
    return { F6: pairs.length ? pairs.reduce((a, x) => a + x.flip, 0) / pairs.length : 0, contexts, pairs };
  });
}
