// The only code for the CL-5 words: select (reach, filter, connect), derived values, placement rules.
import { adjacent8, orth4, tilesInRange, inRange } from './geometry.js';
import { allPieces, cellAt, pieceAt } from './state.js';
import { rarityOf } from './rows/rarity.js';

const natureRow = (name, tags, overwritable) => ({ name, tags, tier: 'standard', takesMult: false, activatable: false, overwritable, rules: [] });
export const NATURE_ROWS = [
  natureRow('Forest', ['Nature'], true), natureRow('Rocks', ['Resource'], false),
  natureRow('Ore', ['Resource'], true), natureRow('GoldOre', ['Resource'], true),
  natureRow('Lumber', ['Resource'], true),
  // Pass 3 batch 2 (source: "Buildings the Game Creates"): plain map kinds with no rule of their own.
  natureRow('Flowers', ['Nature', 'Flowers'], true), natureRow('Herbs', ['Nature'], true),
  natureRow('Berry Bush', ['Nature', 'Crop'], true), natureRow('Empty Bush', ['Nature', 'Crop'], true),
  { ...natureRow('Fish', ['Nature', 'Fishing'], true), placedOn: ['ocean'] }, // Fish lives on Ocean (P2-c reads placedOn)
];

let REG = new Map();
export function registerRows(rows) {
  REG = new Map();
  for (const r of [...NATURE_ROWS, ...rows]) REG.set(r.name, r);
}
registerRows([]);
export function allRowsOf(pred) { return [...REG.values()].filter((r) => pred(r.name)).map((r) => r.name); }
export function rowOf(kind) {
  const r = REG.get(kind);
  if (!r) throw new Error(`unknown kind ${kind}`);
  return r;
}

// ---------- cache per state revision ----------
const caches = new WeakMap();
function cacheOf(s) {
  let c = caches.get(s);
  if (!c || c.rev !== s.rev) {
    c = { rev: s.rev, passives: null, targets: new Map(), enclosed: new Map(), rails: new Map() };
    caches.set(s, c);
  }
  return c;
}
function passivesOf(s) {
  const c = cacheOf(s);
  if (!c.passives) {
    c.passives = [];
    for (const piece of [...allPieces(s), ...(s.offboard ?? [])]) { // off-board: CL-17 P5-a
      rowOf(piece.kind).rules.forEach((rule, i) => {
        // CL-17 P5-c: a rule with minVotes is active only while its source has that many votes.
        if (rule.when.kind === 'passive' && (piece.counters.votes ?? 0) >= (rule.minVotes ?? 0)) c.passives.push({ piece, rule, i });
      });
    }
  }
  return c.passives;
}
function passiveTargetIds(s, src) {
  const c = cacheOf(s);
  const key = `${src.piece.id}:${src.i}`;
  let ids = c.targets.get(key);
  if (!ids) {
    ids = new Set(targetsOf(s, src.piece, src.rule.select ?? { reach: 'self' }, { raw: true }).map((t) => t.piece?.id));
    c.targets.set(key, ids);
  }
  return ids;
}
function passiveEffects(s, piece, word, what) {
  const out = [];
  const onceSeen = new Set(); // enclosure effects count once per building kind, not once per piece
  for (const src of passivesOf(s)) {
    if (src.rule.select?.reach === 'enclosed') {
      const key = `${src.piece.kind}:${src.i}`;
      if (onceSeen.has(key)) continue;
      onceSeen.add(key);
    }
    for (const d of src.rule.do) {
      if (d.word !== word || (what && d.what !== what)) continue;
      // CL-14 P2-a: to 'self' applies to the source only, scaled by its target count when per 'target'.
      if (d.to === 'self') { if (src.piece.id === piece.id) out.push({ ...d, value: d.value * (d.per === 'target' ? passiveTargetIds(s, src).size : 1) }); continue; }
      if (!passiveTargetIds(s, src).has(piece.id)) continue;
      // CL-14 P2-k: a value read from the game (CL-4 setting): the source's own Mult above 1.
      if (d.per === 'level') out.push({ ...d, value: d.value * (1 + (src.piece.counters.level || 0)) }); // CL-15 P3-g
      else if (d.value?.read === 'councilMult') { // CL-17 P5-d, CL-23 read: the council vote table; Wild buildings get none (source)
        if (piece.paint && rowOf(piece.paint).paint === 'rainbow') continue;
        const v = src.piece.counters.votes ?? 0;
        out.push({ ...d, value: v <= 0 ? 0 : v <= 2 ? 0.25 : v <= 4 ? 0.5 : 0.75 + 0.25 * (v - 5) });
      } else if (d.value?.read === 'ownMultAbove1') out.push({ ...d, value: Math.max(0, multOf(s, src.piece) - 1) }); // CL-20 read
      else out.push(d);
      // CL-20 per: from 'target' counts matching tiles around the receiving piece (adjacent, or its own range), per each
      // (was perAround, CL-17 P5-f); without from it counts the select from the source (was boost per target to self).
      if (d.per && typeof d.per === 'object' && d.per.select) {
        const e = out[out.length - 1], sel = d.per.select;
        const raw = sel.from === 'target' ? aroundCount(s, piece, { filter: sel.filter, range: sel.reach === 'range' ? sel.range : undefined })
          : targetsOf(s, src.piece, sel, { raw: true }).length;
        const k = Math.floor(raw / (d.per.each ?? 1));
        out[out.length - 1] = e.word === 'modify' ? { ...e, by: e.by * k } : { ...e, value: e.value * k };
      }
    }
  }
  return out;
}
function aroundCount(s, piece, pa) {
  const row = rowOf(piece.kind);
  const tiles = pa.range === 'own' ? tilesInRange(piece.x, piece.y, rangeOf(s, piece, row.range ?? row.noDuplicateRange ?? 0), s.w, s.h) : adjacent8(piece.x, piece.y, s.w, s.h);
  return tiles.filter((q) => matchFilter(s, { x: q.x, y: q.y, piece: pieceAt(s, q.x, q.y) }, pa.filter, { raw: true })).length;
}

