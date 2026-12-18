// Fig value study (handoff 2026-12-18 opus-fig-value). Shared context sampler, observation, branches and traced rollouts.
// Uses the unchanged guardtrace engine and the unchanged branch definitions of audit/fig-crn.mjs.
if (process.env.ENGINE !== 'guardtrace') throw new Error('run with ENGINE=guardtrace');
const { CFG, INERT } = await import('../roster.mjs');
const { ROSTERS } = await import('../rosters.mjs');
const root = '../variants/guardtrace/';
const { makeState, canPlace, inRange, rootsOf, placeTree } = await import(root + 'board.js');
const { startSeason, endSeason, play, availableSeeds } = await import(root + 'economy.js');
const { BOTS } = await import(root + 'bots.js');
const { cloneState } = await import(root + 'agent.js');
const { lifeOf } = await import(root + 'season.js');
const { makeRng } = await import('../../../src/rng.js');
const { sacrificeCell, avoidCell, FIG } = await import('../fig-sacrifice.mjs');
const { safeCell, FOLLOW, FIRST, tidy } = await import('../audit/fig-crn.mjs');
export { CFG, ROSTERS, makeState, canPlace, startSeason, endSeason, play, BOTS, FOLLOW, FIRST, tidy, cloneState, FIG, makeRng, lifeOf, availableSeeds, inRange };
export const H = [6, 12, 20], MAX_CTX = 10, LAST = 60;
export const L = (v) => Math.sign(v) * Math.log1p(Math.abs(v));
const cells = (s) => [...s.cells.values()];
export const legal = (s) => cells(s).filter((c) => canPlace(s, c.x, c.y));
const isBroad = (t) => !!t && t.genome.tags.includes('broadleaf');
export const adj = (s, c) => inRange(s, c.x, c.y, 1);
export const CELL = { sacrifice: sacrificeCell, safe: safeCell, avoid: avoidCell };
export const left = (s, t) => lifeOf(s, t) - t.age;

// Board and hand facts at the decision, before any play. `gains` = per-tree Vitality over the last 3 seasons (chain log),
// something a player could have watched. No random state, no future value is read.
export function observe(s, gains, recent) {
  const all = cells(s), seeds = availableSeeds(s).length, n = s.hand.length;
  const plays = (cards, sd) => { let k = 0; while (k < cards && (k * (k + 1)) / 2 <= sd) k++; return k; };
  const figs = s.hand.filter((g) => g.name === FIG).length, can = plays(n, seeds);
  return { trees: s.trees.length, broad: s.trees.filter(isBroad).length, snags: all.filter((c) => c.snag).length, blight: all.filter((c) => c.snag?.blight).length,
    legal: legal(s).length, season: s.season, seeds, figs, others: n - figs, canPlay: can, displaced: Math.max(0, Math.min(n - figs, plays(n - figs, seeds)) - Math.max(0, can - 1)),
    recent3: recent.slice(-3).reduce((a, b) => a + b, 0), vitality: s.vitality, hand: s.hand.map((g) => g.name) };
}
export function observeCell(s, c, gains) {
  if (!c) return null;
  const ts = adj(s, c).map((n) => n.tree).filter(Boolean), b = ts.filter(isBroad), lf = b.map((t) => left(s, t)), has = (n) => ts.filter((t) => t.genome.name === n).length;
  const nearBlight = (q) => adj(s, q).some((n) => n.snag?.blight && n.snag.tags.includes('broadleaf'));
  const comp = new Set(); for (const t of ts) { comp.add(t.id); for (const u of rootsOf(s, t)) comp.add(u.id); }
  const compTrees = s.trees.filter((t) => comp.has(t.id));
  const hears = (on) => ts.filter((t) => t.genome.rules.some((r) => r.when.on === on)).length;
  return { x: c.x, y: c.y, adjTrees: ts.length, adjBroad: b.length, young: lf.filter((x) => x > 3).length, old: lf.filter((x) => x <= 3).length, minLeft: lf.length ? Math.min(...lf) : null, maxLeft: lf.length ? Math.max(...lf) : null,
    meanLeft: lf.length ? lf.reduce((a, x) => a + x, 0) / lf.length : null, sumAge: b.reduce((a, t) => a + t.age, 0), maxAge: b.length ? Math.max(...b.map((t) => t.age)) : 0,
    gainAtRisk: b.reduce((a, t) => a + (gains.get(t.id) ?? 0), 0), blightHere: nearBlight(c) ? 1 : 0, doomed: b.filter(nearBlight).length,
    free: adj(s, c).filter((n) => canPlace(s, n.x, n.y)).length, snagsAdj: adj(s, c).filter((n) => n.snag).length, soil: c.soil,
    cluster: comp.size, clusterBroad: compTrees.filter(isBroad).length, aspenRoots: compTrees.filter((t) => t.genome.rules.some((r) => r.when.on === 'neighbor planted' && r.reach.roots)).length,
    onPlant: hears('neighbor planted'), onDeath: hears('death'), onBirth: hears('birth'), onActivate: hears('activate'), welcome: has('G4 Welcome'), mourner: has('G1 Mourner'), adjNames: ts.map((t) => `${t.genome.name}:${t.age}/${lifeOf(s, t)}`) };
}
// Diagnostic only: same cell, same cost, same tags and lifespan, but the card does nothing (no removal).
const body = (cellOf) => (s) => { const h = s.hand.findIndex((g) => g.name === FIG), c = cellOf(s); if (h < 0 || !c) return false; s.hand[h] = { ...s.hand[h], rules: structuredClone(INERT().rules) }; return play(s, { from: 'hand', index: h, x: c.x, y: c.y }).ok; };
export const DIAG = { bodySacrifice: body(sacrificeCell), bodySafe: body(safeCell) };
export const ALL = { ...FIRST, ...DIAG };

