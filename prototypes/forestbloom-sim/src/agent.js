// Greedy one-season lookahead: try every hand tree on every legal cell, keep the best Vitality gain.
import { canPlace } from './board.js';
import { runSeason } from './season.js';
import { makeRng } from './rng.js';

export function cloneState(state) {
  const { rng, log, chainLog, ...rest } = state;
  const copy = structuredClone(rest);
  copy.log = []; // lookahead does not need history
  copy.chainLog = [];
  copy.rng = makeRng(rng.state());
  return copy;
}

export function greedyAgent(state) {
  let best = null;
  state.hand.forEach((genome, handIndex) => {
    for (const c of state.cells.values()) {
      if (!canPlace(state, c.x, c.y)) continue;
      const s = cloneState(state);
      const gain = runSeason(s, { genome: s.hand[handIndex], x: c.x, y: c.y }).vitalityGained;
      if (!best || gain > best.gain) best = { genome, x: c.x, y: c.y, handIndex, gain };
    }
  });
  return best && { genome: best.genome, x: best.x, y: best.y, handIndex: best.handIndex };
}

// Vitality gained over `horizon` seasons: this placement, then seasons with no placement.
export function rolloutValue(state, placement, horizon) {
  const s = cloneState(state);
  const start = s.vitality;
  runSeason(s, placement && { ...placement, genome: structuredClone(placement.genome) });
  for (let i = 1; i < horizon; i++) runSeason(s, null);
  return s.vitality - start;
}

// Candidate cells: legal cells within 2 of a tree or snag, plus `far` evenly spaced legal cells (all legal cells on an empty board).
export function candidates(state, far) {
  const legal = [...state.cells.values()].filter((c) => canPlace(state, c.x, c.y));
  const occupied = [...state.cells.values()].filter((c) => c.tree || c.snag);
  if (!occupied.length) return legal;
  const near = legal.filter((c) => occupied.some((o) => Math.max(Math.abs(o.x - c.x), Math.abs(o.y - c.y)) <= 2));
  const rest = legal.filter((c) => !near.includes(c));
  const stepN = Math.max(1, Math.floor(rest.length / far));
  return [...near, ...rest.filter((_, i) => i % stepN === 0).slice(0, far)];
}

// FBG-13 smarter bot: 4-season (one year) lookahead per candidate, so blight and slow trees count.
export function makePlannerAgent({ horizon = 4, far = 6 } = {}) {
  return function plannerAgent(state) {
    let best = null;
    const cells = candidates(state, far);
    state.hand.forEach((genome, handIndex) => {
      for (const c of cells) {
        const v = rolloutValue(state, { genome, x: c.x, y: c.y }, horizon);
        if (!best || v > best.v) best = { genome, x: c.x, y: c.y, handIndex, v };
      }
    });
    return best && { genome: best.genome, x: best.x, y: best.y, handIndex: best.handIndex };
  };
}
