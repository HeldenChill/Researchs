// The only code for the CL-5 words: select (reach, filter, connect), derived values, placement rules.
import { adjacent8, orth4, tilesInRange } from './geometry.js';
import { allPieces, cellAt, pieceAt } from './state.js';

const natureRow = (name, tags, overwritable) => ({ name, tags, tier: 'standard', takesMult: false, activatable: false, overwritable, rules: [] });
export const NATURE_ROWS = [
  natureRow('Forest', ['Nature'], true), natureRow('Rocks', ['Resource'], false),
  natureRow('Ore', ['Resource'], true), natureRow('GoldOre', ['Resource'], true),
  natureRow('Lumber', ['Resource'], true),
];

let REG = new Map();
export function registerRows(rows) {
  REG = new Map();
  for (const r of [...NATURE_ROWS, ...rows]) REG.set(r.name, r);
}
registerRows([]);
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
    for (const piece of allPieces(s)) {
      rowOf(piece.kind).rules.forEach((rule, i) => {
        if (rule.when.kind === 'passive') c.passives.push({ piece, rule, i });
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
      if (passiveTargetIds(s, src).has(piece.id)) out.push(d);
    }
  }
  return out;
}

// ---------- terrain ----------
export function terrainOf(s, x, y) {
  const c = cellAt(s, x, y);
  return (c.base && rowOf(c.base.kind).terrainOverride) || c.terrain;
}

// ---------- derived values ----------
export function tagsOf(s, piece) {
  const tags = [...rowOf(piece.kind).tags];
  for (const d of passiveEffects(s, piece, 'modify', 'tags')) for (const t of d.tags) if (!tags.includes(t)) tags.push(t);
  return tags;
}
export function multOf(s, piece) {
  if (rowOf(piece.kind).takesMult === false) return 1;
  let m = 1 + (piece.counters.mult || 0);
  for (const d of passiveEffects(s, piece, 'boost')) m += d.value;
  return m;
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
      if (q && !seen.has(q.id) && tagsOf0(q).includes('Railway')) stack.push(q);
    }
  }
  return out;
}
const tagsOf0 = (p) => rowOf(p.kind).tags; // static tags only (rails are never made by passives)

function adjacentWithRails(s, piece) {
  const seen = new Set([`${piece.x},${piece.y}`]);
  const out = [];
  const add = (p) => { const k = `${p.x},${p.y}`; if (!seen.has(k)) { seen.add(k); out.push(p); } };
  const base = adjacent8(piece.x, piece.y, s.w, s.h);
  base.forEach(add);
  const rails = base.map((p) => pieceAt(s, p.x, p.y)).filter((q) => q && tagsOf0(q).includes('Railway'));
  if (rails.length) for (const r of railComponent(s, rails)) adjacent8(r.x, r.y, s.w, s.h).forEach(add);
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
    case 'adjacent': return adjacentWithRails(s, piece);
    case 'range': return tilesInRange(piece.x, piece.y, rangeOf(s, piece, select.range, raw), s.w, s.h);
    case 'direction': {
      const [dx, dy] = { below: [0, 1], above: [0, -1], left: [-1, 0], right: [1, 0] }[select.direction];
      const x = piece.x + dx, y = piece.y + dy;
      return cellAt(s, x, y) ? [{ x, y }] : [];
    }
    case 'enclosed': return enclosedTiles(s, piece.kind);
    case 'event': return reachCtx.event ? [{ x: reachCtx.event.x, y: reachCtx.event.y }] : [];
    case 'global': { const out = []; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) out.push({ x, y }); return out; }
    default: throw new Error(`unknown reach ${select.reach}`);
  }
}

export function emptyLand(s, x, y, terrains) {
  const c = cellAt(s, x, y);
  return !c.top && !c.base && (terrains ?? ['ground', 'sand']).includes(terrainOf(s, x, y));
}

export function matchFilter(s, t, filter, ctx = {}) {
  if (!filter) return t.piece != null;
  if (filter.tileEmpty) return emptyLand(s, t.x, t.y, filter.terrain);
  if (filter.tileOrOverwritable) {
    if (emptyLand(s, t.x, t.y, filter.terrain)) return true;
    return t.piece != null && t.piece.layer === 'top' && !!rowOf(t.piece.kind).overwritable;
  }
  const p = t.piece;
  if (!p) return false;
  if (filter.kind && ![].concat(filter.kind).includes(p.kind)) return false;
  if (filter.guild && rowOf(p.kind).guild !== filter.guild) return false;
  if (filter.building && rowOf(p.kind).guild == null) return false;
  if (filter.tags && !filter.tags.some((tag) => tagsOf(s, p).includes(tag))) return false;
  if (filter.notTags && filter.notTags.some((tag) => tagsOf(s, p).includes(tag))) return false;
  if (filter.canBeActivated && rowOf(p.kind).activatable === false) return false;
  if (filter.neighbours?.only === 'self') {
    const around = adjacent8(p.x, p.y, s.w, s.h).map((q) => pieceAt(s, q.x, q.y)).filter(Boolean);
    if (around.length !== 1 || around[0].id !== ctx.self?.id) return false;
  }
  return true;
}