// CL-14 P2-m: a piece whose passive 'modify reach' targets this piece, and that stands in this piece's range,
// adds a circle of its own range around itself.
function withReachCircles(s, piece, base) {
  let out = base;
  for (const src of passivesOf(s)) {
    for (const d of src.rule.do) {
      if (d.word !== 'modify' || d.what !== 'reach') continue;
      if (!passiveTargetIds(s, src).has(piece.id)) continue;
      // CL-22: anywhere (Stable) skips the check that the modifier stands in the range (Crane).
      if (!d.anywhere && !base.some((t) => t.x === src.piece.x && t.y === src.piece.y)) continue;
      const seen = new Set(out.map((t) => `${t.x},${t.y}`));
      out = [...out, ...tilesInRange(src.piece.x, src.piece.y, d.circle, s.w, s.h).filter((t) => !(t.x === piece.x && t.y === piece.y) && !seen.has(`${t.x},${t.y}`))];
    }
  }
  return out;
}

// ---------- terrain ----------
export function terrainOf(s, x, y) {
  const c = cellAt(s, x, y);
  return (c.base && rowOf(c.base.kind).terrainOverride) || c.terrain;
}
// CL-14 P2-i: 'shore' is derived, an Ocean tile with land on any of its 8 neighbours. It is still Ocean.
export function isShore(s, x, y) {
  return terrainOf(s, x, y) === 'ocean' && adjacent8(x, y, s.w, s.h).some((q) => terrainOf(s, q.x, q.y) !== 'ocean');
}
export function terrainIn(s, x, y, list) {
  return list.includes(terrainOf(s, x, y)) || (list.includes('shore') && isShore(s, x, y));
}

