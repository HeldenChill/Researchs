import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { registerRows, rowOf, legalCells, waitOf, multOf, rangeOf, validateRow } from '../src/words.js';
import { industrialRows } from '../src/rows/industrial.js';
import { customRows } from '../src/rows/custom.js';
import { playWeek } from '../src/week.js';
import { pieceAt, allPieces } from '../src/state.js';
import { fromAscii } from './helpers.js';

before(() => registerRows(industrialRows));
const sand = (kind) => ({ kind, terrain: 'sand' });
const L = { N: sand('Nitrary'), S: 'Stockpile', O: 'Outpost', Q: sand('Quarry'), Y: 'Lumberyard', M: sand('Mine'), T: 'Tool Shed', W: 'Workshop', B: 'Blacksmith', C: 'Carpenter', U: 'Sawmill', X: 'Smelter', Z: 'Slums', D: 'Depot', K: 'Factory', F: 'Forest', R: 'Rocks', E: 'Ore', L: 'Lumber' };
const due = (s, x, y, i = 0) => { pieceAt(s, x, y).counters[`wait${i}`] = 0; };
const names = (r) => r.runs.map((e) => e.building);
const pos = (cells) => cells.map((p) => [p.x, p.y]);

test('all 15 Industrial rows validate, are unique and named as the guide', () => {
  assert.equal(industrialRows.length, 15);
  assert.equal(new Set(industrialRows.map((r) => r.name)).size, 15);
  for (const r of industrialRows) assert.deepEqual(validateRow(r), [], r.name);
  assert.ok(industrialRows.every((r) => r.guild === 'Industrial'));
});

test('Nitrary removes one Forest in range 3 and scores 50; with none in range scores 0 and still counts against cap', () => {
  const s = fromAscii(['N.F'], L);
  due(s, 0, 0);
  const r = playWeek(s, null);
  assert.equal(r.score, 50);
  assert.equal(pieceAt(s, 2, 0), null);
  const s2 = fromAscii(['N...F'], L);
  due(s2, 0, 0);
  const r2 = playWeek(s2, null);
  assert.equal(r2.score, 0);
  assert.equal(r2.runs[0].counted, true);
});

test('Nitrary is legal on sand only', () => {
  const s = fromAscii(['s.', '..'], L);
  assert.deepEqual(pos(legalCells(s, 'Nitrary')), [[0, 0]]);
});

test('Stockpile on open ground scores 200 (20 empty tiles in range 2 times 10); with 3 occupied tiles 170', () => {
  const open = fromAscii(Array(7).fill('.......'), L);
  assert.equal(playWeek(open, { kind: 'Stockpile', x: 3, y: 3 }).score, 200);
  const rows = Array(7).fill('.......');
  rows[2] = '...F...'; rows[3] = '..F.F..';
  const s = fromAscii(rows, L);
  assert.equal(playWeek(s, { kind: 'Stockpile', x: 3, y: 3 }).score, 170);
});

test('Outpost activates the one adjacent building whose only neighbour is the Outpost; cannot be activated', () => {
  const s = fromAscii(['SOSS'], L);
  due(s, 1, 0);
  const r = playWeek(s, null);
  assert.deepEqual(names(r), ['Outpost', 'Stockpile']);
  assert.equal(r.runs[1].pieceId, pieceAt(s, 0, 0).id);
  const s2 = fromAscii(['OO'], L);
  due(s2, 0, 0);
  assert.deepEqual(names(playWeek(s2, null)), ['Outpost']);
});

test('Quarry creates Rocks on the only empty tile in range 2; with no empty tile and no overwritable it creates nothing', () => {
  const s = fromAscii(['RRRRR', 'RRRRR', 'RRQRR', 'RRR.R', 'RRRRR'], L);
  due(s, 2, 2);
  const r = playWeek(s, null);
  assert.equal(pieceAt(s, 3, 3).kind, 'Rocks');
  assert.equal(r.runs[0].counted, true);
  const full = fromAscii(Array(5).fill('RRRRR').map((row, y) => (y === 2 ? 'RRQRR' : row)), L);
  due(full, 2, 2);
  const before = allPieces(full).length;
  playWeek(full, null);
  assert.equal(allPieces(full).length, before);
});

