import test from 'node:test';
import assert from 'node:assert/strict';
import { makeRng } from '../src/rng.js';

test('same seed gives same first 5 ints', () => {
  const a = makeRng(42), b = makeRng(42);
  const xs = [0, 1, 2, 3, 4].map(() => a.int(1000));
  const ys = [0, 1, 2, 3, 4].map(() => b.int(1000));
  assert.deepEqual(xs, ys);
});

test('clone continues same sequence and does not affect the original', () => {
  const a = makeRng(7);
  a.next(); a.next();
  const c = a.clone();
  const fromClone = [c.next(), c.next(), c.next()];
  const fromOrig = [a.next(), a.next(), a.next()];
  assert.deepEqual(fromClone, fromOrig);
  c.next();
  const a2 = a.next();
  const b = makeRng(7); b.next(); b.next(); b.next(); b.next(); b.next();
  assert.equal(a2, b.next());
});

test('shuffle keeps elements and returns a new array', () => {
  const r = makeRng(3);
  const src = [1, 2, 3, 4, 5, 6];
  const out = r.shuffle(src);
  assert.notEqual(out, src);
  assert.deepEqual([...out].sort(), src);
  assert.deepEqual(src, [1, 2, 3, 4, 5, 6]);
});