// ---------- derived values ----------
// Base tags: the row's tags plus its rarity (CL-15 P3-e). Passive targets match these only, so a counts-as tag
// cannot feed the passive that grants it (Park, Ocean Shrine: no loop).
export function baseTagsOf(piece) {
  const row = rowOf(piece.kind);
  const r = rarityOf(row);
  return r ? [...row.tags, r] : [...row.tags];
}
// CL-16 P4-d: a passive 'modify guild' (Palisade) replaces the row's guild; the last one wins.
export function guildOf(s, piece) {
  const ds = passiveEffects(s, piece, 'modify', 'guild');
  return ds.length ? ds[ds.length - 1].set : rowOf(piece.kind).guild; // CL-22: guild is a field name, value in set
}
export function tagsOf(s, piece) {
  const tags = baseTagsOf(piece);
  for (const d of passiveEffects(s, piece, 'modify', 'tags')) for (const t of d.tags) if (!tags.includes(t)) tags.push(t);
  return tags;
}
export function multOf(s, piece) {
  // CL-17 P5-l: each passive 'modify sign' flips the sign of the piece's score (applied through its Mult).
  const sign = passiveEffects(s, piece, 'modify', 'sign').length % 2 ? -1 : 1;
  if (rowOf(piece.kind).takesMult === false) return sign;
  let m = 1 + (piece.counters.mult || 0);
  for (const d of passiveEffects(s, piece, 'boost')) m += d.value;
  return m * sign;
}
export function rangeOf(s, piece, base, raw = false) {
  if (!base) return base;
  let r = base + (piece.counters.rangeBonus || 0);
  if (!raw) for (const d of passiveEffects(s, piece, 'modify', 'range')) r += d.by;
  return r;
}
export function waitOf(s, piece, base) {
  let w = base - (piece.counters.waitCut || 0);
  for (const d of passiveEffects(s, piece, 'modify', 'wait')) w += d.by;
  return Math.max(1, w);
}

// ---------- reach, filter, connect ----------
function railComponent(s, rails) {
  // rails: Piece[] adjacent to a piece; returns all orthogonally connected Railway pieces from them
  const seen = new Set(), out = [], stack = [...rails];
  while (stack.length) {
    const r = stack.pop();
    if (seen.has(r.id)) continue;
    seen.add(r.id); out.push(r);
    for (const p of orth4(r.x, r.y, s.w, s.h)) {
      const q = pieceAt(s, p.x, p.y);
      if (q && !seen.has(q.id) && connectsOf(q) === 'orth') stack.push(q);
    }
  }
  return out;
}
const tagsOf0 = (p) => rowOf(p.kind).tags; // static tags only (rails are never made by passives)
// CL-12 P1-c: connect as data. 'orth': orthogonally linked pieces of the same kind join (Railway);
// 'all': every piece of the same kind joins (Portal). The Railway tag still means 'orth'.
const connectsOf = (p) => rowOf(p.kind).connects ?? (tagsOf0(p).includes('Railway') ? 'orth' : null);

function adjacentWithRails(s, piece) {
  const seen = new Set([`${piece.x},${piece.y}`]);
  const out = [];
  const add = (p) => { const k = `${p.x},${p.y}`; if (!seen.has(k)) { seen.add(k); out.push(p); } };
  const base = adjacent8(piece.x, piece.y, s.w, s.h);
  base.forEach(add);
  const links = base.map((p) => pieceAt(s, p.x, p.y)).filter((q) => q && connectsOf(q));
  const group = [];
  const rails = links.filter((q) => connectsOf(q) === 'orth');
  if (rails.length) group.push(...railComponent(s, rails));
  for (const kind of new Set(links.filter((q) => connectsOf(q) === 'all').map((q) => q.kind))) {
    for (const o of allPieces(s)) if (o.kind === kind) { if (o.id !== piece.id) add({ x: o.x, y: o.y }); group.push(o); }
  }
  for (const r of group) adjacent8(r.x, r.y, s.w, s.h).forEach(add);
  return out;
}

function enclosedTiles(s, kind) {
  const c = cacheOf(s);
  if (c.enclosed.has(kind)) return c.enclosed.get(kind);
  const wall = (x, y) => pieceAt(s, x, y)?.kind === kind;
  const outside = new Set(), stack = [];
  const push = (x, y) => { const k = y * s.w + x; if (!outside.has(k) && !wall(x, y)) { outside.add(k); stack.push([x, y]); } };
  for (let x = 0; x < s.w; x++) { push(x, 0); push(x, s.h - 1); }
  for (let y = 0; y < s.h; y++) { push(0, y); push(s.w - 1, y); }
  while (stack.length) {
    const [x, y] = stack.pop();
    for (const p of adjacent8(x, y, s.w, s.h)) push(p.x, p.y);
  }
  const out = [];
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (!outside.has(y * s.w + x) && !wall(x, y)) out.push({ x, y });
  c.enclosed.set(kind, out);
  return out;
}

