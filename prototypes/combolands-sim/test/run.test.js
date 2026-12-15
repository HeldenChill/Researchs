import test from 'node:test';
import assert from 'node:assert/strict';
import { runSweep, closedVerdict } from '../src/run.js';

const small = { seeds: 2, weeks: 12, variants: ['dense'], combos: [{ cq7: 'atRun', cq8: 'pushAll' }] };
const noTime = (r) => ({ ...r, elapsedMs: 0 });
const bad = (v, path = '') => {
  if (typeof v === 'number' && !Number.isFinite(v)) return [path];
  if (v && typeof v === 'object') return Object.entries(v).flatMap(([k, x]) => bad(x, `${path}.${k}`));
  return [];
};

test('runSweep with 2 seeds and 12 weeks returns all sections and no NaN anywhere', () => {
  const r = runSweep(small);
  for (const k of ['config', 'customRows', 'parameterKinds', 'groups', 'verdicts', 'sample', 'elapsedMs']) assert.ok(k in r, k);
  assert.equal(r.groups.length, 2); // greedy-grown and random-grown
  assert.deepEqual(bad(r), []);
  assert.ok(r.groups.every((g) => g.runsPerWeekMax > 0));
});

test('same options twice gives deep-equal reports', () => {
  assert.deepEqual(noTime(runSweep(small)), noTime(runSweep(small)));
});

test('verdict for custom rows says closed only when there are none', () => {
  assert.match(closedVerdict([]), /closed/i);
  assert.doesNotMatch(closedVerdict([]), /not closed/i);
  assert.match(closedVerdict([{ name: 'Slums', missing: 'x' }]), /not closed/i);
});

test('parallel sweep gives the same report as the sequential one', async () => {
  const { runSweepParallel } = await import('../src/run.js');
  const par = await runSweepParallel(small, 2);
  assert.deepEqual(noTime(par), noTime(runSweep(small)));
});
