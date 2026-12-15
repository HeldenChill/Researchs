import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { registerRows } from '../src/words.js';
import { playWeek } from '../src/week.js';
import { cloneState, pieceAt } from '../src/state.js';
import { predictWeek, weekRecord, chainShare, activateShare, signalShare, median, branchingRatio, parameterKinds, capSaturation } from '../src/measures.js';
import { fromAscii } from './helpers.js';
import { toyRows, weekToyRows } from './fixtures/toy-rows.js';

const add = (value) => ({ word: 'add', value });
const mrows = [
  { name: 'MScorer', tier: 'standard', tags: [], rules: [{ when: { kind: 'every', n: 1 }, do: [add(40)] }] },
  { name: 'MMaker', tier: 'standard', tags: [], rules: [{ when: { kind: 'every', n: 1 }, select: { reach: 'adjacent', filter: { tileOrOverwritable: true }, pick: 1, preferEmpty: true }, do: [{ word: 'change', op: 'create', kind: 'Rocks' }] }] },
  { name: 'MReactor', tier: 'standard', tags: [], rules: [{ when: { kind: 'signal', event: 'created', range: 5, filter: { tags: ['Resource'] } }, do: [add(70)] }] },
  { name: 'MActor', tier: 'earliest', tags: [], rules: [{ when: { kind: 'every', n: 1 }, select: { reach: 'adjacent', filter: { kind: 'MScorer' }, pick: 'all' }, do: [{ word: 'activate' }] }] },
];
before(() => registerRows([...toyRows, ...weekToyRows, ...mrows]));
const L = { S: 'MScorer', M: 'MMaker', R: 'MReactor', A: 'MActor', H: 'ToyHub', C: 'ToyLeaf' };
const due = (s, x, y, i = 0) => { pieceAt(s, x, y).counters[`wait${i}`] = 0; };
const play = (s, move = null) => { const before = cloneState(s); const result = playWeek(s, move); return { rec: weekRecord(before, move, result), result }; };

test('worked example: predicted 40, actual 110, signal 70, activate 0, other 0', () => {
  const s = fromAscii(['SMR', '...'], L);
  due(s, 0, 0); due(s, 1, 0);
  const { rec } = play(s);
  assert.equal(rec.predicted, 40);
  assert.equal(rec.actual, 110);
  assert.equal(rec.signal, 70);
  assert.equal(rec.activate, 0);
  assert.equal(rec.other, 0);
  assert.ok(Math.abs(chainShare(rec) - 7 / 11) < 1e-12);
  assert.ok(Math.abs(signalShare(rec) - 70 / 110) < 1e-12);
});

test('an activate chain counts as activate not signal', () => {
  const s = fromAscii(['AS'], L);
  due(s, 0, 0);
  const { rec } = play(s);
  assert.equal(rec.predicted, 0);
  assert.equal(rec.actual, 40);
  assert.equal(rec.activate, 40);
  assert.equal(rec.signal, 0);
  assert.equal(chainShare(rec), 1);
  assert.equal(activateShare(rec), 1);
});

test('predictWeek counts a just-placed building once and ignores chains', () => {
  const s = fromAscii(['A.'], L);
  due(s, 0, 0);
  assert.equal(predictWeek(s, { kind: 'MScorer', x: 1, y: 0 }), 40);
});

test('week with actual 0 is skipped and chainShare is undefined, never NaN', () => {
  const s = fromAscii(['..'], L);
  const { rec } = play(s);
  assert.equal(rec.skipped, true);
  assert.equal(chainShare(rec), undefined);
  assert.equal(activateShare(rec), undefined);
});

test('median of even and odd lists', () => {
  assert.equal(median([3, 1, 2]), 2);
  assert.equal(median([4, 1, 2, 3]), 2.5);
});

test('branchingRatio is 0 for a lone run and 0.5 for 2 runs where 1 has a cause', () => {
  const lone = fromAscii(['S'], L);
  due(lone, 0, 0);
  assert.equal(branchingRatio(playWeek(lone, null)), 0);
  const hub = fromAscii(['HC'], L);
  due(hub, 0, 0);
  assert.equal(branchingRatio(playWeek(hub, null)), 0.5);
  assert.equal(branchingRatio({ runs: [] }), 0);
});

test('cap share is recorded per week and capSaturation takes its median', () => {
  const s = fromAscii(['SS'], L);
  due(s, 0, 0);
  const { rec } = play(s);
  assert.equal(rec.capShare, 0);
  assert.equal(capSaturation([{ capShare: 0.2 }, { capShare: 0.6 }, { capShare: 1 }]), 0.6);
});

test('parameterKinds lists a made-up key and the known parameters in use', () => {
  const rows = [{ name: 'X', tier: 'standard', tags: [], cap: 1, rules: [{ when: { kind: 'every', n: 1, alsoOnPlaceWeek: false }, params: { chanceOfFoo: 0.3 }, select: { reach: 'adjacent', pick: 1 }, do: [{ word: 'add', value: 1, per: 'target' }] }] }];
  const kinds = parameterKinds(rows);
  for (const k of ['chanceOfFoo', 'tier', 'alsoOnPlaceWeek', 'pick', 'per']) assert.ok(kinds.includes(k), k);
  assert.ok(!kinds.includes('cap'));
});
