// Dead paths Pass 2 (handoff memory/2026-12-20-forest-bloom-dead-paths-pass-2-opus-handoff.md). Experiment-local only.
// Engine untouched: gameplay advances only through startSeason, play and endSeason. No injected trees, cards, ages or seeds.
import crypto from 'node:crypto';
import { makeState, canPlace, rootsOf, inRange } from '../../../src/board.js';
import { CONFIG } from '../../../src/config.js';
import { cloneState } from '../../../src/agent.js';
import { startSeason, endSeason, play, nextCost, availableSeeds } from '../../../src/economy.js';
import { centre } from '../../../src/bots.js';
import { reachCells, covers } from '../../../src/reach.js';
import { makeRng } from '../../../src/rng.js';

export const CFG = { ...CONFIG, boardSize: 8, seasonMode: 'multi', chainMode: 'waves', scoring: 'd', presetSet: 'reaction', soilModel: 'scalar', mutationChance: 0 };
export const EXCLUDED = ['Alder'];
export const SEEDS = Array.from({ length: 24 }, (_, i) => 2201 + i);
export const HISTORY_SEASONS = 24;
export const HORIZON_ENDS = 12;
export const SAMPLE_ENDS = [1, 3, 6, 12];
export const PLANS = ['replant', 'elsewhere', 'save', 'keep', 'wait'];
export const DRAWS = ['native', 'matched'];

export const sha = (x) => crypto.createHash('sha256').update(typeof x === 'string' ? x : JSON.stringify(x)).digest('hex');
export const fnv = (s) => { let h = 0x811c9dc5; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h; };
const dist = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

// ---------- game ----------
export function newGame(seed) {
  const s = makeState(seed, CFG);
  s.pool = s.pool.filter((p) => !EXCLUDED.includes(p.name)); // config before any draw, not an injection
  s.actions = []; // our own history; engine never reads it
  return s;
}
// Full copy. cloneState drops logs, so the original logs stay with the original state.
export function clone(s) {
  const c = cloneState(s);
  c.actions = structuredClone(s.actions ?? []);
  return c;
}

// Hand draws: native = the arm's own RNG. matched = an experiment-local stream used only inside startSeason.
export function doStart(s, handSeed = null) {
  s.actions.push({ op: 'start', season: s.season, handSeed });
  if (handSeed === null) return startSeason(s);
  const own = s.rng;
  s.rng = makeRng(handSeed);
  try { startSeason(s); } finally { s.rng = own; }
}
export function doPlay(s, args) {
  const r = play(s, args);
  s.actions.push({ op: 'play', season: s.season, args: { ...args, pay: [...(args.pay ?? [])] }, ok: r.ok, reason: r.reason ?? null, cost: r.cost ?? null, gained: r.gained ?? null });
  return r;
}
export function doEnd(s) { s.actions.push({ op: 'end', season: s.season }); return endSeason(s); }

// Rebuild from seed and an action list; every play must give the recorded result.
export function replay(seed, actions) {
  const s = newGame(seed);
  for (const a of actions) {
    if (a.op === 'start') doStart(s, a.handSeed);
    else if (a.op === 'end') doEnd(s);
    else { const r = doPlay(s, a.args); if (r.ok !== a.ok) throw new Error(`replay mismatch at season ${a.season}: ${r.reason}`); }
  }
  return s;
}

const g = (gen) => ({ name: gen.name, tags: gen.tags, lifespan: gen.lifespan, breedAge: gen.breedAge, breedCooldown: gen.breedCooldown, rules: gen.rules });
export function snapshot(s) {
  return { season: s.season, vitality: s.vitality, energy: s.energy, placements: s.placementsThisSeason, rng: s.rng.state(), nextId: s.nextId, nextStoreId: s.nextStoreId,
    hand: s.hand.map(g), store: s.store.map((it) => ({ id: it.id, bornSeason: it.bornSeason, genome: g(it.genome) })),
    trees: s.trees.map((t) => ({ id: t.id, x: t.x, y: t.y, age: t.age, countdown: [...t.countdown], cooldown: t.cooldown, asleep: t.asleep, genome: g(t.genome) })),
    snags: [...s.cells.values()].filter((c) => c.snag).map((c) => ({ x: c.x, y: c.y, blight: c.snag.blight, fromId: c.snag.fromId })) };
}
export const stateHash = (s) => sha(snapshot(s));
export const handHash = (s) => sha(s.hand.map(g));
export const soilZero = (s) => [...s.cells.values()].every((c) => c.soil === 0);

