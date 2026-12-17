// Shared pieces for the Aspen and Elder reach experiment. Needs srcx with engine.patch and reach.patch applied.
import { makeState, placeTree, canPlace } from './srcx/board.js';
import { runWaves, emit } from './srcx/waves.js';
import { startSeason, endSeason, play, nextCost, availableSeeds } from './srcx/economy.js';
import { ECONOMY_CFG } from './srcx/economy-run.js';
import { makeRng } from './srcx/rng.js';

const R1 = { range: 1 }, ROOTS = { roots: true };
export const CONFIGS = {
  Base: { Aspen: ROOTS, Elder: R1 }, A: { Aspen: R1, Elder: R1 }, B: { Aspen: ROOTS, Elder: ROOTS }, C: { Aspen: R1, Elder: ROOTS } };
export const cfgOf = (name, extra = {}) => ({ ...ECONOMY_CFG, lifeScale: 2, slim: true, ...extra, reachOf: CONFIGS[name] });
export const NAMES = ['Oak', 'Birch', 'Aspen', 'Linden', 'Rowan', 'Willow', 'Strangler Fig', 'Yew', 'Alder', 'Elder', 'Hawthorn'];

// Pooled scoring: one planting = one reaction; every other root fire (timer or natural death) = its own reaction.
export function reactionsOf(log) {
  const out = new Map();
  for (const e of log) {
    e.depth = e.cause ? e.cause.depth + 1 : 1;
    e.root = e.cause ? e.cause.root : e.origin === 'player' ? `p${e.runNo}` : e;
    e.underElder = !!e.cause && (e.cause.underElder || e.cause.name === 'Elder');
    let r = out.get(e.root);
    if (!r) out.set(e.root, r = { season: e.season, player: e.origin === 'player', P: 0, B: 1, P2: 0, B2: 1, PE: 0, BE: 0, depth: 0, fires: 0, trees: new Set(), remote: 0, elders: 0, lateFires: 0, log: [] });
    const p = e.gained / e.own, b = e.own - 1;
    r.P += p; r.B += b; r.fires++; r.trees.add(e.listenerId); r.depth = Math.max(r.depth, e.depth);
    if (e.depth <= 2) { r.P2 += p; r.B2 += b; } else r.lateFires++;
    if (e.underElder) { r.PE += p; r.BE += b; }
    if (e.remote) r.remote++;
    if (e.name === 'Elder') r.elders++;
    r.log.push(e);
  }
  for (const r of out.values()) {
    r.V = r.P * r.B;
    r.tail = r.V ? 1 - (r.P2 * r.B2) / r.V : 0;                 // share of Vitality that vanishes without steps 3 and later
    r.elderShare = r.V ? 1 - ((r.P - r.PE) * (r.B - r.BE)) / r.V : 0; // same, without fires caused by an Elder
  }
  return [...out.values()];
}
// wide: at most 2 steps. deep: at least 5 steps and steps 3+ carry at least half of the value. any: no condition.
export const fits = { wide: (r) => r.depth <= 2, deep: (r) => r.depth >= 5 && r.tail >= 0.5, any: () => true };
const ZERO = { V: 0, P: 0, B: 1, depth: 0, fires: 0, trees: new Set(), tail: 0, elderShare: 0, remote: 0, elders: 0, log: [] };

// ---- Hand-built boards: trees [{n,x,y}] all age 4, flat soil; trig {n,x,y}.
const pools = {};
export function staticRun(config, trees, trig, seed, { soil = 0, extra = {}, age = 4 } = {}) {
  const s = makeState(seed, cfgOf(config, extra));
  const g = (n) => ({ ...s.pool.find((p) => p.name === n) });
  if (soil) for (const c of s.cells.values()) c.soil = soil;
  for (const t of trees) placeTree(s, g(t.n), t.x, t.y, { age: t.age ?? age });
  const t = placeTree(s, g(trig.n), trig.x, trig.y);
  emit(s, 'neighbor planted', t, t, t, 'player');
  runWaves(s, []);
  const r = reactionsOf(s.chainLog)[0] ?? ZERO;
  return { r, s };
}

// ---- Legal games. Hands come from their own stream, so every config and build sees the same cards.
export function dealHands(seed, seasons) {
  const r = makeRng(seed * 7919 + 13);
  return Array.from({ length: seasons }, () => [0, 1, 2].map(() => NAMES[r.int(NAMES.length)]));
}
// plan: plan[season] = [{c: card 0-2, x, y}], played in order. free: {season: names} overrides hands (diagnostics only).
export function legalRun(config, plan, hands, seed, { extra = {}, maxPlace = Infinity, maxSeeds = Infinity, after = null } = {}) {
  const s = makeState(seed, cfgOf(config, extra));
  let seeds = 0, placed = 0; const played = [];
  for (let q = 0; q < hands.length; q++) {
    startSeason(s);
    s.hand = hands[q].map((n) => structuredClone(s.pool.find((g) => g.name === n)));
    const left = hands[q].map((_, i) => i);
    for (const a of plan[q] ?? []) {
      const index = left.indexOf(a.c), need = Math.max(0, nextCost(s) - s.energy);
      if (index < 0 || placed >= maxPlace || seeds + need > maxSeeds) continue;
      const pay = availableSeeds(s).slice(0, need).map((i) => i.id);
      if (pay.length < need || !canPlace(s, a.x, a.y)) continue;
      const n = s.hand[index].name, run = (s.runNo ?? 0) + 1;
      if (!play(s, { from: 'hand', index, x: a.x, y: a.y, pay }).ok) continue;
      left.splice(index, 1); seeds += need; placed++;
      played.push({ q, n, x: a.x, y: a.y, run, pay: need });
      if (after) after(s, played);
    }
    endSeason(s);
  }
  const rs = reactionsOf(s.chainLog);
  return { s, rs, played, seeds, placed, cum: rs.reduce((a, r) => a + r.V, 0) };
}
export const peak = (rs, cls) => rs.filter((r) => r.player && fits[cls](r)).reduce((a, r) => (r.V > a.V ? r : a), ZERO);
export const med = (xs) => { const s = [...xs].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
// Search guidance: classes not met yet score below every met class, rising with depth and tail.
export function score(r, cls) {
  if (r.V > 0 && fits[cls](r)) return Math.log(1 + r.V);
  return cls === 'deep' ? Math.min(r.depth, 5) / 5 + Math.min(r.tail, 0.5) - 2 : -2;
}
