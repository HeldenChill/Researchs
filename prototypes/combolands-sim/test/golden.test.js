import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { goldenRuns } from '../src/golden.js';
import { itemRows } from '../src/rows/index.js';
import { registerRows } from '../src/words.js';
import { allRows } from '../src/rows/index.js';

// A queued run whose piece changed kind first (Wheat Field grows into Wheat Field (grown) before its timer run)
// must be skipped, not run with the old kind's rule index (which crashed: row.rules[i] undefined).
test('queued run of a piece that changed kind is skipped', () => {
  assert.doesNotThrow(() => goldenRuns({ only: ['Well', 'Brewery', 'Woodcutter'] }));
  registerRows(allRows);
});

test('golden matches', () => {
  const fixture = JSON.parse(readFileSync(new URL('./fixtures/golden-reduce.json', import.meta.url), 'utf8'));
  assert.equal(fixture.length, itemRows.length);
  assert.deepStrictEqual(goldenRuns(), fixture);
  registerRows(allRows);
});

test('golden is deterministic', () => {
  const only = ['Merchant', 'Harpoon', 'Warehouse', 'Brewery'];
  assert.deepStrictEqual(goldenRuns({ only }), goldenRuns({ only }));
  registerRows(allRows);
});
