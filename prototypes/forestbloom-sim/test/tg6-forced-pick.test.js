// TG-6 (owner 2026-12-18): forced create child with pick must not crash when reach holds snag cells.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeState, placeTree } from '../src/board.js';
import { selectTargets } from '../src/rules.js';
import { tickTimers } from '../src/season.js';
import { runWaves } from '../src/waves.js';
import { CONFIG } from '../src/config.js';

const g = (rule) => ({ name: 'B', tags: ['broadleaf'], lifespan: 10, breedAge: 5, breedCooldown: 3, rules: [rule] });
const snag = (s, x, y) => { s.cells.get(`${x},${y}`).snag = { tags: ['deadwood'], blight: false, fromId: 0 }; };

test('deadwood filter + pick 1 + create child: no targets, no crash, no birth', () => {
  const s = makeState(1, { ...CONFIG, chainMode: 'waves' });
  const t = placeTree(s, g({ when: { every: 1 }, reach: { range: 1 }, filter: { tags: ['deadwood'] }, pick: 1, do: [{ verb: 'change', op: 'create child' }] }), 1, 1, { countdown: [1] });
  placeTree(s, g({ when: { every: 4 }, reach: { range: 1 }, do: [{ verb: 'add', amount: 1 }] }), 2, 1);
  snag(s, 0, 1); snag(s, 0, 0);
  assert.deepEqual(selectTargets(s, t, t.genome.rules[0]), []);
  s.answered = new Set();
  assert.doesNotThrow(() => runWaves(s, tickTimers(s)));
  assert.equal(s.born.length, 0);
});

test('pick 1 + create child still takes the oldest living tree when snags share the reach', () => {
  const s = makeState(1, { ...CONFIG, chainMode: 'waves' });
  const t = placeTree(s, g({ when: { every: 1 }, reach: { range: 1 }, pick: 1, do: [{ verb: 'change', op: 'create child' }] }), 1, 1);
  placeTree(s, g({ when: { every: 4 }, reach: { range: 1 }, do: [{ verb: 'add', amount: 1 }] }), 0, 1, { age: 1 });
  placeTree(s, g({ when: { every: 4 }, reach: { range: 1 }, do: [{ verb: 'add', amount: 1 }] }), 2, 1, { age: 7 });
  snag(s, 0, 0);
  const out = selectTargets(s, t, t.genome.rules[0]);
  assert.deepEqual(out.map((c) => `${c.x},${c.y}`), ['2,1']);
});
