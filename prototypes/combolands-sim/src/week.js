// One week, in the order of file 03 section 5.1.
import { allPieces, cellAt, createPiece, removePiece, transformPiece } from './state.js';
import { customHandlers } from './rows/custom.js';
import { rowOf, targetsOf, pickTargets, multOf, waitOf, matchFilter, tileInReach, initPiece } from './words.js';

export const TIERS = ['earliest', 'early', 'standard', 'late', 'latest'];
export const MAX_RUNS_PER_WEEK = 100000;

const exists = (s, piece) => cellAt(s, piece.x, piece.y)?.[piece.layer] === piece;

export function roundEven(x) {
  const f = Math.floor(x), d = x - f;
  if (d < 0.5) return f;
  if (d > 0.5) return f + 1;
  return f % 2 === 0 ? f : f + 1;
}

const nonPassiveRules = (piece) => rowOf(piece.kind).rules.map((r, i) => (r.when.kind === 'passive' ? -1 : i)).filter((i) => i >= 0);

function pushChildren(s, ctx, children) {
  ctx.stack.push(...(s.switches.cq8 === 'resolveEach' ? children.slice().reverse() : children));
}

// Events since the last call become signal runs for buildings that listen to them.
function deliverEvents(s, causeId) {
  const evs = s.events;
  s.events = [];
  const out = [];
  for (const ev of evs) {
    for (const piece of allPieces(s)) {
      if (ev.sourceId === piece.id) continue;
      rowOf(piece.kind).rules.forEach((rule, i) => {
        const w = rule.when;
        if (w.kind !== 'signal' || w.event !== ev.type) return;
        const reach = w.reach ?? (w.range ? 'range' : 'adjacent');
        if (!tileInReach(s, piece, { reach, range: w.range, direction: w.direction }, ev.x, ev.y)) return;
        const subject = (s.cells[ev.y * s.w + ev.x].top ?? s.cells[ev.y * s.w + ev.x].base);
        const t = { x: ev.x, y: ev.y, piece: subject && subject.kind === ev.kind ? subject : { id: -1, kind: ev.kind, x: ev.x, y: ev.y, layer: 'top', counters: {} } };
        if (w.filter && !matchFilter(s, t, w.filter, { self: piece })) return;
        out.push({ piece, kind: 'signal', rules: [i], causeId, sourceId: ev.sourceId, event: ev });
      });
    }
  }
  return out;
}

function executeRule(s, piece, rule, item, entryId) {
  let value = 0, prevOk = true, removed = 0, created = 0, nTargets = 0;
  const children = [];
  const tctx = { sourceId: item.sourceId, event: item.event };
  const pick = (sel) => pickTargets(s, piece, targetsOf(s, piece, sel, tctx), sel);
  const ruleTargets = rule.select ? pick(rule.select) : [];
  nTargets = ruleTargets.length;
  for (const d of rule.do) {
    if (d.onlyIfPrevious && !prevOk) continue;
    // Targets were picked before earlier effects ran; drop pieces an earlier effect removed.
    const tg = (d.select ? pick(d.select) : ruleTargets).filter((t) => !t.piece || exists(s, t.piece));
    switch (d.word) {
      case 'add': {
        const n = d.per === 'target' ? tg.length : d.per === 'removed' ? removed : d.per === 'created' ? created : 1;
        const amount = d.value * n;
        if ((d.to ?? 'score') === 'score') value += amount; else s[d.to] += amount;
        prevOk = true;
        break;
      }
      case 'boost': {
        let any = false;
        for (const t of tg) if (t.piece) { t.piece.counters.mult = (t.piece.counters.mult || 0) + d.value; any = true; }
        prevOk = any;
        break;
      }
      case 'change': {
        let n = 0;
        for (const t of tg) {
          if (d.op === 'remove' && t.piece) { removePiece(s, t.piece, piece.id); removed++; n++; }
          else if (d.op === 'create') {
            const kind = d.kind === 'event' ? item.event.kind : d.kind;
            if (t.piece) removePiece(s, t.piece, piece.id);
            const np = createPiece(s, kind, t.x, t.y, rowOf(kind).layer ?? 'top', piece.id);
            initPiece(s, np);
            created++; n++;
          } else if (d.op === 'transform' && t.piece) { transformPiece(s, t.piece, d.kind); initPiece(s, t.piece); n++; }
        }
        prevOk = n > 0;
        break;
      }
      case 'activate': {
        let any = false;
        for (const t of tg) {
          if (!t.piece || rowOf(t.piece.kind).activatable === false) continue;
          children.push({ piece: t.piece, kind: 'activate', rules: nonPassiveRules(t.piece), causeId: entryId, sourceId: piece.id });
          any = true;
        }
        prevOk = any;
        break;
      }
      case 'modify': {
        let any = false;
        for (const t of tg) {
          if (!t.piece) continue;
          const c = t.piece.counters;
          if (d.what === 'range') c.rangeBonus = (c.rangeBonus || 0) + d.by;
          else if (d.what === 'wait') c.waitCut = (c.waitCut || 0) - d.by;
          else if (d.what === 'targets') c.targets = (c.targets || 0) + d.by;
          else if (d.what === 'timer') c.wait0 = Math.max(0, (c.wait0 ?? 0) + d.by);
          else continue;
          s.rev++; // counters feed range and passive targets; invalidate the caches
          any = true;
        }
        prevOk = any;
        break;
      }
      case 'custom': {
        const r = customHandlers[d.name](s, piece, { item, targets: tg });
        value += r.value ?? 0;
        prevOk = r.ok;
        break;
      }
      default: throw new Error(`unknown do word ${d.word}`);
    }
  }
  return { value, children, targets: nTargets };
}

