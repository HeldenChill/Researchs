import test from 'node:test';
import assert from 'node:assert/strict';
import { councilRows, councilHeld } from '../src/rows/council.js';
import { modifierRows, modifierHeld } from '../src/rows/modifiers.js';
import { itemRows } from '../src/rows/index.js';
import { coverageReport } from '../src/cover.js';

test('15 councillors and 16 sourced modifiers are written (held until batch 5 proposals)', () => {
  // Expected-value reasoning: council-guide.txt lists 15 councillors; modifiers with text: 7 Tomes + 9 named items.
  assert.equal(councilRows.length + councilHeld.length, 15);
  assert.equal(modifierRows.length + modifierHeld.length, 16);
  assert.ok([...councilHeld, ...councilRows].every((r) => r.guild === 'Council'));
  assert.ok([...modifierHeld, ...modifierRows].every((r) => r.guild === 'Modifier' && /\.txt/.test(r.note)));
});
test('after CL-17: nothing held, every councillor and modifier is covered; only the 2 paints have no rule', () => {
  // Expected-value reasoning: P5-a to P5-l fill every row. Rainbow and Ghost Paint carry a paint key, not rules
  // (paintPiece applies them; the consumable use is out of scope).
  assert.deepEqual([...councilHeld, ...modifierHeld], []);
  const r = coverageReport(itemRows);
  for (const x of [...councilRows, ...modifierRows]) assert.equal(r.rows.find((q) => q.name === x.name).covered, true, x.name);
  assert.deepEqual([...councilRows, ...modifierRows].filter((x) => x.rules.length === 0).map((x) => x.name), ['Rainbow Paint', 'Ghost Paint']);
});
