// E5: five economy bots with different play styles (design 2026-12-17 multi-placement economy, table "Bots").
// Each bot is (state) => void and drives play() during one season. Ties: lower y, then lower x (cell map order).
import { canPlace, rootsOf, inRange } from './board.js';
import { play, nextCost, availableSeeds, endSeason } from './economy.js';
import { cloneState, candidates } from './agent.js';
import { strength } from './merge.js';

const dist = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
const legal = (state) => [...state.cells.values()].filter((c) => canPlace(state, c.x, c.y));
const reactive = (genome) => genome.rules.some((r) => r.when.on);

export function centre(state) {
  const m = Math.floor(state.size / 2);
  return canPlace(state, m, m) ? state.cells.get(`${m},${m}`) : legal(state)[0] ?? null;
}

// Oldest first. cfg.bestSeeds, a switch for tests: strongest first, and the weakest pay.
export function seedsToPlant(state) {
  const seeds = availableSeeds(state);
  return state.cfg.bestSeeds ? seeds.sort((a, b) => strength(b.genome) - strength(a.genome)) : seeds;
}

// n seeds to pay with, the oldest, never the card being planted; null when there are not enough.
export function oldestSeeds(state, n, excludeId) {
  const all = state.cfg.bestSeeds ? seedsToPlant(state).reverse() : availableSeeds(state);
  const seeds = all.filter((it) => it.id !== excludeId).slice(0, Math.max(0, n));
  return seeds.length < n ? null : seeds.map((it) => it.id);
}

export function canAffordExtra(state, fromStoreId) {
  return oldestSeeds(state, nextCost(state) - state.energy, fromStoreId) !== null;
}

// Highest score wins; strict > keeps the first cell in y-then-x order on ties.
function best(cells, score) {
  let top = null, topScore = -Infinity;
  for (const c of cells) { const v = score(c); if (v > topScore) { top = c; topScore = v; } }
  return top;
}

const cellBy = (score) => (state) => {
  const cells = legal(state);
  if (!cells.length) return null;
  if (!state.trees.length) return centre(state);
  return best(cells, (c) => score(state, c));
};

const networkScore = (state, c) => {
  const ids = new Set();
  for (const n of inRange(state, c.x, c.y, 1)) if (n.tree) { ids.add(n.tree.id); for (const r of rootsOf(state, n.tree)) ids.add(r.id); }
  return ids.size;
};
const farmerScore = (state, c) => inRange(state, c.x, c.y, 1).filter((n) => n.tree).length;
const spreadScore = (state, c) => {
  let d = Infinity;
  for (const o of state.cells.values()) if (o.tree || o.snag) d = Math.min(d, dist(o, c));
  return d;
};

const handCard = (state) => (state.hand.length ? { from: 'hand', index: 0 } : null);
const storeCard = (state, filter = () => true) => {
  const it = seedsToPlant(state).find((s) => filter(s.genome));
  return it ? { from: 'store', id: it.id } : null;
};

// Play cards until the bot stops, runs out of cards, cells or seeds.
function playLoop(state, { card, cell, extras }) {
  for (;;) {
    const c = card(state);
    if (!c) return;
    const cost = nextCost(state);
    if (cost > 0 && !extras(state)) return;
    const pay = oldestSeeds(state, cost - state.energy, c.id);
    if (!pay) return;
    const at = cell(state);
    if (!at) return;
    if (!play(state, { ...c, x: at.x, y: at.y, pay }).ok) return;
  }
}

const spendSeason = (state) => state.season % state.cfg.seasonsPerYear === state.cfg.seasonsPerYear - 1;

function network(state) {
  playLoop(state, { card: (s) => storeCard(s, reactive) ?? handCard(s), cell: cellBy(networkScore), extras: () => true });
}
function farmer(state) {
  playLoop(state, { card: handCard, cell: cellBy(farmerScore), extras: () => true });
}
function saver(state) {
  const spend = spendSeason(state);
  playLoop(state, { card: (s) => (spend ? storeCard(s) ?? handCard(s) : handCard(s)), cell: cellBy(networkScore), extras: () => spend });
}
const spreadCell = (state) => {
  const cells = legal(state);
  if (!cells.length) return null;
  if (![...state.cells.values()].some((c) => c.tree || c.snag)) return centre(state);
  return best(cells, (c) => spreadScore(state, c));
};
function spreader(state) {
  playLoop(state, { card: (s) => handCard(s) ?? storeCard(s), cell: spreadCell, extras: () => true });
}

// Old-style baseline: free placement only, one-season clone lookahead, never converts.
function greedy(state) {
  const cards = state.hand.map((_, index) => ({ from: 'hand', index }));
  const seen = new Set();
  for (const it of [...availableSeeds(state)].reverse()) {
    const k = JSON.stringify(it.genome.rules);
    if (seen.has(k)) continue;
    seen.add(k); cards.push({ from: 'store', id: it.id });
    if (seen.size >= 3) break;
  }
  let top = null;
  for (const c of cards) for (const cell of candidates(state, 6)) {
    const s = cloneState(state);
    const start = s.vitality;
    if (!play(s, { ...c, x: cell.x, y: cell.y }).ok) continue;
    endSeason(s);
    const gain = s.vitality - start;
    if (!top || gain > top.gain) top = { c, cell, gain };
  }
  if (top) play(state, { ...top.c, x: top.cell.x, y: top.cell.y });
}

// Score chaser (2026-12-19): each placement tries every hand card on nearby cells on a copy of the game and keeps
// the planting whose own reaction scores most under cfg.scoring (today, cs1 or d). Ties go to the most neighbours.
// It pays seeds for an extra placement only when that planting scores. ponytail: immediate reaction only, no season lookahead.
function scorer(state) {
  for (;;) {
    const need = Math.max(0, nextCost(state) - state.energy);
    const pay = oldestSeeds(state, need);
    if (!pay || !state.hand.length) return;
    let top = null;
    for (let index = 0; index < state.hand.length; index++) for (const cell of candidates(state, 6)) {
      const s = cloneState(state), start = s.vitality;
      if (!play(s, { from: 'hand', index, x: cell.x, y: cell.y, pay }).ok) continue;
      const gain = s.vitality - start, tie = farmerScore(state, cell);
      if (!top || gain > top.gain || (gain === top.gain && tie > top.tie)) top = { index, cell, gain, tie };
    }
    if (!top || (need > 0 && top.gain <= 0)) return;
    if (!play(state, { from: 'hand', index: top.index, x: top.cell.x, y: top.cell.y, pay }).ok) return;
  }
}

export const BOTS = { greedy, network, farmer, saver, spreader, scorer };
