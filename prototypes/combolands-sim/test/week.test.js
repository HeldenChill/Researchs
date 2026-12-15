import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { registerRows, multOf } from '../src/words.js';
import { playWeek } from '../src/week.js';
import { pieceAt, cloneState } from '../src/state.js';
import { fromAscii } from './helpers.js';
import { toyRows, weekToyRows } from './fixtures/toy-rows.js';

before(() => registerRows([...toyRows, ...weekToyRows]));
const L = { P: 'ToyOnPlace', D: 'ToyDue1', N: 'ToyDueNoPlace', E: 'ToyEarly', T: 'ToyLate', H: 'ToyHub', B: 'ToyRelay', C: 'ToyLeaf', G: 'ToyGrower', A: 'ToyActor', X: 'ToyX', K: 'ToyKiller', I: 'ToyPing', O: 'ToyLoop', U: 'ToyCap1', Z: 'ToyCap1Zero', Y: 'ToyCap1CountsZero' };
const due = (s, x, y, i = 0) => { pieceAt(s, x, y).counters[`wait${i}`] = 0; };
const names = (r) => r.runs.map((e) => e.building);

test('placed rule scores once on placement week', () => {
  const s = fromAscii(['...'], L);
  const r = playWeek(s, { kind: 'ToyOnPlace', x: 1, y: 0 });
  assert.equal(r.score, 7);
  assert.equal(r.runs.length, 1);
  assert.equal(r.runs[0].kind, 'base');
});

test('due building runs at end of placement week when alsoOnPlaceWeek, not when false', () => {
  const s = fromAscii(['..'], L);
  assert.equal(playWeek(s, { kind: 'ToyDue1', x: 0, y: 0 }).score, 3);
  const s2 = fromAscii(['..'], L);
  const r2 = playWeek(s2, { kind: 'ToyDueNoPlace', x: 0, y: 0 });
  assert.equal(r2.score, 0);
  assert.equal(r2.runs.length, 0);
});

test('tiers: earliest runs before latest even when placed later in grid order', () => {
  const s = fromAscii(['T.E'], L);
  due(s, 0, 0); due(s, 2, 0);
  assert.deepEqual(names(playWeek(s, null)), ['ToyEarly', 'ToyLate']);
});

test('LIFO: cq8 pushAll order A,C,B,D; resolveEach order A,B,D,C', () => {
  const run = (cq8) => {
    const s = fromAscii(['CBHC'], L, { switches: { cq8 } });
    // layout: leaf D at 0, relay B at 1, hub A at 2, leaf C at 3
    due(s, 2, 0);
    return playWeek(s, null).runs.map((e) => e.building + e.pieceId);
  };
  const ids = (s) => ['ToyLeaf', 'ToyRelay', 'ToyHub', 'ToyLeaf'];
  assert.ok(ids);
  const all = run('pushAll'), each = run('resolveEach');
  // piece ids: D=1, B=2, A=3, C=4
  assert.deepEqual(all, ['ToyHub3', 'ToyLeaf4', 'ToyRelay2', 'ToyLeaf1']);
  assert.deepEqual(each, ['ToyHub3', 'ToyRelay2', 'ToyLeaf1', 'ToyLeaf4']);
});

test('cq7: score uses Mult at the run or at week end', () => {
  const run = (cq7) => {
    const s = fromAscii(['GA'], L, { switches: { cq7 } });
    due(s, 0, 0); due(s, 1, 0);
    return playWeek(s, null);
  };
  assert.equal(run('atRun').score, 30);
  assert.equal(run('atWeekEnd').score, 60);
});

test('cap: every run counts, zero-value runs included (owner pick 1, 2026-12-15)', () => {
  const twice = (ch) => {
    const s = fromAscii([`H${ch}H`], L);
    due(s, 0, 0); due(s, 2, 0);
    return playWeek(s, null).runs.filter((e) => e.building !== 'ToyHub');
  };
  const pos = twice('U');
  assert.deepEqual(pos.map((e) => e.refusedByCap), [false, true]);
  assert.deepEqual(pos.map((e) => e.score), [2, 0]);
  assert.deepEqual(twice('Z').map((e) => e.refusedByCap), [false, true]);
  assert.deepEqual(twice('Y').map((e) => e.refusedByCap), [false, true]);
});

test('two buildings activate each other: at most 20 runs and terminated true', () => {
  const s = fromAscii(['II'], L);
  due(s, 0, 0); due(s, 1, 0);
  const r = playWeek(s, null);
  assert.equal(r.terminated, true);
  assert.ok(r.runs.filter((e) => !e.refusedByCap).length <= 20);
});

test('queued piece removed before its pop is skipped, no entry, no throw', () => {
  const s = fromAscii(['XK', 'H.'], L);
  due(s, 0, 1);
  const r = playWeek(s, null);
  assert.deepEqual(names(r), ['ToyHub', 'ToyKiller']);
  assert.equal(pieceAt(s, 0, 0), null);
});

test('new building scores its on-create before end-of-week triggers', () => {
  const s = fromAscii(['D.'], L);
  due(s, 0, 0);
  assert.deepEqual(names(playWeek(s, { kind: 'ToyOnPlace', x: 1, y: 0 })), ['ToyOnPlace', 'ToyDue1']);
});

test('runs reset next week; same seed same log', () => {
  const make = () => fromAscii(['D.D'], L, { seed: 9 });
  const a = make(), b = make();
  playWeek(a, null); playWeek(a, null);
  playWeek(b, null); playWeek(b, null);
  assert.deepEqual(a.log, b.log);
  assert.ok(a.cells.every((c) => !c.top || c.top.runs === 0));
  assert.equal(a.week, 3);
});

test('100000 run guard returns terminated false', () => {
  const s = fromAscii(['OO'], L);
  due(s, 0, 0); due(s, 1, 0);
  const r = playWeek(s, null);
  assert.equal(r.terminated, false);
  assert.ok(r.runs.length >= 100000);
});

// Regression: two Depots moved a Resource back and forth, zero score, 100000 runs (seed 2 dense week 64).
test('zero-score buildings activating each other stop at the cap', () => {
  const s = fromAscii(['QQ'], { Q: 'ToyZeroPing' });
  due(s, 0, 0); due(s, 1, 0);
  const r = playWeek(s, null);
  assert.equal(r.terminated, true);
  assert.ok(r.runs.filter((e) => !e.refusedByCap).length <= 20);
});

test('modify range refreshes passive targets in the same week', () => {
  // ToyAura range 1 reaches orthogonal neighbours only; range 2 reaches (x+2). Plain at x=3, Aura at x=1.
  const s = fromAscii(['.A.P'], { A: 'ToyAura', P: 'ToyPlain' });
  const plain = pieceAt(s, 3, 0);
  assert.equal(multOf(s, plain), 1);
  playWeek(s, { kind: 'ToyStretch', x: 0, y: 0 });
  assert.equal(multOf(s, plain), 2);
});

test('log targets sum over all due rules', () => {
  const s = fromAscii(['WP'], { W: 'ToyTwoRules', P: 'ToyPlain' });
  due(s, 0, 0, 0); due(s, 0, 0, 1);
  const r = playWeek(s, null);
  assert.equal(r.runs[0].targets, 2);
  assert.equal(r.runs[0].raw, 2);
});

test('effects after a remove skip the removed piece', () => {
  const s = fromAscii(['X.'], { X: 'ToyX' });
  const r = playWeek(s, { kind: 'ToyRemoveBoost', x: 1, y: 0 });
  assert.equal(pieceAt(s, 0, 0), null);
  assert.equal(r.score, 0);
});