// ---------- genome roles (visible rules only) ----------
const rulesOf = (gen) => gen.rules ?? [];
export const isWaker = (gen) => rulesOf(gen).some((r) => r.when.on === 'neighbor planted' && r.reach.roots && r.do.some((d) => d.verb === 'activate'));
export const isFigLike = (gen) => rulesOf(gen).some((r) => r.when.every && r.filter && !r.filter.tags.includes('deadwood') && r.do.some((d) => d.op === 'remove'));
export const isClearer = (gen) => rulesOf(gen).some((r) => r.when.on === 'death' && !r.reach.roots && r.filter?.tags.includes('deadwood') && r.do.some((d) => d.op === 'remove'));
export const isRemover = (gen) => rulesOf(gen).some((r) => r.do.some((d) => d.op === 'remove') && !r.filter?.tags.includes('deadwood'));
const figRule = (gen) => rulesOf(gen).find((r) => r.when.every && r.filter && !r.filter.tags.includes('deadwood') && r.do.some((d) => d.op === 'remove'));
const ready = (t, r) => t.alive && !t.asleep && !(r.when.mature > t.age);

// Living trees a fig-like rule at (x, y) could select, ignoring pick. `extra` = hypothetical tree cells to ignore (none).
function figVictims(s, gen, x, y) {
  const r = figRule(gen);
  return reachCells(s, x, y, r.reach).filter((c) => c.tree && c.tree.genome.tags.some((t) => r.filter.tags.includes(t))).map((c) => c.tree);
}
function clearersOf(s, cell) {
  return s.trees.filter((t) => t.genome.rules.some((r) => r.when.on === 'death' && !r.reach.roots && r.filter?.tags.includes('deadwood') && r.do.some((d) => d.op === 'remove')
    && ready(t, r) && covers(r.reach, cell.x - t.x, cell.y - t.y)));
}
const wakers = (s) => s.trees.filter((t) => t.genome.rules.some((r) => r.when.on === 'neighbor planted' && r.reach.roots && ready(t, r)));
const legalCells = (s) => [...s.cells.values()].filter((c) => canPlace(s, c.x, c.y));

// Cards in visible order: hand by index, then usable store seeds oldest first.
function cards(s) {
  return [...s.hand.map((gen, index) => ({ from: 'hand', index, gen })), ...availableSeeds(s).map((it) => ({ from: 'store', id: it.id, gen: it.genome }))];
}
const sameCard = (a, b) => a.from === b.from && (a.from === 'hand' ? a.index === b.index : a.id === b.id);
const plain = (c) => (c.from === 'hand' ? { from: 'hand', index: c.index, name: c.gen.name } : { from: 'store', id: c.id, name: c.gen.name });
// Placements cost p, p+1, ...; energy carries within the season. Each placement pays exactly what it lacks, oldest seeds first.
function payPlan(s, planted, n) {
  let e = s.energy, used = [];
  const pays = [];
  for (let k = 0; k < n; k++) {
    const cost = nextCost(s) + k, need = Math.max(0, cost - e);
    const p = payFor({ ...s, store: s.store.filter((it) => !used.includes(it.id)) }, need, planted);
    if (!p) return null;
    pays.push(p); used = [...used, ...p]; e += p.length * s.cfg.energyYield - cost;
  }
  return pays;
}
// Oldest payable seeds, never a card being planted.
function payFor(s, n, planted) {
  const ex = new Set(planted.filter((c) => c.from === 'store').map((c) => c.id));
  const ids = availableSeeds(s).filter((it) => !ex.has(it.id)).slice(0, Math.max(0, n)).map((it) => it.id);
  return ids.length < n ? null : ids;
}
const occupiedNeighbours = (s, c) => inRange(s, c.x, c.y, 1).filter((n) => n.tree || n.snag).length;
export function rivalCell(s, exclude = []) {
  const bad = new Set(exclude.map((c) => `${c.x},${c.y}`));
  let top = null, topV = -1;
  for (const c of legalCells(s)) { if (bad.has(`${c.x},${c.y}`)) continue; const v = occupiedNeighbours(s, c); if (v > topV) { top = c; topV = v; } }
  return top && { x: top.x, y: top.y };
}

