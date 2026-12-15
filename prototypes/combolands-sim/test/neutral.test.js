import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { registerRows, rowOf, legalCells, waitOf, multOf, rangeOf, neighboursOf, validateRow } from '../src/words.js';
import { allRows } from '../src/rows/index.js';
import { playWeek } from '../src/week.js';
import { pieceAt, createPiece, allPieces } from '../src/state.js';
import { initPiece } from '../src/words.js';
import { fromAscii } from './helpers.js';

const watcher = { name: 'ToyWatcher', tier: 'standard', tags: [], rules: [{ when: { kind: 'signal', event: 'removed', range: 3, filter: { building: true } }, do: [{ word: 'add', value: 5 }] }] };
before(() => registerRows([...allRows, watcher]));
const sand = (kind) => ({ kind, terrain: 'sand' });
const L = { S: 'Stockpile', Q: sand('Quarry'), X: 'Smelter', C: 'Carpenter', Y: 'Lumberyard', F: 'Forest', L: 'Lamppost', W: 'Wall', '#': 'Railway', P: 'Plaza', B: 'Town Bell', N: 'Sewer', V: 'Way Station', D: 'Conduit', O: 'Post Office', G: { kind: 'Scaffolding', layer: 'base' }, T: 'ToyWatcher' };
const due = (s, x, y, i = 0) => { pieceAt(s, x, y).counters[`wait${i}`] = 0; };
const names = (r) => r.runs.map((e) => e.building);

test('all 27 rows validate and names are unique; guilds are right', () => {
  assert.equal(allRows.length, 27);
  assert.equal(new Set(allRows.map((r) => r.name)).size, 27);
  for (const r of allRows) assert.deepEqual(validateRow(r), [], r.name);
  assert.equal(allRows.filter((r) => r.guild === 'Neutral').length, 12);
  assert.equal(allRows.filter((r) => r.guild === 'Industrial').length, 15);
});

test('Well exists, cannot be activated, and has no effect when no Crop is present', () => {
  assert.equal(rowOf('Well').activatable, false);
  // Task 6 (CL-14 batch 2): Well now has its Crop rule. With no Crop present it changes nothing: a Quarry
  // (not a Crop) beside a Well keeps wait 3.
  const w = fromAscii(['WQ.'], { W: 'Well', Q: 'Quarry' });
  assert.equal(waitOf(w, pieceAt(w, 1, 0), 3), 3);
});

test('Lamppost: a Quarry (wait 3) beside 1 Lamppost has wait 2, beside 2 has wait 1, never 0; cannot be activated', () => {
  const one = fromAscii(['LQ.'], L);
  assert.equal(waitOf(one, pieceAt(one, 1, 0), 3), 2);
  const two = fromAscii(['LQL'], L);
  assert.equal(waitOf(two, pieceAt(two, 1, 0), 3), 1);
  const three = fromAscii(['LQL', '.L.'], L);
  assert.equal(waitOf(three, pieceAt(three, 1, 0), 3), 1);
  assert.equal(rowOf('Lamppost').activatable, false);
});

test('Wall: 8 Walls around one Smelter give it Mult 4; a ring with 1 gap gives 1; Walls do not take Mult', () => {
  const ring = fromAscii(['WWW', 'WXW', 'WWW'], L);
  assert.equal(multOf(ring, pieceAt(ring, 1, 1)), 4);
  assert.equal(multOf(ring, pieceAt(ring, 0, 0)), 1);
  const gap = fromAscii(['WWW', 'WX.', 'WWW'], L);
  assert.equal(multOf(gap, pieceAt(gap, 1, 1)), 1);
});

test('Railway: buildings beside two orthogonally connected Railways are adjacent to each other; diagonal Railways do not connect', () => {
  const s = fromAscii(['S##S'], L);
  assert.equal(neighboursOf(s, pieceAt(s, 0, 0), { reach: 'adjacent', filter: { kind: 'Stockpile' } }).length, 1);
  const d = fromAscii(['S#..', '..#S'], L);
  assert.equal(neighboursOf(d, pieceAt(d, 0, 0), { reach: 'adjacent', filter: { kind: 'Stockpile' } }).length, 0);
});

