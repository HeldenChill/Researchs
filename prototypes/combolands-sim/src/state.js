import { makeRng } from './rng.js';

export const DEFAULT_SWITCHES = { cq7: 'atRun', cq8: 'pushAll' };

export function makeState({ w, h, seed, switches }) {
  const cells = [];
  for (let i = 0; i < w * h; i++) cells.push({ terrain: 'ocean', base: null, top: null });
  return {
    w, h, cells, rev: 0, week: 1, enchant: 1, score: 0, gold: 0, potions: 0, blueprints: 0, votes: 0, upgrades: 0, heirloomValue: 0, heirlooms: 0, paints: 0, packs: 0, rerolls: 0, removes: 0,
    rng: makeRng(seed), nextId: 1,
    switches: { ...DEFAULT_SWITCHES, ...(switches || {}) },
    events: [], log: [], offboard: [],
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
  // CL-12 P1-e: the removed piece rides along (not enumerable: event shape unchanged) so it can hear its own removal.
  s.events.push(Object.defineProperty({ type: 'removed', kind: piece.kind, x: piece.x, y: piece.y, sourceId }, 'piece', { value: piece }));
}

const clonePiece = (p) => (p ? { ...p, counters: { ...p.counters } } : null);

// Deep copy for look-ahead. The copy starts with an empty log and no pending events.
export function cloneState(s) {
  const { rng, cells, switches, log, events, offboard, ...rest } = s;
  return {
    ...rest,
    offboard: (offboard ?? []).map(clonePiece),
    cells: cells.map((c) => ({ terrain: c.terrain, base: clonePiece(c.base), top: clonePiece(c.top) })),
    switches: { ...switches }, events: [], log: [], rng: rng.clone(),
  };
}

// CL-17 P5-a: off-board pieces (no tile): councillors in the 'council' area, equipped heirlooms in 'equipped'.
export function seat(s, kind, area) {
  let p = s.offboard.find((q) => q.kind === kind && q.layer === area);
  if (!p) {
    p = { id: s.nextId++, kind, x: -1, y: -1, layer: area, counters: { votes: 0 }, runs: 0, placedWeek: s.week };
    s.offboard.push(p);
    s.rev++;
  }
  return p;
}
export const equip = (s, kind) => seat(s, kind, 'equipped');
// CL-17 P5-j: a paint (a Modifier row name) on a piece; args for Ghost Paint ({ from, to }, P5-k).
export function paintPiece(s, piece, paint, args = null) {
  piece.paint = paint;
  piece.paintArgs = args;
  s.rev++;
}
export const seated = (s) => s.offboard.filter((p) => p.layer === 'council');
// A vote seats the councillor if needed, adds 1, and sends 'voted' (CL-17 P5-b runs its vote rules).
export function castVote(s, kind, sourceId = null) {
  const p = seat(s, kind, 'council');
  p.counters.votes++;
  s.rev++;
  s.events.push({ type: 'voted', kind, votes: p.counters.votes, x: -1, y: -1, sourceId });
  return p;
}

// Change a piece's kind in place (transform). Resets nothing else; caller sets counters.
export function transformPiece(s, piece, kind) {
  piece.kind = kind;
  s.rev++;
}
