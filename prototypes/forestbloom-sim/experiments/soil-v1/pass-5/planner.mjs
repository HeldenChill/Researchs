// The pass 2 planner, with one correction: imagined futures also get their own tie-break stream, so lookahead cannot see real draws.
import { canPlace, inRange } from '../../../src/board.js';
import { startSeason, endSeason, play } from '../../../src/economy.js';
import { BOTS } from '../../../src/bots.js';
import { cloneState } from '../../../src/agent.js';
import { makeRng } from '../../../src/rng.js';
export const futureSeed = (state, j, salt = 0) => (state.seedOf * 7919 + state.season * 104729 + j * 1299709 + 17 + salt * 15485863) >>> 0;
export function candidateCells(state) {
  const legal = [...state.cells.values()].filter((c) => canPlace(state, c.x, c.y)), around = (c, f) => inRange(state, c.x, c.y, 1).reduce((a, n) => a + f(n), 0);
  const best = (f) => [...legal].map((c) => [f(c), c]).sort((a, b) => b[0] - a[0]).slice(0, 4).map((x) => x[1]), trees = (c) => around(c, (n) => (n.tree ? 1 : 0));
  return [...new Set([...best(trees), ...best((c) => trees(c) + 2 * (c.m0 + c.mc)), ...best((c) => trees(c) + around(c, (n) => n.p) / 8)])];
}
// Value of one option after h seasons with farmer follow-ups. marks: horizons to record. Returns the mean over futures.
export function value(state, put, marks, { salt = 0, futures = 2 } = {}) {
  const out = Object.fromEntries(marks.map((m) => [m, 0])), h = Math.max(...marks);
  for (let j = 0; j < futures; j++) {
    const s = cloneState(state); s.rng = makeRng(futureSeed(state, j, salt)); s.distributionRng = (futureSeed(state, j, salt) ^ 0x2545f491) >>> 0;
    const before = s.vitality; put(s); BOTS.farmer(s); endSeason(s); if (marks.includes(1)) out[1] += s.vitality - before;
    for (let i = 2; i <= h; i++) { startSeason(s); BOTS.farmer(s); endSeason(s); if (marks.includes(i)) out[i] += s.vitality - before; }
  }
  for (const m of marks) out[m] /= futures;
  return out;
}
export function plan8(state) {
  const cells = candidateCells(state), seen = new Set(); let top = null;
  state.hand.forEach((card, index) => { if (seen.has(card.name)) return; seen.add(card.name);
    for (const cell of cells) { const v = value(state, (s) => play(s, { from: 'hand', index, x: cell.x, y: cell.y }), [8])[8]; if (!top || v > top.v) top = { v, index, cell }; } });
  if (top) { state.picks.push([state.hand[top.index].name, top.cell.x, top.cell.y]); play(state, { from: 'hand', index: top.index, x: top.cell.x, y: top.cell.y }); }
  BOTS.farmer(state);
}