// ---------- checkpoint scan ----------
// Stages, nested: 0 none, 1 candidate, 2 unique target, 3 legal trigger, 4 expected clearer, 5 distinct successor card, 6 payable seeds, 7 alternative site.
export const STAGES = ['no candidate', 'candidate', 'unique target', 'legal trigger', 'expected clearer', 'distinct successor', 'payable seeds', 'alternative site'];

function scanB(s) {
  const out = [];
  for (const f of s.trees) {
    const r = figRule(f.genome);
    if (!r || !ready(f, r)) continue;
    const vs = figVictims(s, f.genome, f.x, f.y);
    const c = { route: 'B', figId: f.id, fig: { x: f.x, y: f.y }, figCountdown: [...f.countdown], stage: 0, ambiguous: false };
    out.push(c);
    if (!vs.length) continue;
    c.stage = 1;
    if (vs.length > 1) { c.ambiguous = true; c.nTargets = vs.length; continue; }
    c.stage = 2; const v = vs[0]; c.victim = { id: v.id, x: v.x, y: v.y, name: v.genome.name, age: v.age, lifespan: v.genome.lifespan };
    const reachF = (cell) => covers(r.reach, cell.x - f.x, cell.y - f.y);
    let trig = null;
    for (const w of wakers(s)) {
      if (w === f || !rootsOf(s, w).includes(f)) continue;
      const cell = legalCells(s).find((cc) => dist(cc, w) <= 1 && !reachF(cc));
      if (cell) { trig = { w, cell }; break; }
    }
    if (!trig) continue;
    c.stage = 3; c.wakerId = trig.w.id; c.triggerCell = { x: trig.cell.x, y: trig.cell.y };
    const cl = clearersOf(s, v).filter((t) => t !== v);
    if (!cl.length) continue;
    c.stage = 4; c.clearerId = cl[0].id;
    const cs = cards(s);
    const tCard = cs.find((k) => !isRemover(k.gen) && !isWaker(k.gen)) ?? cs.find((k) => !isRemover(k.gen));
    const sCard = tCard && cs.find((k) => !sameCard(k, tCard) && !isRemover(k.gen));
    if (!tCard || !sCard) continue;
    c.stage = 5; c.cards = { trigger: plain(tCard), successor: plain(sCard) };
    const pays = payPlan(s, [tCard, sCard], 2);
    if (!pays) continue;
    c.stage = 6; c.pay = { trigger: pays[0], successor: pays[1] };
    const alt = legalCells(s).filter((cc) => !(cc.x === c.triggerCell.x && cc.y === c.triggerCell.y));
    if (!alt.length) continue;
    c.stage = 7;
  }
  return out;
}

