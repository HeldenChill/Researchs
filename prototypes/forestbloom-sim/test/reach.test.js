import test from 'node:test';
import assert from 'node:assert/strict';
import { covers, reachCells, reachParts, SHAPES } from '../src/reach.js';
import { makeState, inRange } from '../src/board.js';

const set = (reach, r = 3) => {
  const o = [];
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (covers(reach, dx, dy)) o.push(`${dx},${dy}`);
  return o;
};

test('shape names', () => assert.deepEqual(SHAPES, ['square', 'cross', 'diagonal']));
test('cell counts per shape', () => {
  assert.equal(set({ range: 1 }).length, 8);
  assert.equal(set({ range: 2, shape: 'cross' }).length, 8);
  assert.equal(set({ range: 2, shape: 'diagonal' }).length, 8);
  assert.equal(set({ range: 2 }).length, 24);
  assert.deepEqual(set({ range: 1, shape: 'cross' }), ['0,-1', '-1,0', '1,0', '0,1']);
  assert.deepEqual(set({ range: 1, shape: 'diagonal' }), ['-1,-1', '1,-1', '-1,1', '1,1']);
});
test('union dedupes', () => {
  assert.equal(set({ parts: [{ range: 2, shape: 'cross' }, { range: 1 }] }).length, 12);
  assert.equal(set({ parts: [{ range: 2, shape: 'cross' }, { range: 1, shape: 'diagonal' }] }).length, 12);
});
test('reachParts defaults shape to square', () => {
  assert.deepEqual(reachParts({ range: 2 }), [{ range: 2, shape: 'square' }]);
  assert.deepEqual(reachParts({ parts: [{ range: 1, shape: 'cross' }, { range: 3 }] }), [{ range: 1, shape: 'cross' }, { range: 3, shape: 'square' }]);
});
test('square matches inRange order', () => {
  const s = makeState(1);
  for (const r of [1, 2, 3]) assert.deepEqual(reachCells(s, 5, 5, { range: r }), inRange(s, 5, 5, r));
  assert.deepEqual(reachCells(s, 0, 0, { range: 1 }), inRange(s, 0, 0, 1));
});
test('self cell and roots never covered', () => {
  assert.equal(covers({ range: 3 }, 0, 0), false);
  assert.equal(covers({ roots: true }, 1, 0), false);
});