function runItem(s, ctx, item) {
  const piece = item.piece;
  if (!exists(s, piece)) return;
  if (++ctx.count > MAX_RUNS_PER_WEEK) { ctx.terminated = false; ctx.stack.length = 0; return; }
  const row = rowOf(piece.kind);
  const entry = { id: s.log.length + 1, week: s.week, building: piece.kind, pieceId: piece.id, kind: item.kind, causeId: item.causeId, targets: 0, raw: 0, mult: 1, score: 0, refusedByCap: false, counted: false };
  s.log.push(entry);
  ctx.pieceOf.set(entry.id, piece);
  if (piece.runs >= (row.cap ?? 10)) { entry.refusedByCap = true; return; }
  const mult0 = multOf(s, piece);
  let children = [];
  for (const i of item.rules) {
    const rule = row.rules[i];
    const r = executeRule(s, piece, rule, item, entry.id);
    entry.raw += r.value; entry.targets += r.targets;
    children.push(...r.children);
    if (item.kind === 'base' && rule.when.kind === 'every') piece.counters[`wait${i}`] = waitOf(s, piece, rule.when.n);
  }
  if (s.switches.cq7 === 'atRun') { entry.mult = mult0; entry.score = roundEven(entry.raw * mult0); } else entry.mult = null;
  // Owner pick 1 (2026-12-15): every run that is not refused counts toward the cap, zero-score runs included.
  piece.runs++; entry.counted = true;
  s.events.push({ type: 'ran', kind: piece.kind, x: piece.x, y: piece.y, sourceId: piece.id });
  children = [...children, ...deliverEvents(s, entry.id)];
  pushChildren(s, ctx, children);
}

function drain(s, ctx) {
  while (ctx.stack.length && ctx.terminated) runItem(s, ctx, ctx.stack.pop());
}

// Indexes of the every-rules of a piece that fire at the end of this week.
export function dueRuleIndexes(s, piece) {
  const idx = [];
  rowOf(piece.kind).rules.forEach((rule, i) => {
    if (rule.when.kind !== 'every') return;
    const placedNow = piece.placedWeek === s.week && rule.when.alsoOnPlaceWeek !== false;
    if (piece.counters[`wait${i}`] === 0 || placedNow) idx.push(i);
  });
  return idx;
}

export function playWeek(s, move) {
  const startLog = s.log.length;
  const ctx = { stack: [], count: 0, terminated: true, pieceOf: new Map() };
  const dueIds = [];
  s.events = [];

  if (move) {
    const np = createPiece(s, move.kind, move.x, move.y, rowOf(move.kind).layer ?? 'top');
    initPiece(s, np);
    dueIds.push(np.id);
    pushChildren(s, ctx, deliverEvents(s, null)); // listeners run after the building's own on-create
    const placed = rowOf(np.kind).rules.map((r, i) => (r.when.kind === 'placed' ? i : -1)).filter((i) => i >= 0);
    if (placed.length) ctx.stack.push({ piece: np, kind: 'base', rules: placed, causeId: null, sourceId: null });
    drain(s, ctx);
  }

  for (const tier of TIERS) {
    const items = [];
    for (const piece of allPieces(s)) {
      const row = rowOf(piece.kind);
      if (row.tier !== tier) continue;
      const idx = dueRuleIndexes(s, piece);
      if (idx.length) { items.push({ piece, kind: 'base', rules: idx, causeId: null, sourceId: null }); dueIds.push(piece.id); }
    }
    for (const item of s.rng.shuffle(items)) { ctx.stack.push(item); drain(s, ctx); }
    if (!ctx.terminated) break;
  }

  const entries = s.log.slice(startLog);
  if (s.switches.cq7 === 'atWeekEnd') {
    for (const e of entries) {
      if (e.refusedByCap) continue;
      e.mult = multOf(s, ctx.pieceOf.get(e.id));
      e.score = roundEven(e.raw * e.mult);
    }
  }
  const score = entries.reduce((a, e) => a + e.score, 0) * s.enchant;
  s.score += score;
  s.enchant = Math.max(1, s.enchant - 0.1);
  let runnable = 0, atCap = 0;
  for (const piece of allPieces(s)) {
    const row = rowOf(piece.kind);
    if (row.rules.some((r) => r.when.kind !== 'passive')) { runnable++; if (piece.runs >= (row.cap ?? 10)) atCap++; }
  }
  for (const piece of allPieces(s)) {
    piece.runs = 0;
    for (const k of Object.keys(piece.counters)) if (/^wait\d+$/.test(k) && piece.counters[k] > 0) piece.counters[k]--;
  }
  s.week++;
  return { score, runs: entries, terminated: ctx.terminated, due: dueIds, cap: { runnable, atCap } };
}