function scanA(s) {
  const out = [];
  const cs = cards(s);
  const figCard = cs.find((k) => isFigLike(k.gen));
  const c = { route: 'A', stage: 0, ambiguous: false };
  out.push(c);
  if (!figCard) return out;
  c.stage = 1; c.figCard = plain(figCard);
  const r = figRule(figCard.gen);
  const ws = wakers(s);
  let best = null, sawAmbiguous = 0;
  for (const w of ws) {
    const net = [w, ...rootsOf(s, w)];
    for (const f of legalCells(s)) {
      if (ws.some((x) => dist(x, f) <= 1)) continue; // away from every waker: planting the fig wakes nobody
      if (!net.some((t) => dist(t, f) <= 1)) continue; // joins this waker's network
      const vs = figVictims(s, figCard.gen, f.x, f.y);
      if (!vs.length) continue;
      if (vs.length > 1) { sawAmbiguous++; continue; }
      const v = vs[0];
      const inF = (cc) => covers(r.reach, cc.x - f.x, cc.y - f.y);
      const tc = legalCells(s).find((cc) => cc !== f && dist(cc, w) <= 1 && !inF(cc));
      const cand = { w, f, v, tc, clear: clearersOf(s, v).filter((t) => t !== v) };
      const stage = !tc ? 2 : !cand.clear.length ? 3 : 4;
      if (!best || stage > best.stage) best = { ...cand, stage };
      if (stage === 4) break;
    }
    if (best?.stage === 4) break;
  }
  if (!best) { if (sawAmbiguous) { c.ambiguous = true; c.nAmbiguousSites = sawAmbiguous; } return out; }
  c.stage = best.stage; c.ambiguousSites = sawAmbiguous;
  c.fig = { x: best.f.x, y: best.f.y }; c.wakerId = best.w.id;
  c.victim = { id: best.v.id, x: best.v.x, y: best.v.y, name: best.v.genome.name, age: best.v.age, lifespan: best.v.genome.lifespan };
  if (best.tc) c.triggerCell = { x: best.tc.x, y: best.tc.y };
  if (c.stage < 4) return out;
  c.clearerId = best.clear[0].id;
  const rest = cs.filter((k) => !sameCard(k, figCard));
  const tCard = rest.find((k) => !isRemover(k.gen) && !isWaker(k.gen)) ?? rest.find((k) => !isRemover(k.gen));
  const sCard = tCard && rest.find((k) => !sameCard(k, tCard) && !isRemover(k.gen));
  if (!tCard || !sCard) return out;
  c.stage = 5; c.cards = { fig: plain(figCard), trigger: plain(tCard), successor: plain(sCard) };
  const pays = payPlan(s, [figCard, tCard, sCard], 3);
  if (!pays) return out;
  c.stage = 6; c.pay = { fig: pays[0], trigger: pays[1], successor: pays[2] };
  const alt = legalCells(s).filter((cc) => !(cc.x === c.fig.x && cc.y === c.fig.y) && !(cc.x === c.triggerCell.x && cc.y === c.triggerCell.y));
  if (!alt.length) return out;
  c.stage = 7;
  return out;
}

// Visible information only. Route A preferred when both reach stage 7; then unique fig target, then board order.
export function scan(s) {
  const A = scanA(s), B = scanB(s);
  const all = [...A, ...B];
  const maxStage = (xs) => xs.reduce((m, c) => Math.max(m, c.stage), 0);
  const nominated = A.find((c) => c.stage === 7) ?? B.find((c) => c.stage === 7) ?? null;
  return { season: s.season, maxStage: maxStage(all), stageA: maxStage(A), stageB: maxStage(B), breaksAt: STAGES[Math.min(7, maxStage(all) + 1)] ?? null,
    ambiguous: all.filter((c) => c.ambiguous).length, figsOnBoard: B.length, figCard: A[0].stage >= 1, nominated, candidates: all };
}

// ---------- policies ----------
// Farmer, written out so cards and cells can be restricted. Unrestricted it equals BOTS.farmer (checked every season).
const farmerScore = (s, c) => inRange(s, c.x, c.y, 1).filter((n) => n.tree).length;
export function farmerLoop(s, { cardOk = () => true, cellOk = () => true, reserve = new Set() } = {}) {
  for (;;) {
    const index = s.hand.findIndex((gen) => cardOk(gen));
    if (index < 0) return;
    const cost = nextCost(s);
    const need = Math.max(0, cost - s.energy);
    const ids = availableSeeds(s).filter((it) => !reserve.has(it.id)).slice(0, need).map((it) => it.id);
    if (ids.length < need) return;
    const cells = legalCells(s).filter(cellOk);
    if (!cells.length) return;
    let at;
    if (!s.trees.length) { const m = centre(s); at = m && cellOk(m) ? m : cells[0]; }
    else { let top = null, tv = -Infinity; for (const c of cells) { const v = farmerScore(s, c); if (v > tv) { top = c; tv = v; } } at = top; }
    if (!doPlay(s, { from: 'hand', index, x: at.x, y: at.y, pay: ids }).ok) return;
  }
}