// Same order of operations as audit/fig-crn.mjs rollout (parity is tested), plus a trace of what happened afterwards.
const mix = (a, b, c) => (Math.imul(a ^ (b * 0x9e3779b1), 0x85ebca6b) ^ Math.imul(c, 0xc2b2ae35)) >>> 0;
// hidden = true also redraws everything random after the choice, including the decision season itself (births, random picks).
// matched = true gives hands their own stream, so every branch is dealt the same hands each season (diagnostic; engine unchanged).
// hidden = false keeps the game's own draws for that season, as in fig-crn.mjs: one fixed, unseeable outcome per context.
export function traced(s0, first, follow, cs, { maxh = 20, hidden = false, matched = false } = {}) {
  const s = cloneState(s0); if (hidden) s.rng = makeRng((cs ^ 0x5bd1e995) >>> 0);
  const v0 = s.vitality, id0 = s.nextId;
  if (first(s) === false) return null;
  const firstTree = first === FIRST.skip || first === FIRST.actual ? null : id0;
  const t = { immediate: s.vitality - v0, plays: [], legal: [], hands: [], noPlace: 0, noLegal: 0, kills: [], victimLeft: [], reopened: 0, at: {}, guard: false, births: s.stats.births, series: [] };
  let wasSnag = new Set();
  const step = () => {
    const before = new Map(s.trees.map((x) => [`${x.x},${x.y}`, left(s, x)])), snag = new Set(cells(s).filter((c) => c.snag).map((c) => `${c.x},${c.y}`));
    t.reopened += [...wasSnag].filter((k) => !snag.has(k)).length; s.chainLog = []; s.log = []; tidy(s); endSeason(s);
    if (firstTree) for (const e of s.chainLog) if (e.listenerId === firstTree) for (const k of e.targets) if (!e.fizzled.includes(k)) { t.kills.push(e.gained); t.victimLeft.push(before.get(k) ?? null); }
    tidy(s); const now = new Set(cells(s).filter((c) => c.snag).map((c) => `${c.x},${c.y}`)); t.reopened += [...snag].filter((k) => !now.has(k)).length; wasSnag = now; t.series.push(s.vitality - v0);
  };
  const turn = () => { const p0 = s.stats.placements, l0 = legal(s).length; follow(s); const p = s.stats.placements - p0; return [p, l0]; };
  { const p0 = s0.stats.placements, l0 = legal(s0).length; follow(s); const p = s.stats.placements - p0; t.plays.push(p); t.legal.push(l0); if (!p) t.noPlace++; }
  step(); s.rng = makeRng(cs);
  for (let k = 1; k <= maxh; k++) {
    if (H.includes(k)) t.at[k] = s.vitality - v0;
    if (k === maxh) break;
    if (matched) s.rng = makeRng(mix(cs, k, 1)); startSeason(s); if (matched) s.rng = makeRng(mix(cs, k, 2));
    t.hands.push(s.hand.map((g) => g.name).join('|')); const [p, l0] = turn(); t.plays.push(p); t.legal.push(l0); if (!l0) t.noLegal++; if (!p) t.noPlace++;
    step(); if (s.stats.runaway) { t.guard = true; break; }
  }
  t.births = s.stats.births - t.births; t.endTrees = s.trees.length; t.endLegal = legal(s).length;
  return t;
}
// Walks the base farmer game and calls fn at each sampled Fig season. Same sampling as fig-sacrifice.mjs / fig-crn.mjs.
export function walk(roster, seed, fn, only = null) {
  const pool = ROSTERS[roster](), el = [], adv = (s) => { BOTS.farmer(s); tidy(s); endSeason(s); };
  const p = makeState(seed, { ...CFG }); p.pool = structuredClone(pool);
  for (let i = 0; i < LAST; i++) { startSeason(p); if (p.hand.some((g) => g.name === FIG)) el.push(i); adv(p); tidy(p); if (p.stats.runaway) break; }
  const pick = el.length <= MAX_CTX ? el : Array.from({ length: MAX_CTX }, (_, k) => el[Math.floor((k * el.length) / MAX_CTX)]);
  const s = makeState(seed, { ...CFG }); s.pool = structuredClone(pool);
  const hist = [], recent = [];
  for (let i = 0; i < LAST; i++) {
    startSeason(s);
    if (pick.includes(i) && (!only || only.includes(i))) { const g = new Map(); for (const h of hist.slice(-3)) for (const [k, v] of h) g.set(k, (g.get(k) ?? 0) + v); fn(s, i, g, recent); }
    const v0 = s.vitality, h = new Map(), add = () => { for (const e of s.chainLog) if (e.gained) h.set(e.listenerId, (h.get(e.listenerId) ?? 0) + e.gained); };
    s.chainLog = []; BOTS.farmer(s); add(); tidy(s); endSeason(s); add(); tidy(s); hist.push(h); recent.push(s.vitality - v0);
    if (s.stats.runaway) break;
  }
  return { eligible: el, pick };
}

// FROZEN RULE R1 (see results/fig-value/manifest.json). Play Fig on the sacrifice cell only when blight (broadleaf) touches that
// cell and every broadleaf beside it has 3 seasons or less to live. Otherwise leave Fig unplayed.
export function ruleFires(s) { const c = sacrificeCell(s); if (!c) return false; const o = observeCell(s, c, new Map()); return o.blightHere === 1 && o.young === 0; }
export const ruleFiresObs = (cell) => !!cell && cell.blightHere === 1 && cell.young === 0;
export const POLICY = { // whole-game use; an unavailable placement falls back to skip
  skip: FIRST.skip, farmer: FIRST.actual, avoid: (s) => FIRST.avoid(s) || FIRST.skip(s), safe: (s) => FIRST.safe(s) || FIRST.skip(s), sacrifice: (s) => FIRST.sacrifice(s) || FIRST.skip(s),
  rule: (s) => (ruleFires(s) ? FIRST.sacrifice(s) : FIRST.skip(s)),
};
