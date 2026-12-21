// Synthetic stream only (handoff: never substitutes for the live preflight). Run: node --test gate.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { initGate, onSamples, check, canDispatch, T } from './gate.mjs';

// Feed one sample per second at `temp` for `secs`, starting at time t; returns the next t.
function feed(g, t, temp, secs) {
  for (let i = 0; i < secs; i++, t += 1000) onSamples(g, [{ ts: t, temp }], t);
  return t;
}
const warm = () => { const g = initGate(0); const t = feed(g, 0, 50, 31); assert.equal(g.mode, 'running'); return [g, t]; };

test('starts in cooldown, runs after 30 s below 65', () => {
  const g = initGate(0);
  feed(g, 0, 50, 30);
  assert.equal(canDispatch(g), false);
  feed(g, 30_000, 50, 1);
  assert.equal(canDispatch(g), true);
});

test('65 °C resets the cooldown', () => {
  const g = initGate(0);
  let t = feed(g, 0, 50, 20);
  t = feed(g, t, 65, 1);
  t = feed(g, t, 50, 30);
  assert.equal(g.mode, 'cooldown');
  feed(g, t, 50, 1);
  assert.equal(g.mode, 'running');
});

test('75 °C pauses, recovery resumes, rest doubles', () => {
  let [g, t] = warm();
  t = feed(g, t, 75, 1);
  assert.equal(g.mode, 'cooldown');
  assert.equal(g.pauses, 1);
  assert.equal(g.restMs, 2 * T.restMs);
  feed(g, t, 55, 31);
  assert.equal(g.mode, 'running');
});

test('second pause ends the run', () => {
  let [g, t] = warm();
  t = feed(g, t, 76, 1);
  t = feed(g, t, 55, 31);
  feed(g, t, 76, 1);
  assert.equal(g.mode, 'stopped');
  assert.match(g.reason, /second heat pause/);
});

test('direct jump to 85 stops, even from cooldown', () => {
  let [g, t] = warm();
  feed(g, t, 85, 1);
  assert.equal(g.mode, 'stopped');
  const c = initGate(0);
  feed(c, 0, 90, 1);
  assert.equal(c.mode, 'stopped');
  assert.equal(c.peak, 90);
});

test('peak of a batch counts, not the last value', () => {
  const [g, t] = warm();
  onSamples(g, [{ ts: t, temp: 86 }, { ts: t + 500, temp: 50 }], t + 500);
  assert.equal(g.mode, 'stopped');
});

test('stale feed stops', () => {
  const [g, t] = warm();
  check(g, t + T.staleMs + 1);
  assert.equal(g.mode, 'stopped');
  assert.equal(g.reason, 'feed stale');
});

test('non-advancing timestamps stop', () => {
  const [g, t] = warm();
  onSamples(g, [{ ts: t - 1000, temp: 50 }], t);
  assert.equal(g.mode, 'stopped');
});

test('malformed rows stop', () => {
  for (const bad of [{ ts: 99_000, temp: NaN }, { ts: 99_000, temp: -5 }, { ts: 'x', temp: 50 }, null]) {
    const [g] = warm();
    onSamples(g, [bad], 99_000);
    assert.equal(g.mode, 'stopped');
  }
});

test('throttling flag stops', () => {
  const [g, t] = warm();
  onSamples(g, [{ ts: t, temp: 50, throttle: true }], t);
  assert.equal(g.mode, 'stopped');
});

test('cooldown gives up after 5 minutes', () => {
  const g = initGate(0);
  feed(g, 0, 70, 302); // last sample at 301 s, past the 300 s limit
  assert.equal(g.mode, 'stopped');
});

test('stopped is final', () => {
  const g = initGate(0);
  feed(g, 0, 90, 1);
  feed(g, 1000, 40, 60);
  assert.equal(g.mode, 'stopped');
});
