import test from 'node:test';
import assert from 'node:assert/strict';
import { registerRows } from '../src/words.js';
import { allRows } from '../src/rows/index.js';
import { arcaneRows, arcaneHeld } from '../src/rows/arcane.js';
import { roguesRows, roguesHeld } from '../src/rows/rogues.js';
import { coverageReport } from '../src/cover.js';
import { playWeek } from '../src/week.js';
import { allPieces } from '../src/state.js';
import { fromAscii } from './helpers.js';

test('Arcane has 5 rows, Rogues has 4 (rows plus held)', () => {
  assert.equal(arcaneRows.length + arcaneHeld.length, 5);
  assert.equal(roguesRows.length + roguesHeld.length, 4);
});
test('every Arcane and Rogues row in fullRows is covered', () => {
  const r = coverageReport([...allRows, ...arcaneRows, ...roguesRows]);
  for (const name of [...arcaneRows, ...roguesRows].map((x) => x.name)) assert.equal(r.rows.find((x) => x.name === name).covered, true, name);
});
test("Nomad's Wagon moves: after 4 weeks one Wagon, on a new tile", () => {
  // Expected-value reasoning: every(3) fires in the 4th playWeek: fromAscii sets wait 3, it counts down at each week end (3,2,1,0) and runs when 0, as the trace showed. It creates a Wagon on an empty
  // adjacent tile, then removes itself, so exactly one Wagon stands and it is not at (1,1).
  registerRows([...allRows, ...arcaneRows, ...roguesRows]);
  const s = fromAscii(['...', '.W.', '...'], { W: "Nomad's Wagon" });
  for (let i = 0; i < 4; i++) playWeek(s, null);
  const wagons = allPieces(s).filter((p) => p.kind === "Nomad's Wagon");
  assert.equal(wagons.length, 1);
  assert.notDeepEqual([wagons[0].x, wagons[0].y], [1, 1]);
  registerRows(allRows);
});