// Deliberate builder. Template (relative to anchor dy): T trigger (1,3), A Aspen (2,3), R Rowan (3,3), F Fig (4,3), V broadleaf victim (4,4).
// Nursery rows 6 and 7 earn seeds (Linden first, then board breeding). Secondary anchor dy = -3 (rows 0 and 1).
export const TEMPLATE = { T: [1, 3], A: [2, 3], R: [3, 3], F: [4, 3], V: [4, 4] };
export const ANCHORS = [0, -3];
export const NURSERY_ROWS = [6, 7];
export const RESERVE = 3; // seeds kept for route A (costs 0 + 1 + 2)
const SLOT_ORDER = ['R', 'V', 'A', 'F'];
const slotFits = {
  R: (gen) => isClearer(gen) && !isRemover(gen),
  V: (gen) => gen.tags.includes('broadleaf') && !isWaker(gen) && !isRemover(gen) && !isFigLike(gen),
  A: (gen) => isWaker(gen) && !isRemover(gen),
  F: (gen) => isFigLike(gen),
};
export function templateCells(dy) { return Object.fromEntries(Object.entries(TEMPLATE).map(([k, [x, y]]) => [k, { x, y: y + dy }])); }
function zone(s, dy) { // cells kept free of unrelated trees: the fig's reach and the trigger cell
  const t = templateCells(dy), keep = new Set(['R', 'V', 'F'].map((k) => `${t[k].x},${t[k].y}`));
  const out = new Set([`${t.T.x},${t.T.y}`]);
  for (let yy = t.F.y - 1; yy <= t.F.y + 1; yy++) for (let xx = t.F.x - 1; xx <= t.F.x + 1; xx++) if (!keep.has(`${xx},${yy}`)) out.add(`${xx},${yy}`);
  return out;
}
export function makeBuilder() {
  const b = { anchor: 0, blockedFor: 0, switched: null, missed: 0, placed: [], log: [] };
  b.step = (s) => {
    const dy = ANCHORS[b.anchor], t = templateCells(dy);
    const cellOf = (k) => s.cells.get(`${t[k].x},${t[k].y}`);
    const filled = (k) => !!cellOf(k).tree && slotFits[k](cellOf(k).tree.genome);
    // Blocked: a template cell held by a snag with no clearer in range, or by an unrelated tree. Two checkpoints in a row -> switch once.
    const blocked = ['T', 'A', 'R', 'F', 'V'].some((k) => { const c = cellOf(k); return (c.snag && !clearersOf(s, c).length) || (c.tree && k !== 'T' && !slotFits[k](c.tree.genome)) || (k === 'T' && c.tree); });
    b.blockedFor = blocked ? b.blockedFor + 1 : 0;
    if (b.blockedFor >= 2 && b.anchor === 0) { b.anchor = 1; b.switched = s.season; b.blockedFor = 0; b.log.push({ season: s.season, event: 'switch anchor' }); return b.step(s); }
    const z = zone(s, dy);
    const nextSlot = (gen) => SLOT_ORDER.find((k) => !filled(k) && canPlace(s, t[k].x, t[k].y) && slotFits[k](gen)
      && (k !== 'F' || ['R', 'V', 'A'].every(filled)));
    const wanted = SLOT_ORDER.filter((k) => !filled(k));
    let placedTemplate = false;
    // One template card per placement, hand order. First placement free; extras only above the reserve.
    for (;;) {
      const idx = s.hand.findIndex((gen) => nextSlot(gen));
      if (idx < 0) break;
      const k = nextSlot(s.hand[idx]);
      const need = Math.max(0, nextCost(s) - s.energy);
      if (need > 0 && availableSeeds(s).length - need < RESERVE) break;
      const pay = availableSeeds(s).slice(0, need).map((it) => it.id);
      const r = doPlay(s, { from: 'hand', index: idx, x: t[k].x, y: t[k].y, pay });
      if (!r.ok) break;
      b.placed.push({ season: s.season, slot: k, name: s.cells.get(`${t[k].x},${t[k].y}`).tree?.genome.name ?? null });
      placedTemplate = true;
    }
    if (!placedTemplate && wanted.length) b.missed++;
    // Free placement unused: nursery. Linden first, then any card that is not fig-like or a remover. Never in the template zone.
    if (s.placementsThisSeason === 0) {
      const ok = (gen) => !isFigLike(gen) && !isRemover(gen);
      let idx = s.hand.findIndex((gen) => gen.name === 'Linden');
      if (idx < 0) idx = s.hand.findIndex(ok);
      if (idx >= 0) {
        const cells = legalCells(s).filter((c) => NURSERY_ROWS.includes(c.y) && !z.has(`${c.x},${c.y}`));
        let top = null, tv = -1;
        for (const c of cells) { const v = farmerScore(s, c); if (v > tv) { top = c; tv = v; } }
        if (top) doPlay(s, { from: 'hand', index: idx, x: top.x, y: top.y, pay: [] });
      }
    }
  };
  return b;
}

