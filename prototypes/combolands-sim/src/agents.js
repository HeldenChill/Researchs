// Hand, legal moves, and two placing agents.
import { allRows } from './rows/index.js';
import { legalCells } from './words.js';
import { cloneState } from './state.js';
import { makeRng } from './rng.js';
import { playWeek } from './week.js';

const KINDS = allRows.map((r) => r.name);

export function drawHand(s) {
  return [0, 1, 2].map(() => s.rng.pick(KINDS));
}

export function legalMoves(s, hand) {
  const moves = [];
  for (const kind of new Set(hand)) for (const p of legalCells(s, kind)) moves.push({ kind, x: p.x, y: p.y });
  return moves;
}

export function randomAgent(s, hand) {
  const moves = legalMoves(s, hand);
  return moves.length ? s.rng.pick(moves) : null;
}

// One-week lookahead on a clone with its own random stream, so it cannot foresee the real shuffle.
// Returns the chosen move, how many runs it caused in the simulated week, and the stream seed used.
export function greedyEval(s, hand) {
  const moves = legalMoves(s, hand);
  if (!moves.length) return null;
  const seed = s.rng.int(2 ** 31);
  let best = -Infinity, pool = [];
  for (const m of moves) {
    const c = cloneState(s);
    c.rng = makeRng(seed);
    const res = playWeek(c, m);
    const item = { move: m, runs: res.runs.filter((e) => !e.refusedByCap).length };
    if (res.score > best) { best = res.score; pool = [item]; } else if (res.score === best) pool.push(item);
  }
  return { ...s.rng.pick(pool), seed };
}

export function greedyAgent(s, hand) {
  return greedyEval(s, hand)?.move ?? null;
}

export function playRun(s, agent, weeks, draw = drawHand) {
  const results = [], moves = [];
  for (let i = 0; i < weeks; i++) {
    const move = agent(s, draw(s));
    moves.push(move);
    results.push(playWeek(s, move));
  }
  return { weeks: results, moves };
}