// Targets are tiles with the piece (if any) on them. No random choice here.
export function targetsOf(s, piece, select, ctx = {}) {
  const c = { ...ctx, self: piece };
  const out = [];
  for (const tile of reachTiles(s, piece, select, ctx.raw, ctx)) {
    let p;
    if (select.reach === 'self') p = piece;
    else if (select.reach === 'here') { const cell = cellAt(s, tile.x, tile.y); p = piece.layer === 'base' ? cell.top : cell.base; }
    else p = pieceAt(s, tile.x, tile.y);
    const t = { x: tile.x, y: tile.y, piece: p ?? null };
    if (select.excludeSource && ctx.sourceId != null && t.piece?.id === ctx.sourceId) continue;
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
  const n = select.pick + (select.growsWith === 'targets' ? piece.counters.targets || 0 : 0);
  let pool = targets;
  if (select.preferEmpty) {
    const empties = targets.filter((t) => !t.piece);
    if (empties.length) pool = empties;
  }
  if (pool.length <= n) return pool;
  return s.rng.shuffle(pool).slice(0, n);
}

// ---------- placement rules ----------
function adjacentCount(s, x, y, filter) {
  return adjacent8(x, y, s.w, s.h).filter((p) => matchFilter(s, { x: p.x, y: p.y, piece: pieceAt(s, p.x, p.y) }, filter)).length;
}

export function legalCells(s, kind) {
  const row = rowOf(kind);
  const terrains = row.placedOn ?? ['ground', 'sand'];
  const out = [];
  for (let y = 0; y < s.h; y++) {
    for (let x = 0; x < s.w; x++) {
      const c = cellAt(s, x, y);
      if (c.top) continue;
      if (row.layer === 'base') { if (c.base) continue; }
      else if (c.base && !rowOf(c.base.kind).builtOver) continue;
      if (!terrains.includes(terrainOf(s, x, y))) continue;
      if (row.needs && !row.needs.every((n) => adjacentCount(s, x, y, n.adjacent.filter) >= n.adjacent.min)) continue;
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
export const ROW_KEYS = ['name', 'tags', 'tier', 'cap', 'countsWhenZero', 'activatable', 'takesMult', 'layer', 'placedOn', 'builtOver', 'noDuplicateRange', 'needs', 'guild', 'terrainOverride', 'exemptsDuplicateRange', 'overwritable', 'rules', 'note'];
const RULE_KEYS = ['when', 'select', 'do', 'params', 'note'];
const WHEN_KINDS = ['placed', 'every', 'signal', 'passive'];
const WHEN_KEYS = ['kind', 'n', 'alsoOnPlaceWeek', 'event', 'filter', 'reach', 'range', 'direction'];
const SELECT_KEYS = ['reach', 'range', 'filter', 'pick', 'preferEmpty', 'excludeSource', 'direction', 'growsWith'];
const REACHES = ['adjacent', 'orth', 'range', 'self', 'here', 'direction', 'enclosed', 'event', 'global'];
const FILTER_KEYS = ['tags', 'notTags', 'building', 'kind', 'tileEmpty', 'tileOrOverwritable', 'terrain', 'neighbours', 'canBeActivated', 'guild'];
const DO_COMMON = ['word', 'select', 'onlyIfPrevious'];
const DO_WORDS = { add: [...DO_COMMON, 'value', 'per', 'to'], boost: [...DO_COMMON, 'value'], change: [...DO_COMMON, 'op', 'kind'], activate: [...DO_COMMON], modify: [...DO_COMMON, 'what', 'by', 'stacks', 'tags'], custom: [...DO_COMMON, 'name'] };
const TIERS = ['earliest', 'early', 'standard', 'late', 'latest'];
export const PARAMETER_KEYS = ['tier', 'countsWhenZero', 'activatable', 'takesMult', 'layer', 'guild', 'terrainOverride', 'overwritable', 'alsoOnPlaceWeek', 'pick', 'preferEmpty', 'excludeSource', 'per', 'stacks', 'onlyIfPrevious', 'direction', 'growsWith'];

export function validateRow(row) {
  const errs = [];
  const nm = row.name ?? '?';
  for (const k of Object.keys(row)) if (!ROW_KEYS.includes(k)) errs.push(`${nm}: unknown row key ${k}`);
  if (!TIERS.includes(row.tier)) errs.push(`${nm}: bad tier ${row.tier}`);
  const checkFilter = (f, where) => { if (f) for (const k of Object.keys(f)) if (!FILTER_KEYS.includes(k)) errs.push(`${nm}: unknown filter key ${k} in ${where}`); };
  for (const n of row.needs ?? []) checkFilter(n.adjacent?.filter, 'needs');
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