test('Lumberyard is legal only adjacent to Forest and creates Lumber on the only free adjacent tile', () => {
  const s = fromAscii(['F..', '...'], L);
  assert.deepEqual(pos(legalCells(s, 'Lumberyard')), [[1, 0], [0, 1], [1, 1]]);
  const c = fromAscii(['FRR', 'RYR', 'RR.'], L);
  due(c, 1, 1);
  playWeek(c, null);
  assert.equal(pieceAt(c, 2, 2).kind, 'Lumber');
});

test('Mine is legal only on sand adjacent to Rocks and creates Ore on the only free adjacent tile', () => {
  const s = fromAscii(['sRs', 's..'], L);
  assert.deepEqual(pos(legalCells(s, 'Mine')), [[0, 0], [2, 0], [0, 1]]);
  const c = fromAscii(['RRR', 'RMR', 'RR.'], L);
  due(c, 1, 1);
  playWeek(c, null);
  assert.equal(pieceAt(c, 2, 2).kind, 'Ore');
});

test('Tool Shed: Lumber created in range 4 with Quarry, Lumberyard and 2 Rocks scores 50', () => {
  const s = fromAscii(['TQS', 'RRS', 'SY.'], L);
  due(s, 1, 2);
  const r = playWeek(s, null);
  assert.equal(pieceAt(s, 2, 2).kind, 'Lumber');
  assert.equal(r.score, 50);
  assert.deepEqual(names(r), ['Lumberyard', 'Tool Shed']);
  assert.equal(r.runs[1].kind, 'signal');
});

test('Sawmill activates exactly 1 target when due; after removing adjacent Lumber it has 2; does not fire its timer on placement week', () => {
  const s = fromAscii(['LUQM'], L);
  due(s, 1, 0, 0); due(s, 1, 0, 1);
  const r1 = playWeek(s, null);
  assert.equal(r1.runs.filter((e) => e.kind === 'activate').length, 1);
  assert.notEqual(pieceAt(s, 0, 0)?.kind, 'Lumber'); // the activated Quarry may fill the freed tile with Rocks
  assert.equal(pieceAt(s, 1, 0).counters.targets, 1);
  due(s, 1, 0, 0);
  const r2 = playWeek(s, null);
  assert.equal(r2.runs.filter((e) => e.kind === 'activate').length, 2);
  const p = fromAscii(['.QM'], L);
  const r3 = playWeek(p, { kind: 'Sawmill', x: 0, y: 0 });
  assert.equal(r3.runs.filter((e) => e.kind === 'activate').length, 0);
});

test('Smelter: due run scores 40 times Mult; at week end removes 1 adjacent Ore and gains Mult 2', () => {
  const s = fromAscii(['XE'], L);
  due(s, 0, 0, 0); due(s, 0, 0, 1);
  const r = playWeek(s, null);
  assert.equal(r.score, 40);
  assert.equal(pieceAt(s, 1, 0), null);
  assert.equal(multOf(s, pieceAt(s, 0, 0)), 2);
  const m = fromAscii(['X'], L);
  pieceAt(m, 0, 0).counters.mult = 1;
  due(m, 0, 0, 0);
  assert.equal(playWeek(m, null).score, 80);
});

test('Workshop gives 1 gold when a Resource is removed in range 4, none at range 5', () => {
  const near = fromAscii(['N.R', '...', 'W..'], L);
  due(near, 0, 0);
  playWeek(near, null);
  assert.equal(near.gold, 1);
  const far = fromAscii(['N.R.....W'], L);
  due(far, 0, 0);
  playWeek(far, null);
  assert.equal(far.gold, 0);
});

