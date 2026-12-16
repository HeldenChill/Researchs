import test from 'node:test';
import assert from 'node:assert/strict';
import { allRows, fullRows } from '../src/rows/index.js';
import { coverageReport, renderCoverage } from '../src/cover.js';

test('fullRows keeps allRows as the 27-row slice', () => {
  assert.equal(allRows.length, 27);
  assert.ok(fullRows.length >= 27);
  for (const r of allRows) assert.ok(fullRows.includes(r));
});
test('cover: valid row is covered', () => {
  const r = coverageReport([{ name: 'A', guild: 'G', tags: [], tier: 'standard', rules: [] }]);
  assert.equal(r.covered, 1); assert.equal(r.rows[0].covered, true);
});
test('cover: lists unknown kinds without throwing', () => {
  const row = { name: 'A', guild: 'G', tags: [], tier: 'standard', rules: [{ when: { kind: 'placed' }, select: { reach: 'adjacent', filter: { kind: 'Crops' } }, do: [{ word: 'change', op: 'create', kind: 'Manure' }] }] };
  const r = coverageReport([row]);
  assert.deepEqual(r.rows[0].unknownKinds, ['Crops', 'Manure']);
  assert.equal(r.rows[0].covered, false);
  assert.deepEqual(r.unknownKinds, ['Crops', 'Manure']);
});
test('cover: flags duplicate names', () => {
  const a = { name: 'A', guild: 'G', tags: [], tier: 'standard', rules: [] };
  assert.deepEqual(coverageReport([a, { ...a, guild: 'H' }]).duplicates, ['A']);
});
test('cover: custom word counts as not covered', () => {
  const row = { name: 'A', guild: 'G', tags: [], tier: 'standard', rules: [{ when: { kind: 'placed' }, do: [{ word: 'custom', name: 'x' }] }] };
  const r = coverageReport([row]);
  assert.equal(r.rows[0].usesCustom, true); assert.equal(r.rows[0].covered, false);
});
test('cover: the 27 slice rows give 26 covered, Slums not', () => {
  const r = coverageReport(allRows);
  assert.equal(r.total, 27); assert.equal(r.covered, 26);
  assert.equal(r.rows.find((x) => x.name === 'Slums').covered, false);
});
// Interpreter checks: validateRow passes these, but week.js would ignore part of the row (found in batch 1).
// After CL-12, scored, needs max and potions are real, so the probes use names that still do not exist.
const one = (extra) => ({ name: 'A', guild: 'G', tags: [], tier: 'standard', rules: [], ...extra });
test('cover: signal event the interpreter never sends is not covered', () => {
  const r = coverageReport([one({ rules: [{ when: { kind: 'signal', event: 'noSuchEvent' }, do: [{ word: 'add', value: 1 }] }] })]);
  assert.equal(r.rows[0].covered, false);
  assert.ok(r.rows[0].errors.some((e) => /event noSuchEvent/.test(e)));
});
test('cover: needs key other than filter and min is not covered', () => {
  const r = coverageReport([one({ needs: [{ reach: 'adjacent', filter: { building: true }, most: 0 }] })]);
  assert.equal(r.rows[0].covered, false);
});
test('cover: add to a counter the state does not have is not covered', () => {
  const r = coverageReport([one({ rules: [{ when: { kind: 'placed' }, do: [{ word: 'add', value: 1, to: 'mana' }] }] })]);
  assert.equal(r.rows[0].covered, false);
});
test('cover: the 27 slice rows still give 26 covered under interpreter checks', () => {
  assert.equal(coverageReport(allRows).covered, 26);
});
test('cover: renderCoverage prints a markdown table', () => {
  const out = renderCoverage(coverageReport([{ name: 'A', guild: 'G', tags: [], tier: 'standard', rules: [] }]));
  assert.match(out, /\| Guild \| Building \| Covered \| Problems \|/);
  assert.match(out, /\| G \| A \| yes \|/);
});
test('all 132 buildings present', () => {
  // Plan Task 8. Ruling (ledger): fullRows also holds game-created rows (grown Crops, house stages, Manure, Ash), so
  // count rows that belong to a guild: 132 from the source guide (Temple Wing as 4), no duplicates in the whole set.
  const r = coverageReport(fullRows);
  assert.equal(fullRows.filter((x) => x.guild).length, 132);
  assert.deepEqual(r.duplicates, []);
});