// ---------- plans ----------
// Card positions are fixed at the decision. Hand indices shift after a hand card is played: resolve by original position.
function resolver(s0) {
  const gone = [];
  return {
    args(card) {
      if (card.from === 'store') return { from: 'store', id: card.id };
      const shift = gone.filter((p) => p < card.index).length;
      return { from: 'hand', index: card.index - shift };
    },
    used(card) { if (card.from === 'hand') gone.push(card.index); },
  };
}
const nearWaker = (s) => (c) => !wakers(s).some((w) => dist(w, c) <= 1);

// Runs the decision season for one plan from a clone of the frozen decision state. Returns the plan record.
export function runPlan(s, op, plan) {
  const rec = { plan, actions: [], trigger: null, successorAt: null, fallback: null };
  const res = resolver(s);
  const put = (card, cell, pay, label) => {
    const r = doPlay(s, { ...res.args(card), x: cell.x, y: cell.y, pay });
    rec.actions.push({ label, card: card.name, cell, pay, ok: r.ok, reason: r.reason ?? null, cost: r.cost ?? null, gained: r.gained ?? null });
    if (r.ok) res.used(card);
    return r.ok;
  };
  const vCell = () => s.cells.get(`${op.victim.x},${op.victim.y}`);
  const victimAlive = () => s.trees.some((t) => t.id === op.victim.id);
  if (plan === 'replant' || plan === 'elsewhere' || plan === 'save') {
    if (op.route === 'A' && !put(op.cards.fig, op.fig, op.pay.fig, 'fig')) { rec.fallback = 'fig placement rejected: end season'; return rec; }
    const ok = put(op.cards.trigger, op.triggerCell, op.pay.trigger, 'trigger');
    rec.trigger = { ok, victimDead: !victimAlive(), cleared: canPlace(s, op.victim.x, op.victim.y), snag: vCell().snag ? { blight: vCell().snag.blight } : null };
    if (!ok) { rec.fallback = 'trigger placement rejected: end season'; return rec; }
    if (plan === 'save') return rec;
    if (plan === 'replant') {
      if (!rec.trigger.cleared) { rec.fallback = 'site not opened: no successor'; return rec; }
      rec.successorAt = { x: op.victim.x, y: op.victim.y };
    } else {
      rec.successorAt = rivalCell(s, [op.victim]);
      if (!rec.successorAt) { rec.fallback = 'no rival cell: no successor'; return rec; }
    }
    put(op.cards.successor, rec.successorAt, op.pay.successor, 'successor');
    return rec;
  }
  // keep and wait: no fig-like or remover card, no cell beside any waker; wait also leaves the victim's cell and the reserved store successor alone.
  const reserve = new Set(plan === 'wait' && op.cards.successor.from === 'store' ? [op.cards.successor.id] : []);
  const before = s.actions.length;
  farmerLoop(s, { cardOk: (gen) => !isFigLike(gen) && !isRemover(gen), cellOk: (c) => nearWaker(s)(c) && !(plan === 'wait' && c.x === op.victim.x && c.y === op.victim.y), reserve });
  rec.actions = s.actions.slice(before).map((a) => ({ label: 'farmer-restricted', ...a.args, ok: a.ok, cost: a.cost, gained: a.gained }));
  return rec;
}

