import { makeState, createPiece } from './state.js';

export const VARIANTS = { dense: { forest: 0.1, rocks: 0.1 }, sparse: { forest: 0.05, rocks: 0.05 } };

export function makeIsland({ w, h, seed, variant, switches }) {
  const s = makeState({ w, h, seed, switches });
  const interior = [];
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      s.cells[y * w + x].terrain = s.rng.next() < 0.5 ? 'ground' : 'sand';
      interior.push({ x, y });
    }
  const v = VARIANTS[variant];
  const nF = Math.round(v.forest * interior.length), nR = Math.round(v.rocks * interior.length);
  const order = s.rng.shuffle(interior);
  order.slice(0, nF).forEach((p) => createPiece(s, 'Forest', p.x, p.y));
  order.slice(nF, nF + nR).forEach((p) => createPiece(s, 'Rocks', p.x, p.y));
  s.events = [];
  return s;
}