function reachTiles(s, piece, select, raw, reachCtx = {}) {
  switch (select.reach) {
    case 'self': case 'here': return [{ x: piece.x, y: piece.y }];
    case 'orth': return orth4(piece.x, piece.y, s.w, s.h);
    case 'adjacent': // CL-17 P5-g: from 'event' centres the reach on the signal's tile
      if (select.from === 'event' && reachCtx.event) return adjacent8(reachCtx.event.x, reachCtx.event.y, s.w, s.h);
      return adjacentWithRails(s, piece);
    case 'range': {
      const base = tilesInRange(piece.x, piece.y, rangeOf(s, piece, select.range, raw), s.w, s.h);
      return raw ? base : withReachCircles(s, piece, base);
    }
    case 'direction': {
      const DIRS = { below: [0, 1], above: [0, -1], left: [-1, 0], right: [1, 0] };
      // CL-16 P4-b: 'random' faces one of the 4 directions, picked by the seeded rng.
      const dir = select.direction === 'random' ? ['below', 'above', 'left', 'right'][s.rng.int(4)] : select.direction;
      const [dx, dy] = DIRS[dir];
      const x = piece.x + dx, y = piece.y + dy;
      return cellAt(s, x, y) ? [{ x, y }] : [];
    }
    case 'enclosed': return enclosedTiles(s, piece.kind);
    case 'event': return reachCtx.event ? [{ x: reachCtx.event.x, y: reachCtx.event.y }] : [];
    case 'coveredBy': { // CL-15 P3-b: tiles of pieces whose own range (row key range, else noDuplicateRange) holds this tile, or adjacent
      const out = [];
      for (const q of allPieces(s)) {
        if (q.id === piece.id) continue;
        const dx = piece.x - q.x, dy = piece.y - q.y;
        const adj = Math.abs(dx) <= 1 && Math.abs(dy) <= 1;
        const r0 = rowOf(q.kind).range ?? rowOf(q.kind).noDuplicateRange;
        if (adj || (r0 && inRange(dx, dy, rangeOf(s, q, r0, raw)))) out.push({ x: q.x, y: q.y });
      }
      return out;
    }
    case 'connected': { // CL-15 P3-f: orthogonal flood fill through pieces that match the filter
      const seen = new Set([`${piece.x},${piece.y}`]);
      const out = [];
      const queue = [{ x: piece.x, y: piece.y }];
      while (queue.length) {
        const at = queue.shift();
        for (const q of orth4(at.x, at.y, s.w, s.h)) {
          const k = `${q.x},${q.y}`;
          if (seen.has(k)) continue;
          seen.add(k);
          if (!matchFilter(s, { x: q.x, y: q.y, piece: pieceAt(s, q.x, q.y) }, select.filter, { ...reachCtx, self: piece, raw })) continue;
          out.push(q); queue.push(q);
        }
      }
      return out;
    }
    case 'global': { const out = []; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) out.push({ x, y }); return out; }
    default: throw new Error(`unknown reach ${select.reach}`);
  }
}

export function emptyLand(s, x, y, terrains) {
  const c = cellAt(s, x, y);
  return !c.top && !c.base && terrainIn(s, x, y, terrains ?? ['ground', 'sand']);
}

