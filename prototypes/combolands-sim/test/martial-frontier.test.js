import test from 'node:test';
import assert from 'node:assert/strict';
import { registerRows, multOf } from '../src/words.js';
import { allRows, fullRows } from '../src/rows/index.js';
import { martialRows, martialHeld } from '../src/rows/martial.js';
import { frontierRows, frontierHeld } from '../src/rows/frontier.js';
import { coverageReport } from '../src/cover.js';
import { playWeek } from '../src/week.js';
import { allPieces, pieceAt } from '../src/state.js';
import { fromAscii } from './helpers.js';

test('Martial has 15 rows, Frontier has 15 (rows plus held)', () => {
  assert.equal(martialRows.length + martialHeld.length, 15);
  assert.equal(frontierRows.length + frontierHeld.length, 15);
});
test('every Martial and Frontier row in fullRows is covered', () => {
  const r = coverageReport(fullRows);
  for (const name of [...martialRows, ...frontierRows].map((x) => x.name)) assert.equal(r.rows.find((x) => x.name === name).covered, true, name);
});
test('Effigy Pyre: after 5 weeks it triggers its neighbours and removes itself', () => {
  // Expected-value reasoning: every 5, not on the placement week, fires in the 6th playWeek (fromAscii countdown 5..0).
  // The Pyre at (1,0) activates the Banner at (0,0) (Banner only has a removed rule, so nothing runs), then removes
  // itself. Only the Banner is left.
  registerRows(fullRows);
  const s = fromAscii(['BP.'], { B: 'Banner', P: 'Effigy Pyre' });
  for (let i = 0; i < 6; i++) playWeek(s, null);
  assert.deepEqual(allPieces(s).map((p) => p.kind), ['Banner']);
  registerRows(allRows);
});
test('Banner: only when removed, +0.3 Mult to every adjacent building', () => {
  // Expected-value reasoning: Church at (0,0), Banner at (1,0). A test row placed at (2,0) removes its adjacent pieces
  // (the Banner). The Banner hears its own removal and boosts the pieces adjacent to its tile: the Church, 1 to 1.3.
  const remover = { name: 'Test Remover', guild: null, tier: 'standard', tags: [], note: 'test only',
    rules: [{ when: { kind: 'placed' }, select: { reach: 'adjacent', filter: { kind: 'Banner' }, pick: 'all' }, do: [{ word: 'change', op: 'remove' }] }] };
  registerRows([...fullRows, remover]);
  const s = fromAscii(['CB.'], { C: 'Church', B: 'Banner' });
  assert.equal(multOf(s, pieceAt(s, 0, 0)), 1);
  playWeek(s, { kind: 'Test Remover', x: 2, y: 0 });
  assert.equal(pieceAt(s, 1, 0), null);
  assert.equal(Math.round(multOf(s, pieceAt(s, 0, 0)) * 10) / 10, 1.3);
  registerRows(allRows);
});
test('batch 4 after CL-16: nothing held; every Martial and Frontier row has a rule', () => {
  // Expected-value reasoning: CL-16 words fill the 5 held rows. An empty rules list passes every cover check
  // (Portal lesson), so check that no row in these guilds is empty.
  assert.deepEqual([...martialHeld, ...frontierHeld].map((x) => x.name), []);
  assert.deepEqual([...martialRows, ...frontierRows].filter((x) => x.rules.length === 0).map((x) => x.name), []);
});
