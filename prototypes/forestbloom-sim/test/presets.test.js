import test from 'node:test';
import assert from 'node:assert/strict';
import { PRESETS, presetByName } from '../src/presets.js';

test('9 presets, names in paper order', () => {
  assert.deepEqual(PRESETS.map((p) => p.name),
    ['Oak', 'Birch', 'Aspen', 'Linden', 'Rowan', 'Willow', 'Strangler Fig', 'Yew', 'Alder']);
});
test('presets use only the 5 verbs and the allowed rule keys', () => {
  const verbs = new Set(['add', 'boost', 'change', 'activate', 'modify']);
  for (const p of PRESETS) for (const r of p.rules) {
    for (const k of Object.keys(r)) assert.ok(['when', 'reach', 'filter', 'pick', 'do'].includes(k), p.name + ' ' + k);
    for (const s of r.do) assert.ok(verbs.has(s.verb), p.name);
  }
});
test('presetByName returns a copy', () => {
  const a = presetByName('Oak'); a.tags.push('x');
  assert.deepEqual(presetByName('Oak').tags, ['broadleaf']);
});
test('presets have breed words', async () => {
  const { HAZEL } = await import('../src/presets.js');
  const want = { Oak: 6, Birch: 2, Aspen: 4, Linden: 4, Rowan: 5, Willow: 3, 'Strangler Fig': 5, Yew: 6, Alder: 4 };
  for (const p of PRESETS) { assert.equal(p.breedAge, want[p.name], p.name); assert.equal(p.breedCooldown, 3); }
  assert.equal(HAZEL.breedAge, 5); assert.equal(HAZEL.breedCooldown, 3);
  const l = presetByName('Linden').rules[0];
  assert.equal(l.filter, undefined); assert.deepEqual(l.reach, { range: 1 });
});
