import test from 'node:test';
import assert from 'node:assert/strict';
import { registerRows } from '../src/words.js';
import { allRows, fullRows } from '../src/rows/index.js';
import { agriculturalRows, agriculturalHeld } from '../src/rows/agricultural.js';
import { maritimeRows, maritimeHeld } from '../src/rows/maritime.js';
import { coverageReport } from '../src/cover.js';
import { playWeek } from '../src/week.js';
import { allPieces } from '../src/state.js';
import { fromAscii } from './helpers.js';

test('Agricultural has 16 rows, Maritime has 16 (rows plus held)', () => {
  assert.equal(agriculturalRows.length + agriculturalHeld.length, 16);
  assert.equal(maritimeRows.length + maritimeHeld.length, 16);
});
test('every Agricultural and Maritime row in fullRows is covered', () => {
  const r = coverageReport(fullRows);
  for (const name of [...agriculturalRows, ...maritimeRows].map((x) => x.name)) assert.equal(r.rows.find((x) => x.name === name).covered, true, name);
});
test('Wheat Field grows once: 1 Reroll and 1 Remove, then it is the grown form', () => {
  // Expected-value reasoning: grow rule is every 3 weeks, not on the placement week. Same countdown as Nomad's
  // Wagon (fires in the 4th playWeek). After 6 weeks it has grown exactly once: the grown form has no rule.
  registerRows(fullRows);
  const s = fromAscii(['.W.'], { W: 'Wheat Field' });
  for (let i = 0; i < 6; i++) playWeek(s, null);
  assert.equal(s.rerolls, 1);
  assert.equal(s.removes, 1);
  assert.deepEqual(allPieces(s).map((p) => p.kind), ['Wheat Field (grown)']);
  registerRows(allRows);
});
test('batch 2 after CL-14 and batch 3: nothing held; only Canal has no rule (it is a terrain piece)', () => {
  // Expected-value reasoning: CL-14 words fill every held row; Granary was held until Cotton Field and Vineyard
  // existed (batch 3, Commercial). An empty rules list passes every cover check (Portal lesson), so name the one row allowed to have none.
  assert.deepEqual([...agriculturalHeld, ...maritimeHeld].map((x) => x.name), []);
  assert.deepEqual([...agriculturalRows, ...maritimeRows].filter((x) => x.rules.length === 0).map((x) => x.name), ['Canal']);
});
test('Well is live once Crops exist: an adjacent Wheat Field grows in 1 week', () => {
  // Source: Well "Adjacent Crops grow in 1 week". Expected-value reasoning: wait cut by 2 (3 to 1), so the countdown
  // is 1,0 and the grow rule fires in the 2nd playWeek, not the 4th. Without the Well it is still unripe after 2 weeks.
  registerRows(fullRows);
  const s = fromAscii(['LW.'], { W: 'Wheat Field', L: 'Well' }); // Well first: a wait is set when the piece appears
  for (let i = 0; i < 2; i++) playWeek(s, null);
  assert.equal(allPieces(s).find((p) => p.x === 1).kind, 'Wheat Field (grown)');
  const s2 = fromAscii(['.W.'], { W: 'Wheat Field' });
  for (let i = 0; i < 2; i++) playWeek(s2, null);
  assert.equal(allPieces(s2)[0].kind, 'Wheat Field');
  registerRows(allRows);
});
