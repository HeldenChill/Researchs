// One week, in the order of file 03 section 5.1.
import { allPieces, cellAt, createPiece, removePiece, transformPiece, castVote } from './state.js';
import { customHandlers } from './rows/custom.js';
import { rowOf, allRowsOf, targetsOf, pickTargets, multOf, waitOf, matchFilter, tileInReach, initPiece, terrainIn } from './words.js';

export const TIERS = ['earliest', 'early', 'standard', 'late', 'latest'];
export const MAX_RUNS_PER_WEEK = 100000;

const exists = (s, piece) => (piece.x < 0 ? s.offboard.includes(piece) : cellAt(s, piece.x, piece.y)?.[piece.layer] === piece);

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
    // CL-12 P1-e: a removed piece hears its own removal (reach self) once, after it left the board.
    if (ev.type === 'removed' && ev.piece) {
      rowOf(ev.piece.kind).rules.forEach((rule, i) => {
        if (rule.when.kind === 'signal' && rule.when.event === 'removed' && rule.when.reach === 'self') {
          out.push({ piece: ev.piece, kindAt: ev.piece.kind, kind: 'signal', rules: [i], causeId, sourceId: ev.sourceId, event: ev, afterRemoval: true });
        }
      });
    }
    // CL-17 P5-b: a vote runs the councillor's own vote rules whose n matches its new count.
    if (ev.type === 'voted') {
      const cp = s.offboard.find((q) => q.kind === ev.kind && q.layer === 'council');
      rowOf(ev.kind).rules.forEach((rule, i) => {
        const n = rule.when.kind === 'vote' ? [].concat(rule.when.n) : [];
        if (n.some((k) => k === ev.votes || (k === '5+' && ev.votes >= 5))) out.push({ piece: cp, kindAt: cp.kind, kind: 'signal', rules: [i], causeId, sourceId: ev.sourceId, event: ev });
      });
      continue;
    }
    for (const piece of [...allPieces(s), ...s.offboard]) {
      if (ev.sourceId === piece.id) continue;
      rowOf(piece.kind).rules.forEach((rule, i) => {
        const w = rule.when;
        // CL-15 P3-k, CL-23: 'changed' hears creates and removes too (op create, remove); transform and grow emit 'changed'.
        if ((rule.minVotes ?? 0) > (piece.counters.votes ?? 0)) return; // CL-17 P5-c
        if (w.cause === 'move' && ev.sourceId != null) return; // CL-17 P5-g, CL-24: only what a placement move built
        if (w.kind !== 'signal' || !(w.event === ev.type || (w.event === 'changed' && ['created', 'removed'].includes(ev.type)))) return;
        const reach = w.reach ?? (w.range ? 'range' : 'adjacent');
        // CL-15 P3-d: cause 'source' (CL-24, was bySource) tests reach on the piece that caused the change (none for a move).
        if (w.cause === 'source') {
          const src = ev.sourceId == null ? null : allPieces(s).find((q) => q.id === ev.sourceId);
          if (!src || !tileInReach(s, piece, { reach, range: w.range, direction: w.direction }, src.x, src.y)) return;
        } else if (!tileInReach(s, piece, { reach, range: w.range, direction: w.direction }, ev.x, ev.y)) return;
        const subject = (s.cells[ev.y * s.w + ev.x].top ?? s.cells[ev.y * s.w + ev.x].base);
        const t = { x: ev.x, y: ev.y, piece: subject && subject.kind === ev.kind ? subject : { id: -1, kind: ev.kind, x: ev.x, y: ev.y, layer: 'top', counters: {} } };
        if (w.reach === 'self' && w.event === 'removed') return; // only the removed piece itself, above
        if (w.filter && !matchFilter(s, t, w.filter, { self: piece, event: ev })) return;
        out.push({ piece, kindAt: piece.kind, kind: 'signal', rules: [i], causeId, sourceId: ev.sourceId, event: ev });
      });
    }
  }
  return out;
}