// Wait rule for later seasons. Until the victim is gone and its cell is free, keep the decision-season restrictions.
// Then the first placement of that season goes to the vacated cell: the reserved store successor if still there, else hand card 0.
export function waitSeason(s, op, w) {
  const alive = s.trees.some((t) => t.id === op.victim.id);
  if (!w.done && !alive && canPlace(s, op.victim.x, op.victim.y)) {
    const st = op.cards.successor.from === 'store' && availableSeeds(s).some((it) => it.id === op.cards.successor.id);
    const args = st ? { from: 'store', id: op.cards.successor.id } : s.hand.length ? { from: 'hand', index: 0 } : null;
    if (args && nextCost(s) === 0) {
      const r = doPlay(s, { ...args, x: op.victim.x, y: op.victim.y, pay: [] });
      w.done = { season: s.season, ok: r.ok, card: st ? 'reserved store successor' : 'hand 0 (successor expired)', gained: r.gained ?? null };
    }
  }
  if (w.done) return farmerLoop(s);
  const reserve = new Set(op.cards.successor.from === 'store' ? [op.cards.successor.id] : []);
  farmerLoop(s, { cardOk: (gen) => !isFigLike(gen) && !isRemover(gen), cellOk: (c) => nearWaker(s)(c) && !(c.x === op.victim.x && c.y === op.victim.y), reserve });
}

// ---------- death attribution from the chain log and the board ----------
// A death is 'removed' when a fire whose rule removes living trees targeted the cell and did not fizzle there.
export function deathsBetween(prev, s, chainFrom, genomes) {
  const now = new Set(s.trees.map((t) => t.id));
  for (const t of [...prev.trees, ...s.trees]) genomes.set(t.id, t.genome);
  const out = [];
  for (const t of prev.trees) {
    if (now.has(t.id)) continue;
    const cellKey = `${t.x},${t.y}`;
    const remover = s.chainLog.slice(chainFrom).find((e) => {
      const gen = genomes.get(e.listenerId), r = gen?.rules[e.rule];
      return r && r.do.some((d) => d.op === 'remove') && !r.filter?.tags.includes('deadwood') && e.targets.includes(cellKey) && !e.fizzled.includes(cellKey);
    });
    const cause = remover ? `removed by ${remover.name} t${remover.listenerId}` : t.age + 1 >= t.genome.lifespan ? 'age' : 'blight';
    out.push({ id: t.id, name: t.genome.name, x: t.x, y: t.y, ageBefore: t.age, lifespan: t.genome.lifespan, cause });
  }
  return out;
}

// ---------- paired statistics ----------
export function median(xs) { const a = [...xs].sort((p, q) => p - q), n = a.length; return n ? (n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2) : null; }
export function pairedSummary(diffs) {
  const xs = diffs.filter((d) => Number.isFinite(d));
  return { n: xs.length, median: median(xs), min: xs.length ? Math.min(...xs) : null, max: xs.length ? Math.max(...xs) : null,
    wins: xs.filter((d) => d > 0).length, ties: xs.filter((d) => d === 0).length, losses: xs.filter((d) => d < 0).length };
}
