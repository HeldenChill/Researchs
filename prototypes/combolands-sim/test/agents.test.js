import test from 'node:test';
import assert from 'node:assert/strict';
import { allRows } from '../src/rows/index.js';
import { makeIsland } from '../src/island.js';
import { createPiece } from '../src/state.js';
import { drawHand, legalMoves, randomAgent, greedyAgent, playRun } from '../src/agents.js';

const snap = (s) => JSON.stringify({ ...s, rng: undefined });
const names = new Set(allRows.map((r) => r.name));

test('drawHand returns 3 of the 27 kinds', () => {
  const s = makeIsland({ w: 16, h: 16, seed: 1, variant: 'dense' });
  const h = drawHand(s);
  assert.equal(h.length, 3);
  assert.ok(h.every((k) => names.has(k)));
});

test('greedy leaves the real state unchanged until it plays', () => {
  const s = makeIsland({ w: 16, h: 16, seed: 2, variant: 'dense' });
  const hand = ['Stockpile', 'Nitrary', 'Mine'];
  const before = snap(s);
  const m = greedyAgent(s, hand);
  assert.equal(snap(s), before);
  assert.ok(m && hand.includes(m.kind));
  assert.ok(legalMoves(s, hand).some((x) => x.kind === m.kind && x.x === m.x && x.y === m.y));
});

test('no legal move passes the week without throwing', () => {
  const s = makeIsland({ w: 3, h: 3, seed: 1, variant: 'sparse' });
  createPiece(s, 'Forest', 1, 1);
  s.events = [];
  const hand = ['Stockpile', 'Nitrary', 'Sewer'];
  assert.equal(greedyAgent(s, hand), null);
  assert.equal(randomAgent(s, hand), null);
  const r = playRun(s, greedyAgent, 2, () => hand);
  assert.equal(r.moves.length, 2);
  assert.deepEqual(r.moves, [null, null]);
  assert.equal(s.week, 3);
});

test('same seed gives identical 10-week run for both agents', () => {
  for (const agent of [randomAgent, greedyAgent]) {
    const a = makeIsland({ w: 16, h: 16, seed: 4, variant: 'dense' });
    const b = makeIsland({ w: 16, h: 16, seed: 4, variant: 'dense' });
    playRun(a, agent, 10);
    playRun(b, agent, 10);
    assert.deepEqual(a.log, b.log);
    assert.equal(a.score, b.score);
  }
});