// Councillor choice for a vote from a rule. Unlocks and the draw are out of scope: every council row counts as unlocked.
function pickCouncillor(s, piece, how, item) {
  const isCouncil = (k) => rowOf(k).guild === 'Council';
  const seatedKinds = s.offboard.filter((p) => p.layer === 'council').map((p) => p.kind);
  let pool;
  if (how === 'matchingSeated') {
    const subj = item.event ? (cellAt(s, item.event.x, item.event.y)?.top ?? cellAt(s, item.event.x, item.event.y)?.base) : null;
    const tags = subj ? rowOf(subj.kind).tags : [];
    pool = seatedKinds.filter((k) => (rowOf(k).councilTargets ?? []).some((t) => tags.includes(t)));
  } else if (how === 'randomOtherSeated') pool = seatedKinds.filter((k) => k !== piece.kind);
  else if (how === 'randomSeated') pool = seatedKinds; // Statue (council guide: a vote for a seated councillor)
  else pool = [...new Set(allRowsOf(isCouncil))].filter((k) => k !== piece.kind);
  return pool.length ? s.rng.pick(pool) : null;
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
    if (d.chance != null && !(s.rng.next() < d.chance)) { prevOk = false; continue; } // CL-15 P3-c
    // CL-15 P3-n: the step runs only if a target the rule picked (before any removal) matches.
    // CL-19: step `if` is a select that must find a target; from 'targets' tests the targets the rule picked (no new pick).
    if (d.if && !(d.if.from === 'targets'
      ? ruleTargets.some((t) => t.piece && matchFilter(s, t, d.if.filter, { self: piece }))
      : targetsOf(s, piece, d.if, tctx).length > 0)) continue;
    // Targets were picked before earlier effects ran; drop pieces an earlier effect removed.
    const tg = (d.select ? pick(d.select) : ruleTargets).filter((t) => !t.piece || exists(s, t.piece));
    switch (d.word) {
      case 'add': {
        let n = d.per === 'target' ? tg.length : d.per === 'removed' ? removed : d.per === 'created' ? created : 1;
        // CL-20: per { select?, count?, each? }: count the rule targets (or a select), pieces or distinct kinds, per each.
        if (d.per && typeof d.per === 'object') {
          const pool = d.per.select ? targetsOf(s, piece, d.per.select, tctx) : tg;
          if (d.per.count === 'kinds') {
            const names = new Set(pool.filter((t) => t.piece).map((t) => t.piece.kind));
            if (d.per.includeSelf) names.add(piece.kind);
            n = names.size;
          } else n = pool.length;
          if (d.per.each) n = Math.floor(n / d.per.each);
        }
        const v = readValue(s, piece, d.value, item);
        const amount = v * n;
        if (d.to === 'councilVote') { // CL-17 P5-a: votes from rules (Politician, Spymaster, Statuette)
          for (let k = 0; k < amount; k++) { const c = pickCouncillor(s, piece, d.councillor, item); if (c) castVote(s, c, piece.id); }
        } else if (d.to === 'store') piece.counters.store = (piece.counters.store || 0) + amount; // CL-20: own piece store
        else if ((d.to ?? 'score') === 'score') value += amount;
        else {
          s[d.to] += amount;
          // CL-15 P3-i: a gain on a town counter is a signal at the earner's tile.
          if (amount > 0) s.events.push({ type: 'added', to: d.to, amount, kind: piece.kind, x: piece.x, y: piece.y, sourceId: piece.id });
        }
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
        let n = 0, tiles = tg, copyKind = null;
        // CL-14 P2-c: create kind 'target' copies the rule's picked piece, only onto tiles its placedOn allows.
        if (d.op === 'create' && d.kind === 'target') {
          copyKind = ruleTargets.find((t) => t.piece)?.piece.kind;
          if (!copyKind) { prevOk = false; break; }
          const ok = rowOf(copyKind).placedOn ?? ['ground', 'sand'];
          tiles = pickTargets(s, piece, targetsOf(s, piece, d.select, tctx).filter((t) => terrainIn(s, t.x, t.y, ok)), d.select);
        }
        for (const t of tiles) {
          if (t.piece && rowOf(t.piece.kind).unremovable && (d.op === 'remove' || d.op === 'create')) continue; // CL-15 P3-j
          if (d.op === 'remove' && t.piece) { removePiece(s, t.piece, piece.id); removed++; n++; }
          else if (d.op === 'create') {
            const kind = copyKind ?? (d.kind === 'event' ? item.event.kind : d.kind);
            if (t.piece) removePiece(s, t.piece, piece.id);
            const np = createPiece(s, kind, t.x, t.y, rowOf(kind).layer ?? 'top', piece.id);
            initPiece(s, np);
            created++; n++;
          } else if (d.op === 'transform' && t.piece) {
            transformPiece(s, t.piece, d.kind); initPiece(s, t.piece); n++;
            s.events.push({ type: 'changed', op: 'transform', kind: t.piece.kind, x: t.piece.x, y: t.piece.y, sourceId: piece.id }); // CL-15 P3-k
            // CL-14 P2-b: a piece its own rule transforms has grown.
            if (t.piece.id === piece.id) s.events.push({ type: 'changed', op: 'grow', kind: piece.kind, x: piece.x, y: piece.y, sourceId: piece.id });
          }
        }
        prevOk = n > 0;
        break;
      }
      case 'activate': {
        let any = false;
        for (const t of tg) {
          if (!t.piece || rowOf(t.piece.kind).activatable === false) continue;
          children.push({ piece: t.piece, kindAt: t.piece.kind, kind: 'activate', rules: nonPassiveRules(t.piece), causeId: entryId, sourceId: piece.id });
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

// CL-20: value is a number or { read, times }: a town counter, this piece's store, or the signal's score after Mult.
function readValue(s, piece, value, item) {
  if (typeof value !== 'object' || value === null) return value;
  const r = value.read;
  const base = r.startsWith('counter:') ? (s[r.slice(8)] ?? 0) : r === 'store' ? (piece.counters.store || 0) : r === 'event' ? (item.event?.amountAfterMult ?? 0) : 0;
  return base * (value.times ?? 1);
}

function runItem(s, ctx, item) {
  const piece = item.piece;
  if (!exists(s, piece) && !item.afterRemoval) return;
  if (++ctx.count > MAX_RUNS_PER_WEEK) { ctx.terminated = false; ctx.stack.length = 0; return; }
  // A piece that changed kind after this run was queued (a Crop grew) skips it: rule indices belong to the old kind.
  if (item.kindAt && item.kindAt !== piece.kind) return;
  const row = rowOf(piece.kind);
  // CL-15 P3-a, CL-19: a rule with if runs only if that select finds a target; an activation skips the check.
  if (item.kind !== 'activate') {
    const kept = item.rules.filter((i) => !row.rules[i].if || targetsOf(s, piece, row.rules[i].if, { event: item.event }).length > 0);
    for (const i of item.rules) if (!kept.includes(i) && item.kind === 'base' && row.rules[i].when.kind === 'every') piece.counters[`wait${i}`] = waitOf(s, piece, row.rules[i].when.n);
    if (kept.length === 0) return;
    item = { ...item, rules: kept };
  }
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
  // CL-12 P1-f: a run that scored sends its raw amount (before Mult).
  // CL-14 P2-o: it also carries the amount after the Mult at run time (roundEven(raw x Mult)).
  if (entry.raw !== 0) s.events.push({ type: 'added', to: 'score', amount: entry.raw, amountAfterMult: roundEven(entry.raw * mult0), kind: piece.kind, x: piece.x, y: piece.y, sourceId: piece.id });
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

  // CL-15 P3-g: building a stacksOnSelf kind on its own kind raises the level of the piece there.
  const under = move && !move.vote && rowOf(move.kind).stacksOnSelf ? cellAt(s, move.x, move.y).top : null;
  if (move?.vote) { // CL-17 P5-b: a vote as a move
    castVote(s, move.vote);
    pushChildren(s, ctx, deliverEvents(s, null));
    drain(s, ctx);
  } else if (under && under.kind === move.kind) {
    under.counters.level = (under.counters.level || 0) + 1;
    s.rev++;
  } else if (move) {
    const np = createPiece(s, move.kind, move.x, move.y, rowOf(move.kind).layer ?? 'top');
    initPiece(s, np);
    dueIds.push(np.id);
    pushChildren(s, ctx, deliverEvents(s, null)); // listeners run after the building's own on-create
    const placed = rowOf(np.kind).rules.map((r, i) => (r.when.kind === 'placed' ? i : -1)).filter((i) => i >= 0);
    if (placed.length) ctx.stack.push({ piece: np, kindAt: np.kind, kind: 'base', rules: placed, causeId: null, sourceId: null });
    drain(s, ctx);
  }

  for (const tier of TIERS) {
    const items = [];
    for (const piece of allPieces(s)) {
      const row = rowOf(piece.kind);
      if (row.tier !== tier) continue;
      const idx = dueRuleIndexes(s, piece);
      if (idx.length) { items.push({ piece, kindAt: piece.kind, kind: 'base', rules: idx, causeId: null, sourceId: null }); dueIds.push(piece.id); }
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