export function matchFilter(s, t, filter, ctx = {}) {
  if (!filter) return t.piece != null;
  if (filter.tileEmpty) return emptyLand(s, t.x, t.y, filter.terrain);
  if (filter.tileOrOverwritable) {
    if (emptyLand(s, t.x, t.y, filter.terrain)) return true;
    return t.piece != null && t.piece.layer === 'top' && !!rowOf(t.piece.kind).overwritable;
  }
  // CL-12 P1-d: terrain alone tests the tile's terrain, whatever stands on it.
  if (filter.terrain && !terrainIn(s, t.x, t.y, filter.terrain)) return false;
  // CL-12 P1-f: amount tests the score a scored signal carries.
  if (filter.amount === '>0' && !(ctx.event?.amount > 0)) return false;
  if (filter.to && !filter.to.includes(ctx.event?.to)) return false; // CL-23: where an 'added' landed (was counter, CL-15 P3-i)
  if (filter.op) { // CL-23: which change landed; created and removed events carry it by type
    const op = ctx.event?.op ?? (ctx.event?.type === 'created' ? 'create' : ctx.event?.type === 'removed' ? 'remove' : undefined);
    if (!filter.op.includes(op)) return false;
  }
  // CL-15 P3-j: every offset tile holds its kind (offsets from this tile).
  if (filter.pattern && !filter.pattern.every((o) => pieceAt(s, t.x + o.dx, t.y + o.dy)?.kind === o.kind)) return false;
  const p = t.piece;
  if (filter.terrain && Object.keys(filter).every((k) => k === 'terrain' || k === 'amount')) return true;
  if (!p) return false;
  if (filter.kind && ![].concat(filter.kind).includes(p.kind)) return false;
  if (filter.notKind && [].concat(filter.notKind).includes(p.kind)) return false; // CL-14 P2-j
  if (filter.guild && !(p.paint && rowOf(p.paint).paint === 'rainbow') && (ctx.raw ? rowOf(p.kind).guild : guildOf(s, p)) !== filter.guild) return false;
  if (filter.building && rowOf(p.kind).guild == null) return false;
  const tg = ctx.raw ? baseTagsOf(p) : null;
  const wild = p.paint && rowOf(p.paint).paint === 'rainbow'; // CL-17 P5-j: Wild matches every category and guild
  if (filter.painted && !p.paint) return false;
  if (filter.tags && !wild && !filter.tags.some((tag) => (tg ?? tagsOf(s, p)).includes(tag))) return false;
  if (filter.notTags && filter.notTags.some((tag) => (tg ?? tagsOf(s, p)).includes(tag))) return false;
  if (filter.canBeActivated && rowOf(p.kind).activatable === false) return false;
  // CL-17 P5-e: neighbours.tags / neighbours.terrain: some adjacent tile has a piece with one of the tags / that terrain.
  const nbAdj = filter.neighbours && (filter.neighbours.reach ?? 'adjacent') === 'adjacent';
  if (nbAdj && filter.neighbours.tags && !adjacent8(p.x, p.y, s.w, s.h).some((q) => { const n = pieceAt(s, q.x, q.y); return n && filter.neighbours.tags.some((tag) => (ctx.raw ? baseTagsOf(n) : tagsOf(s, n)).includes(tag)); })) return false;
  if (nbAdj && filter.neighbours.terrain && !adjacent8(p.x, p.y, s.w, s.h).some((q) => terrainIn(s, q.x, q.y, filter.neighbours.terrain))) return false;
  // CL-17 P5-h, CL-24: neighbours with reach coveredBy: the tile is in the range of (or adjacent to) a piece with one
  // of the tags (base tags, as before).
  if (filter.neighbours?.reach === 'coveredBy') {
    const covers = reachTiles(s, { id: -1, x: t.x, y: t.y }, { reach: 'coveredBy' }, ctx.raw).map((q) => pieceAt(s, q.x, q.y)).filter(Boolean);
    if (!covers.some((c) => filter.neighbours.tags.some((tag) => baseTagsOf(c).includes(tag)))) return false;
  }
  if (filter.neighbours?.only === 'self') {
    const around = adjacent8(p.x, p.y, s.w, s.h).map((q) => pieceAt(s, q.x, q.y)).filter(Boolean);
    if (around.length !== 1 || around[0].id !== ctx.self?.id) return false;
  }
  return true;
}

// Targets are tiles with the piece (if any) on them. No random choice here.
export function targetsOf(s, piece, select, ctx = {}) {
  // CL-17 P5-k: Ghost Paint swaps one searched tag for another in the painted piece's own selects.
  if (piece.paint && piece.paintArgs && rowOf(piece.paint).paint === 'ghost' && select.filter?.tags?.includes(piece.paintArgs.from)) {
    select = { ...select, filter: { ...select.filter, tags: select.filter.tags.map((t) => (t === piece.paintArgs.from ? piece.paintArgs.to : t)) } };
  }
  const c = { ...ctx, self: piece };
  const out = [];
  for (const tile of reachTiles(s, piece, select, ctx.raw, ctx)) {
    let p;
    if (select.reach === 'self') p = piece;
    else if (select.reach === 'here') { const cell = cellAt(s, tile.x, tile.y); p = piece.layer === 'base' ? cell.top : cell.base; }
    else p = pieceAt(s, tile.x, tile.y);
    const t = { x: tile.x, y: tile.y, piece: p ?? null };
    if (select.excludeSource && ctx.sourceId != null && t.piece?.id === ctx.sourceId) continue;
    if (select.excludeEvent && ctx.event && t.x === ctx.event.x && t.y === ctx.event.y) continue; // CL-14 P2-d
    if (select.reach === 'self' || select.reach === 'here') { if (t.piece) out.push(t); continue; }
    if (matchFilter(s, t, select.filter, c)) out.push(t);
  }
  return out;
}

