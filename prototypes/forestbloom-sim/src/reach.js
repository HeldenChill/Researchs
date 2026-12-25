// Reach shapes (design 2026-12-17-forest-bloom-reach-shapes, RS-1 to RS-4, law L13).
// A range reach is 1 to 3 parts; each part covers cells within r in a shape. Parts add up; a cell counts once.
import { linkOf } from './ground.js';

export const SHAPES = ['square', 'cross', 'diagonal'];

// { range, shape? } or { parts: [{ range, shape? }] } -> parts with shape filled in. Roots and other reaches -> [].
export function reachParts(reach) {
  if (!reach || reach.roots) return [];
  const list = reach.parts ?? [reach];
  return list.map((p) => ({ range: p.range ?? 1, shape: p.shape ?? 'square' }));
}

function partCovers({ range, shape }, dx, dy) {
  const ax = Math.abs(dx), ay = Math.abs(dy);
  if (Math.max(ax, ay) > range) return false;
  if (shape === 'cross') return dx === 0 || dy === 0;
  if (shape === 'diagonal') return ax === ay;
  return true;
}

// Does the reach cover the cell at offset (dx, dy) from its source? The source cell only with a range 0 part.
export function covers(reach, dx, dy) {
  if (dx === 0 && dy === 0) return reachParts(reach).some((p) => p.range === 0);
  return reachParts(reach).some((p) => partCovers(p, dx, dy));
}

// Does the reach of a tree on `from` cover the cell `to`, on the board or through a Burrow? Only itself never goes through.
const goesOut = (reach) => reachParts(reach).some((p) => p.range > 0);
export function reaches(state, reach, from, to) {
  if (covers(reach, to.x - from.x, to.y - from.y)) return true;
  const far = linkOf(state, from.x, from.y);
  return !!far && far.x === to.x && far.y === to.y && goesOut(reach);
}

// Board cells covered, each once, in cell order (y then x), same order as inRange for a square reach. Then the other end of a Burrow.
export function reachCells(state, x, y, reach) {
  const parts = reachParts(reach);
  const r = Math.max(0, ...parts.map((p) => p.range));
  const out = [];
  for (let yy = y - r; yy <= y + r; yy++) for (let xx = x - r; xx <= x + r; xx++) {
    if (!covers(reach, xx - x, yy - y)) continue;
    const c = state.cells.get(`${xx},${yy}`);
    if (c) out.push(c);
  }
  const far = linkOf(state, x, y);
  if (far && goesOut(reach) && !out.includes(far)) out.push(far);
  return out;
}
