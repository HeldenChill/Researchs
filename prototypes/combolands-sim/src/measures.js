// Measures read the run log and a pure prediction. Nothing here changes a real state.
import { allPieces, cloneState, createPiece } from './state.js';
import { rowOf, targetsOf, multOf, initPiece, PARAMETER_KEYS } from './words.js';
import { dueRuleIndexes, playWeek, roundEven } from './week.js';
import { makeRng } from './rng.js';
import { randomAgent, greedyEval } from './agents.js';

export const median = (xs) => {
  if (!xs.length) return null;
  const a = xs.slice().sort((x, y) => x - y), m = a.length >> 1;
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
};

// Score of a rule's `add` words as if every target were found and every change succeeded; no state change.
function pureValue(s, piece, rule) {
  const count = (sel) => {
    const n = targetsOf(s, piece, sel).length;
    if (sel.pick == null || sel.pick === 'all') return n;
    return Math.min(n, sel.pick + (sel.growsWith === 'targets' ? piece.counters.targets || 0 : 0));
  };
  const ruleCount = rule.select ? count(rule.select) : 0;
  const changes = rule.do.some((d) => d.word === 'change');
  let v = 0;
  for (const d of rule.do) {
    if (d.word !== 'add' || (d.to ?? 'score') !== 'score') continue;
    const n = d.per === 'target' ? (d.select ? count(d.select) : ruleCount) : d.per === 'removed' || d.per === 'created' ? (changes ? ruleCount : 0) : 1;
    v += d.value * n;
  }
  return v;
}

// What looking at the layout predicts: each due or newly placed building runs once, no chains.
export function predictWeek(s, move) {
  const c = cloneState(s);
  let placed = null;
  if (move) { placed = createPiece(c, move.kind, move.x, move.y, rowOf(move.kind).layer ?? 'top'); initPiece(c, placed); }
  let total = 0;
  for (const piece of allPieces(c)) {
    const row = rowOf(piece.kind);
    const idx = dueRuleIndexes(c, piece);
    if (piece === placed) row.rules.forEach((r, i) => { if (r.when.kind === 'placed') idx.push(i); });
    if (!idx.length) continue;
    total += roundEven(idx.reduce((a, i) => a + pureValue(c, piece, row.rules[i]), 0) * multOf(c, piece));
  }
  return total;
}

export function branchingRatio(result) {
  const runs = result.runs.filter((e) => !e.refusedByCap);
  return runs.length ? runs.filter((e) => e.causeId != null).length / runs.length : 0;
}

// before: a clone of the state before the week; result: what playWeek returned for that move.
export function weekRecord(before, move, result) {
  const sum = (kind) => result.runs.filter((e) => e.kind === kind).reduce((a, e) => a + e.score, 0);
  const actual = result.score, predicted = predictWeek(before, move);
  const activate = sum('activate'), signal = sum('signal');
  const runs = result.runs.filter((e) => !e.refusedByCap).length;
  return {
    week: before.week, actual, predicted, base: sum('base'), activate, signal,
    other: actual - predicted - activate - signal,
    runs, chainRuns: result.runs.filter((e) => e.kind !== 'base' && !e.refusedByCap).length,
    m: branchingRatio(result), skipped: actual <= 0,
    capShare: result.cap.runnable ? result.cap.atCap / result.cap.runnable : 0,
  };
}

export const chainShare = (r) => (r.skipped ? undefined : 1 - r.predicted / r.actual);
export const activateShare = (r) => (r.skipped ? undefined : r.activate / r.actual);
export const signalShare = (r) => (r.skipped ? undefined : r.signal / r.actual);
export const otherShare = (r) => (r.skipped ? undefined : r.other / r.actual);
export const capSaturation = (records) => median(records.map((r) => r.capShare));

// Runs in the week for a random legal move, on a clone that uses the given random stream.
export function randomRuns(s, hand, seed) {
  const probe = cloneState(s);
  const rm = randomAgent(probe, hand);
  if (!rm) return null;
  const c = cloneState(s);
  c.rng = makeRng(seed);
  return playWeek(c, rm).runs.filter((e) => !e.refusedByCap).length;
}

// Runs in the week for the greedy best move and for a random legal move, same stream, real state untouched.
export function cascadeBestVsRandom(s, hand) {
  const ev = greedyEval(cloneState(s), hand);
  if (!ev) return null;
  return { best: ev.runs, random: randomRuns(s, hand, ev.seed) };
}

const inWeeks = (recs, a, b) => recs.filter((r) => r.week >= a && r.week <= b);
const med = (recs, f) => median(recs.filter((r) => !r.skipped).map(f));

export function summarize(records, cascades = []) {
  const mid = inWeeks(records, 25, 48), late = inWeeks(records, 57, 80);
  const best = median(cascades.map((c) => c.best)), random = median(cascades.map((c) => c.random));
  return {
    weeksMid: mid.length, skippedMid: mid.filter((r) => r.skipped).length,
    chain: med(mid, chainShare), activate: med(mid, activateShare), signal: med(mid, signalShare), other: med(mid, otherShare),
    i6: { best, random, ratio: best == null ? null : best / Math.max(random, 1), n: cascades.length },
    branching: median(mid.map((r) => r.m)),
    capSaturationLate: late.length ? capSaturation(late) : null,
    maxRuns: Math.max(0, ...records.map((r) => r.runs)),
  };
}

// Distinct parameter names the rows use (anything that is not a word), plus every key of a rule's `params`.
export function parameterKinds(rows) {
  const found = new Set();
  const scan = (obj) => { for (const k of Object.keys(obj ?? {})) if (PARAMETER_KEYS.includes(k)) found.add(k); };
  for (const row of rows) {
    scan(row);
    for (const rule of row.rules ?? []) {
      scan(rule.when); scan(rule.select);
      for (const k of Object.keys(rule.params ?? {})) found.add(k);
      for (const d of rule.do ?? []) {
        scan(d);
        if (d.select) { found.add('doSelect'); scan(d.select); }
        if (d.word === 'custom') found.add('custom');
      }
    }
  }
  return [...found].sort();
}