export function neighboursOf(s, piece, select, ctx = {}) {
  return targetsOf(s, piece, select, ctx).map((t) => t.piece).filter(Boolean);
}

// Random choice with the state's rng. pick: number of targets; extra targets come from counters.targets.
export function pickTargets(s, piece, targets, select) {
  if (select.pick == null || select.pick === 'all') return targets;
  // Passive 'modify targets' (Lumber Axe, CL-17 batch 5) adds to the pick like the counter does.
  const n = select.pick + (select.growsWith === 'targets' ? piece.counters.targets || 0 : 0)
    + passiveEffects(s, piece, 'modify', 'targets').reduce((a, d) => a + d.by, 0);
  let pool = targets;
  if (select.preferEmpty) {
    const empties = targets.filter((t) => !t.piece);
    if (empties.length) pool = empties;
  }
  if (pool.length <= n) return pool;
  return s.rng.shuffle(pool).slice(0, n);
}

// ---------- placement rules ----------
function countMatching(s, tiles, filter) {
  return tiles.filter((p) => matchFilter(s, { x: p.x, y: p.y, piece: pieceAt(s, p.x, p.y) }, filter)).length;
}
// CL-21: one needs entry = { reach, r?, filter, min?, max? }. Reach is a CL-5 reach counted from the cell with plain
// geometry (no rails, no reach circles: nothing is placed yet). min and max are a number or 'all' (every counted tile).
function needTiles(s, x, y, n) {
  switch (n.reach ?? 'adjacent') {
    case 'global': { const out = []; for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) out.push({ x: i, y: j }); return out; }
    case 'orth': return orth4(x, y, s.w, s.h);
    case 'range': return tilesInRange(x, y, n.r, s.w, s.h);
    default: return adjacent8(x, y, s.w, s.h);
  }
}
function needMet(s, x, y, n) {
  const tiles = needTiles(s, x, y, n);
  const k = countMatching(s, tiles, n.filter);
  const bound = (b, dflt) => (b === 'all' ? tiles.length : b ?? dflt);
  return k >= bound(n.min, 0) && k <= bound(n.max, Infinity);
}

export function legalCells(s, kind) {
  const row = rowOf(kind);
  const terrains = row.placedOn ?? ['ground', 'sand'];
  const out = [];
  for (let y = 0; y < s.h; y++) {
    for (let x = 0; x < s.w; x++) {
      const c = cellAt(s, x, y);
      if (c.top && !(row.stacksOnSelf && c.top.kind === kind)) continue; // CL-15 P3-g
      if (row.layer === 'base') { if (c.base) continue; }
      else if (c.base && !rowOf(c.base.kind).builtOver) continue;
      if (!terrainIn(s, x, y, terrains)) continue;
      if (row.needs && !row.needs.every((n) => needMet(s, x, y, n))) continue; // CL-12 P1-a: max
      if (row.noDuplicateRange) {
        const exempt = adjacent8(x, y, s.w, s.h).some((p) => { const q = pieceAt(s, p.x, p.y); return q && rowOf(q.kind).exemptsDuplicateRange; });
        if (!exempt && tilesInRange(x, y, row.noDuplicateRange, s.w, s.h).some((p) => pieceAt(s, p.x, p.y)?.kind === kind)) continue;
      }
      out.push({ x, y });
    }
  }
  return out;
}

