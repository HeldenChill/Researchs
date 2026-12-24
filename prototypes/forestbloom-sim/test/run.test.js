import test from 'node:test';
import assert from 'node:assert/strict';
import { makeState, placeTree } from '../src/board.js';
import { runSeason } from '../src/season.js';
import { presetByName } from '../src/presets.js';
import { CONFIG } from '../src/config.js';
import { runGame, drawHand } from '../src/run.js';
import { greedyAgent } from '../src/agent.js';

// About 10 s of work that cannot await the pacer. It rests as long as each move worked: half of one processor (CPU budget).
// The pacer cannot see inside and still counts one overrun here.
const rested = (state) => {
  const start = process.cpuUsage(), move = greedyAgent(state), { user, system } = process.cpuUsage(start);
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, (user + system) / 1000);
  return move;
};
test('same seed, same result', () => {
  assert.deepEqual(runGame(11, { ...CONFIG, boardSize: 6 }, rested), runGame(11, { ...CONFIG, boardSize: 6 }, rested));
});
test('full board: season runs with no placement', () => {
  const cfg = { ...CONFIG, boardSize: 2 };
  const s = makeState(2, cfg);
  for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) placeTree(s, presetByName('Oak'), x, y);
  drawHand(s);
  assert.equal(greedyAgent(s), null);
  assert.doesNotThrow(() => runSeason(s, null));
});
test('a run ends when a target is missed', () => {
  const r = runGame(1, { ...CONFIG, targets: [1e9, 1e9, 1e9, 1e9] });
  assert.equal(r.yearsPassed, 0);
  assert.equal(r.won, false);
});
