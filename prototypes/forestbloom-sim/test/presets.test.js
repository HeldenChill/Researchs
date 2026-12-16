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