// ---------- validation: names every key or word outside the frozen shapes ----------
export const ROW_KEYS = ['name', 'tags', 'tier', 'cap', 'countsWhenZero', 'activatable', 'takesMult', 'layer', 'placedOn', 'builtOver', 'noDuplicateRange', 'needs', 'guild', 'terrainOverride', 'exemptsDuplicateRange', 'overwritable', 'connects', 'range', 'stacksOnSelf', 'unremovable', 'councilTargets', 'paint', 'rules', 'note'];
const RULE_KEYS = ['when', 'select', 'do', 'params', 'note', 'if', 'minVotes'];
const WHEN_KINDS = ['placed', 'every', 'signal', 'passive', 'triggered', 'vote']; // triggered: CL-16 P4-a, runs only on activation
const WHEN_KEYS = ['kind', 'n', 'alsoOnPlaceWeek', 'event', 'filter', 'reach', 'range', 'direction', 'cause'];
const SELECT_KEYS = ['from', 'reach', 'range', 'filter', 'pick', 'preferEmpty', 'excludeSource', 'excludeEvent', 'direction', 'growsWith'];
const REACHES = ['connected', 'coveredBy', 'adjacent', 'orth', 'range', 'self', 'here', 'direction', 'enclosed', 'event', 'global'];
const FILTER_KEYS = ['tags', 'notTags', 'building', 'kind', 'tileEmpty', 'tileOrOverwritable', 'terrain', 'neighbours', 'canBeActivated', 'guild', 'amount', 'notKind', 'to', 'op', 'pattern', 'painted'];
const DO_COMMON = ['word', 'select', 'onlyIfPrevious', 'chance', 'if'];
const DO_WORDS = { add: [...DO_COMMON, 'value', 'per', 'to', 'councillor'], boost: [...DO_COMMON, 'value', 'per', 'to'], change: [...DO_COMMON, 'op', 'kind'], activate: [...DO_COMMON], modify: [...DO_COMMON, 'what', 'by', 'stacks', 'tags', 'circle', 'anywhere', 'set', 'per'], custom: [...DO_COMMON, 'name'] };
const TIERS = ['earliest', 'early', 'standard', 'late', 'latest'];
export const PARAMETER_KEYS = ['tier', 'countsWhenZero', 'activatable', 'takesMult', 'layer', 'guild', 'terrainOverride', 'overwritable', 'alsoOnPlaceWeek', 'pick', 'preferEmpty', 'excludeSource', 'excludeEvent', 'per', 'stacks', 'onlyIfPrevious', 'direction', 'growsWith'];

export function validateRow(row) {
  const errs = [];
  const nm = row.name ?? '?';
  for (const k of Object.keys(row)) if (!ROW_KEYS.includes(k)) errs.push(`${nm}: unknown row key ${k}`);
  if (!TIERS.includes(row.tier)) errs.push(`${nm}: bad tier ${row.tier}`);
  const checkFilter = (f, where) => { if (f) for (const k of Object.keys(f)) if (!FILTER_KEYS.includes(k)) errs.push(`${nm}: unknown filter key ${k} in ${where}`); };
  for (const n of row.needs ?? []) checkFilter(n.filter, 'needs');
  (row.rules ?? []).forEach((rule, i) => {
    for (const k of Object.keys(rule)) if (!RULE_KEYS.includes(k)) errs.push(`${nm}: unknown rule key ${k}`);
    if (!WHEN_KINDS.includes(rule.when?.kind)) errs.push(`${nm}: unknown when ${rule.when?.kind}`);
    for (const k of Object.keys(rule.when ?? {})) if (!WHEN_KEYS.includes(k)) errs.push(`${nm}: unknown when key ${k}`);
    checkFilter(rule.when?.filter, 'when');
    if (rule.select) {
      for (const k of Object.keys(rule.select)) if (!SELECT_KEYS.includes(k)) errs.push(`${nm}: unknown select key ${k}`);
      if (!REACHES.includes(rule.select.reach)) errs.push(`${nm}: unknown reach ${rule.select.reach}`);
      checkFilter(rule.select.filter, 'select');
    }
    for (const d of rule.do ?? []) {
      const keys = DO_WORDS[d.word];
      if (!keys) { errs.push(`${nm}: unknown do word ${d.word}`); continue; }
      for (const k of Object.keys(d)) if (!keys.includes(k)) errs.push(`${nm}: unknown key ${k} on ${d.word}`);
      if (d.select) { if (!REACHES.includes(d.select.reach)) errs.push(`${nm}: unknown reach ${d.select.reach}`); checkFilter(d.select.filter, 'do'); }
    }
  });
  return errs;
}

// Is tile (x,y) inside this piece's reach? Used to deliver signals.
export function tileInReach(s, piece, select, x, y) {
  return reachTiles(s, piece, select, false).some((t) => t.x === x && t.y === y);
}

// Set per-rule wait counters (wait0, wait1, ...) for every-rules. Call when a building appears.
export function initPiece(s, piece) {
  rowOf(piece.kind).rules.forEach((rule, i) => {
    if (rule.when.kind === 'every') piece.counters[`wait${i}`] = waitOf(s, piece, rule.when.n);
  });
}
