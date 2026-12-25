// Run from this folder: node --test --test-isolation=none --import ../../paced.mjs connect.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { canWake, readLog, newTally } from './connect.mjs';

test('who can wake whom, read from the rules', () => {
  const w = Object.fromEntries(Object.entries(canWake()).filter(([, v]) => v.length));
  const timed = ['Oak', 'Walnut', 'Strangler Fig', 'Yew', 'Alder', 'Hawthorn', 'Maple', 'Sequoia'];
  assert.deepEqual(w, { Aspen: timed, Walnut: timed, Rowan: ['Elder'], 'Strangler Fig': ['Rowan'], Elder: timed }); // Linden is a hub: it wakes nobody and nobody wakes it. Cypress hears the births at the year's end
});
// Aspen (boost 2) wakes Oak (10) and Fig (30). Fig wakes Rowan (20, boost 1.5). A Yew fires alone (5).
// By hand: Rowan is worth 30, Fig 60, Oak 10, Aspen 2 x 70 = 140. Yew 5.
test('a chain by hand: points, carried points, woken trees, depth', () => {
  const f = (name, wave, base, own, wakers, absorbed) => ({ name, wave, base, own, wakers, absorbed });
  const aspen = f('Aspen', 1, 0, 2, [], 70), oak = f('Oak', 2, 10, 1, [aspen], 0), fig = f('Strangler Fig', 2, 30, 1, [aspen], 30), rowan = f('Rowan', 3, 20, 1.5, [fig], 0);
  const t = newTally(); readLog(t, [aspen, oak, fig, rowan, f('Yew', 1, 5, 1, [], 0)]);
  const k = (n) => { const { fires, woken, wakes, onlyWay, points, carried } = t.kinds[n]; return [fires, woken, wakes, onlyWay, points, carried]; };
  assert.deepEqual(k('Aspen'), [1, 0, 2, 3, 0, 140]);
  assert.deepEqual(k('Strangler Fig'), [1, 1, 1, 1, 60, 60]);
  assert.deepEqual(k('Rowan'), [1, 1, 0, 0, 60, 0]);
  assert.deepEqual(k('Oak'), [1, 1, 0, 0, 20, 0]);
  assert.deepEqual(k('Yew'), [1, 0, 0, 0, 5, 0]);
  assert.deepEqual(t.chains, { 1: 1, 3: 1 }); // chains by number of steps
  assert.deepEqual(t.links, { 'Aspen > Oak': 1, 'Aspen > Strangler Fig': 1, 'Strangler Fig > Rowan': 1 });
  assert.equal(t.biggest, 4);
});
test('two wakers: neither is the only way', () => {
  const a = { name: 'Aspen', wave: 1, base: 0, own: 1, wakers: [], absorbed: 5 }, b = { ...a, name: 'Elder', wakers: [] };
  const t = newTally(); readLog(t, [a, b, { name: 'Oak', wave: 2, base: 10, own: 1, wakers: [a, b], absorbed: 0 }]);
  assert.deepEqual([t.kinds.Aspen.onlyWay, t.kinds.Elder.onlyWay, t.kinds.Aspen.wakes], [0, 0, 1]);
  assert.deepEqual(t.chains, { 2: 1 });
});