test('Plateau is legal on ocean and sand not ground; a ground-only building is then legal on that cell', () => {
  const s = fromAscii(['~s.'], L);
  assert.deepEqual(legalCells(s, 'Plateau').map((p) => p.x), [0, 1]);
  assert.ok(!legalCells(s, 'Nitrary').some((p) => p.x === 0));
  playWeek(s, { kind: 'Plateau', x: 0, y: 0 });
  assert.ok(legalCells(s, 'Stockpile').some((p) => p.x === 0 && p.y === 0));
  assert.deepEqual(rowOf('Plateau').tags.includes('Engineering'), true);
});

test('Plaza: a second Stockpile within range 2 is illegal, legal when adjacent to a Plaza', () => {
  const no = fromAscii(['S....', '.....'], L);
  assert.ok(!legalCells(no, 'Stockpile').some((p) => p.x === 2 && p.y === 1));
  const yes = fromAscii(['SP...', '.....'], L);
  assert.ok(legalCells(yes, 'Stockpile').some((p) => p.x === 2 && p.y === 1));
});

test('Scaffolding: a Smelter built on a Scaffolding cell has Mult 2', () => {
  const s = fromAscii(['G.'], L);
  assert.ok(legalCells(s, 'Smelter').some((p) => p.x === 0));
  const sm = createPiece(s, 'Smelter', 0, 0, 'top');
  initPiece(s, sm);
  assert.equal(multOf(s, sm), 2);
  const plain = createPiece(s, 'Smelter', 1, 0, 'top');
  assert.equal(multOf(s, plain), 1);
});

test('Sewer removes adjacent non-Infrastructure buildings, keeps the Lamppost and natural objects, emits removed events', () => {
  const s = fromAscii(['Q.L.', '.F.T'], L);
  const r = playWeek(s, { kind: 'Sewer', x: 1, y: 0 });
  assert.equal(pieceAt(s, 0, 0), null);
  assert.equal(pieceAt(s, 2, 0).kind, 'Lamppost');
  assert.equal(pieceAt(s, 1, 1).kind, 'Forest');
  assert.equal(r.score, 5);
});

test('Town Bell: a Carpenter (range 2) beside it counts a Lumberyard at distance 3; without it does not; no-range buildings unaffected', () => {
  const withBell = fromAscii(['CB.Y'], L);
  due(withBell, 0, 0);
  assert.equal(playWeek(withBell, null).score, 20);
  const without = fromAscii(['C..Y'], L);
  due(without, 0, 0);
  assert.equal(playWeek(without, null).score, 0);
  assert.equal(rangeOf(withBell, pieceAt(withBell, 1, 0), 0), 0);
});

test('Way Station: activates 1 random adjacent building when due, counts as Railway, a Neutral building built beside it lowers its wait by 1', () => {
  const s = fromAscii(['SVS'], L);
  due(s, 1, 0);
  assert.equal(playWeek(s, null).runs.filter((e) => e.kind === 'activate').length, 1);
  assert.ok(rowOf('Way Station').tags.includes('Railway'));
  const base = fromAscii(['V.'], L);
  pieceAt(base, 0, 0).counters.wait0 = 3;
  playWeek(base, { kind: 'Stockpile', x: 1, y: 0 });
  assert.equal(pieceAt(base, 0, 0).counters.wait0, 2);
  const neutral = fromAscii(['V.'], L);
  pieceAt(neutral, 0, 0).counters.wait0 = 3;
  playWeek(neutral, { kind: 'Lamppost', x: 1, y: 0 });
  assert.equal(pieceAt(neutral, 0, 0).counters.wait0, 1);
});

test('Conduit: when activated by a Way Station it activates up to 2 other buildings in range 3, never the Way Station; with 3 candidates exactly 2 run', () => {
  const s = fromAscii(['VDSS', '..S.'], L);
  due(s, 0, 0);
  const r = playWeek(s, null);
  assert.deepEqual(names(r), ['Way Station', 'Conduit', 'Stockpile', 'Stockpile']);
  assert.equal(r.runs.filter((e) => e.building === 'Way Station').length, 1);
});

test('Post Office: when the building below runs, the building above is activated; cannot be activated', () => {
  const s = fromAscii(['S', 'O', 'X'], L);
  due(s, 0, 2);
  const r = playWeek(s, null);
  assert.deepEqual(names(r), ['Smelter', 'Post Office', 'Stockpile']);
  assert.deepEqual(r.runs.map((e) => e.kind), ['base', 'signal', 'activate']);
  assert.equal(rowOf('Post Office').activatable, false);
});
