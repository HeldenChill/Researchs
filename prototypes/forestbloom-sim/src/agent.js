// Greedy one-season lookahead: try every hand tree on every legal cell, keep the best Vitality gain.
import { canPlace } from './board.js';
import { runSeason } from './season.js';
import { makeRng } from './rng.js';

export function cloneState(state) {
  const { rng, ...rest } = state;
  const copy = structuredClone(rest);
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