test('Blacksmith scores 160 with Carpenter and Factory in range 4; after 3 Ore removals its wait is 5', () => {
  const s = fromAscii(['BCK'], L);
  due(s, 0, 0, 0);
  assert.equal(playWeek(s, null).score, 160);
  const o = fromAscii(['EBE', '.E.'], L);
  const b = pieceAt(o, 1, 0);
  due(o, 1, 0, 1);
  for (let i = 0; i < 3; i++) playWeek(o, null);
  assert.equal(waitOf(o, b, 8), 5);
  playWeek(o, null);
  assert.equal(waitOf(o, b, 8), 5);
});

test('Carpenter scores 20 for 1 Woodworking in range 2; after 1 Lumber removal range is 3 and a Lumberyard at distance 3 counts', () => {
  const s = fromAscii(['C.UY', 'L...'], L);
  const c = pieceAt(s, 0, 0);
  due(s, 0, 0, 0); due(s, 0, 0, 1);
  assert.equal(playWeek(s, null).score, 20);
  assert.equal(rangeOf(s, c, 2), 3);
  due(s, 0, 0, 0);
  assert.equal(playWeek(s, null).score, 40);
});

test('Slums: a connected pair spreads 30% of weeks; diagonal pieces are 2 groups; cannot be activated', () => {
  const trials = 10000;
  const rate = (rows) => {
    let made = 0;
    for (let seed = 1; seed <= trials; seed++) {
      const s = fromAscii(rows, L, { seed });
      for (const p of allPieces(s)) if (p.kind === 'Slums') p.counters.wait0 = 0;
      const before = allPieces(s).length;
      playWeek(s, null);
      made += allPieces(s).length - before;
    }
    return made / trials;
  };
  const pair = rate(['......', '..ZZ..', '......']);
  assert.ok(Math.abs(pair - 0.3) <= 0.03, `pair ${pair}`);
  const diag = rate(['......', '..Z...', '...Z..', '......']);
  assert.ok(Math.abs(diag - 0.6) <= 0.03, `diag ${diag}`);
  assert.equal(rowOf('Slums').activatable, false);
  assert.ok(customRows.some((c) => c.name === 'Slums'));
});

test('Depot moves a Resource created in range 5 next to itself; with no free adjacent tile it stays', () => {
  const build = (fillDepotRing) => {
    const rows = Array.from({ length: 5 }, () => '.........'.split(''));
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) rows[y][x] = 'R';
    rows[2][2] = 'Q'; rows[3][3] = '.';
    rows[2][7] = 'D';
    if (fillDepotRing) for (let y = 1; y <= 3; y++) for (let x = 6; x <= 8; x++) if (!(x === 7 && y === 2)) rows[y][x] = 'R';
    return fromAscii(rows.map((r) => r.join('')), L);
  };
  const s = build(false);
  due(s, 2, 2);
  playWeek(s, null);
  assert.equal(pieceAt(s, 3, 3), null);
  const around = [];
  for (let y = 1; y <= 3; y++) for (let x = 6; x <= 8; x++) if (pieceAt(s, x, y)?.kind === 'Rocks') around.push([x, y]);
  assert.equal(around.length, 1);
  const f = build(true);
  due(f, 2, 2);
  playWeek(f, null);
  assert.equal(pieceAt(f, 3, 3).kind, 'Rocks');
  assert.equal(rowOf('Depot').activatable, false);
});

test('Factory is illegal with 4 adjacent Industrial buildings, legal with 5; a run adds 1 pack; cap 1', () => {
  const four = fromAscii(['SSS', 'S.R', 'RRR'], L);
  assert.ok(!legalCells(four, 'Factory').some((p) => p.x === 1 && p.y === 1));
  const five2 = fromAscii(['SSS', 'S.S', 'RRR'], L);
  assert.ok(legalCells(five2, 'Factory').some((p) => p.x === 1 && p.y === 1));
  const f = fromAscii(['K'], L);
  due(f, 0, 0);
  playWeek(f, null);
  assert.equal(f.packs, 1);
  assert.equal(rowOf('Factory').cap, 1);
});
