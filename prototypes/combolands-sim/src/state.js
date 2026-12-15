import { makeRng } from './rng.js';

export const DEFAULT_SWITCHES = { cq7: 'atRun', cq8: 'pushAll' };

export function makeState({ w, h, seed, switches }) {
  const cells = [];
  for (let i = 0; i < w * h; i++) cells.push({ terrain: 'ocean', base: null, top: null });
  return {
    w, h, cells, rev: 0, week: 1, enchant: 1, score: 0, gold: 0, packs: 0, rerolls: 0, removes: 0,
    rng: makeRng(seed), nextId: 1,
    switches: { ...DEFAULT_SWITCHES, ...(switches || {}) },
    events: [], log: [],
  };
}

export function cellAt(s, x, y) {
  if (x < 0 || y < 0 || x >= s.w || y >= s.h) return null;
  return s.cells[y * s.w + x];
}

export function pieceAt(s, x, y) {
  const c = cellAt(s, x, y);
  return c ? (c.top ?? c.base) : null;
}

const piecesCache = new WeakMap();
// Pieces ordered by id. Cached per revision; callers must not modify the returned array.
export function allPieces(s) {
  const hit = piecesCache.get(s);
  if (hit && hit.rev === s.rev) return hit.arr;
  const arr = [];
  for (const c of s.cells) { if (c.base) arr.push(c.base); if (c.top) arr.push(c.top); }
  arr.sort((a, b) => a.id - b.id);
  piecesCache.set(s, { rev: s.rev, arr });
  return arr;
}

export function createPiece(s, kind, x, y, layer = 'top', sourceId = null) {
  const old = cellAt(s, x, y)[layer];
  if (old) removePiece(s, old, sourceId); // never overwrite silently
  const piece = { id: s.nextId++, kind, x, y, layer, counters: {}, runs: 0, placedWeek: s.week };
  cellAt(s, x, y)[layer] = piece;
  s.rev++;
  s.events.push({ type: 'created', kind, x, y, sourceId });
  return piece;
}

export function removePiece(s, piece, sourceId = null) {
  const c = cellAt(s, piece.x, piece.y);
  if (c[piece.layer] !== piece) return;
  c[piece.layer] = null;
  s.rev++;
  s.events.push({ type: 'removed', kind: piece.kind, x: piece.x, y: piece.y, sourceId });
}

const clonePiece = (p) => (p ? { ...p, counters: { ...p.counters } } : null);

// Deep copy for look-ahead. The copy starts with an empty log and no pending events.
export function cloneState(s) {
  const { rng, cells, switches, log, events, ...rest } = s;
  return {
    ...rest,
    cells: cells.map((c) => ({ terrain: c.terrain, base: clonePiece(c.base), top: clonePiece(c.top) })),
    switches: { ...switches }, events: [], log: [], rng: rng.clone(),
  };
}

// Change a piece's kind in place (transform). Resets nothing else; caller sets counters.
export function transformPiece(s, piece, kind) {
  piece.kind = kind;
  s.rev++;
}
