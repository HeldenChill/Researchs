import test from 'node:test';
import assert from 'node:assert/strict';
import { makeState, createPiece, removePiece, cloneState, cellAt, pieceAt, allPieces } from '../src/state.js';
import { makeIsland } from '../src/island.js';
import { fromAscii } from './helpers.js';

test('createPiece pushes created event and stores piece', () => {
  const s = makeState({ w: 3, h: 3, seed: 1 });
  const p = createPiece(s, 'Rocks', 1, 1);
  assert.equal(pieceAt(s, 1, 1), p);
  assert.deepEqual(s.events, [{ type: 'created', kind: 'Rocks', x: 1, y: 1, sourceId: null }]);
});

test('removePiece pushes removed event and clears cell', () => {
  const s = makeState({ w: 3, h: 3, seed: 1 });
  const p = createPiece(s, 'Rocks', 1, 1);
  s.events = [];
  removePiece(s, p, 9);
  assert.equal(pieceAt(s, 1, 1), null);
  assert.deepEqual(s.events, [{ type: 'removed', kind: 'Rocks', x: 1, y: 1, sourceId: 9 }]);
});

test('pieceAt returns base when top is empty; allPieces ordered by id', () => {
  const s = makeState({ w: 3, h: 3, seed: 1 });
  const b = createPiece(s, 'Plateau', 0, 0, 'base');
  const t = createPiece(s, 'Quarry', 1, 0);
  assert.equal(pieceAt(s, 0, 0), b);
  assert.deepEqual(allPieces(s).map((p) => p.id), [b.id, t.id]);
});

test('cloneState is deep: mutate clone, original unchanged, including rng', () => {
  const s = makeState({ w: 3, h: 3, seed: 5 });
  createPiece(s, 'Rocks', 1, 1);
  const c = cloneState(s);
  c.week = 99;
  pieceAt(c, 1, 1).counters.x = 1;
  removePiece(c, pieceAt(c, 1, 1));
  c.rng.next();
  assert.equal(s.week, 1);
  assert.deepEqual(pieceAt(s, 1, 1).counters, {});
  assert.equal(s.rng.state(), makeState({ w: 1, h: 1, seed: 5 }).rng.state());
});

test('makeIsland same seed same grid', () => {
  const a = makeIsland({ w: 16, h: 16, seed: 3, variant: 'dense' });
  const b = makeIsland({ w: 16, h: 16, seed: 3, variant: 'dense' });
  assert.deepEqual(a.cells, b.cells);
});

test('makeIsland dense has 10% Forest and 10% Rocks of interior cells (within 3 points) on seed 1', () => {
  const s = makeIsland({ w: 16, h: 16, seed: 1, variant: 'dense' });
  const interior = 14 * 14;
  const count = (k) => allPieces(s).filter((p) => p.kind === k).length;
  assert.ok(Math.abs(count('Forest') / interior - 0.1) <= 0.03);
  assert.ok(Math.abs(count('Rocks') / interior - 0.1) <= 0.03);
  assert.equal(cellAt(s, 0, 5).terrain, 'ocean');
  assert.equal(s.events.length, 0);
});

test('fromAscii places legend pieces', () => {
  const s = fromAscii(['.R.', 's~Q'], { R: 'Rocks', Q: 'Forest' });
  assert.equal(pieceAt(s, 1, 0).kind, 'Rocks');
  assert.equal(pieceAt(s, 2, 1).kind, 'Forest');
  assert.equal(cellAt(s, 0, 1).terrain, 'sand');
  assert.equal(cellAt(s, 1, 1).terrain, 'ocean');
});

test('createPiece on an occupied layer removes the old piece with an event', () => {
  const s = makeState({ w: 3, h: 3, seed: 1 });
  const old = createPiece(s, 'Rocks', 1, 1, 'base');
  s.events = [];
  const p = createPiece(s, 'Forest', 1, 1, 'base');
  assert.equal(cellAt(s, 1, 1).base, p);
  assert.ok(!allPieces(s).includes(old));
  assert.deepEqual(s.events.map((e) => e.type), ['removed', 'created']);
});
