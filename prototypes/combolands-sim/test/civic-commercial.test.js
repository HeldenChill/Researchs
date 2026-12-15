import test from 'node:test';
import assert from 'node:assert/strict';
import { fullRows } from '../src/rows/index.js';
import { civicRows, civicHeld } from '../src/rows/civic.js';
import { commercialRows, commercialHeld } from '../src/rows/commercial.js';
import { coverageReport } from '../src/cover.js';

test('Civic has 17 rows (Temple Wing as 4), Commercial has 17 (rows plus held)', () => {
  assert.equal(civicRows.length + civicHeld.length, 17);
  assert.equal(commercialRows.length + commercialHeld.length, 17);
});
test('every Civic and Commercial row in fullRows is covered', () => {
  const r = coverageReport(fullRows);
  for (const name of [...civicRows, ...commercialRows].map((x) => x.name)) assert.equal(r.rows.find((x) => x.name === name).covered, true, name);
});
test('batch 3 after CL-15: nothing held; only Inn has no rule (its effect is a draw rule)', () => {
  // Expected-value reasoning: CL-15 words fill every held row. An empty rules list passes every cover check
  // (Portal lesson), so name the one row allowed to have none.
  assert.deepEqual([...civicHeld, ...commercialHeld].map((x) => x.name), []);
  assert.deepEqual([...civicRows, ...commercialRows].filter((x) => x.rules.length === 0).map((x) => x.name), ['Inn']);
});
import { registerRows } from '../src/words.js';
import { allRows } from '../src/rows/index.js';
import { playWeek } from '../src/week.js';
import { castVote } from '../src/state.js';
import { fromAscii } from './helpers.js';
import { itemRows } from '../src/rows/index.js';

test('spot check: Marketplace also triggers adjacent Stalls when built (already true: every-rules run on the build week)', () => {
  // Source (guilds-guide.txt): Marketplace "When created, when triggered by another building, and every 5 weeks, it
  // triggers adjacent Stalls". Expected-value reasoning: Deli Stall at (0,0) is activated when the Marketplace is built at
  // (1,0): its placed rule runs again (+20 per Husbandry, Fishing or Healing in range 4: none, 0) and logs an 'activate' run.
  registerRows(itemRows);
  const s = fromAscii(['D..'], { D: 'Deli Stall' });
  playWeek(s, { kind: 'Marketplace', x: 1, y: 0 });
  assert.equal(s.log.filter((e) => e.building === 'Deli Stall' && e.kind === 'activate').length, 1);
  registerRows(allRows);
});
test('spot check: Statue casts a vote for a seated councillor', () => {
  // Source (council-guide.txt): "Building Statue (a vote for a seated councillor)". Expected-value reasoning: Druid
  // seated with 1 vote is the only seated councillor; building a Statue beside a Forest gives Druid a 2nd vote.
  registerRows(itemRows);
  const s = fromAscii(['F..'], { F: 'Forest' });
  castVote(s, 'Druid');
  playWeek(s, { kind: 'Statue', x: 1, y: 0 });
  assert.equal(s.offboard.find((p) => p.kind === 'Druid').counters.votes, 2);
  registerRows(allRows);
});
