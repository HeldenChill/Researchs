import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { registerRows, rowOf, tagsOf, multOf, rangeOf, waitOf, neighboursOf, legalCells, validateRow } from '../src/words.js';
import { pieceAt } from '../src/state.js';
import { fromAscii } from './helpers.js';
import { toyRows } from './fixtures/toy-rows.js';

before(() => registerRows(toyRows));
const L = { A: 'ToyPlain', S: 'ToyScorer', R: 'Rocks', F: 'Forest', L: 'ToyLamp', B: 'ToyBoost', N: 'ToyNoMult', P: 'ToyPlaza', D: 'ToyDup', '#': 'ToyRail' };

test('neighboursOf adjacent excludes itself', () => {
  const s = fromAscii(['...', '.A.', '...'], L);
  const a = pieceAt(s, 1, 1);
  assert.equal(neighboursOf(s, a, { reach: 'adjacent' }).length, 0);
  const s2 = fromAscii(['RRR', 'RAR', 'RR.'], L);
  assert.equal(neighboursOf(s2, pieceAt(s2, 1, 1), { reach: 'adjacent' }).length, 7);
});

test('range filter by tags', () => {
  const s = fromAscii(['A.....', 'N.....', '..A...', '......'], L);
  const a = pieceAt(s, 0, 0);
  const got = neighboursOf(s, a, { reach: 'range', range: 2, filter: { tags: ['Engineering'] } });
  assert.deepEqual(got, []); // (2,2) is d2=8, out of range 2
  const got3 = neighboursOf(s, a, { reach: 'range', range: 3, filter: { tags: ['Engineering'] } });
  assert.deepEqual(got3.map((p) => [p.x, p.y]), [[2, 2]]);
});

test('connect railway extends adjacency across orthogonally connected rails only', () => {
  const s = fromAscii(['A##A'], L);
  const a = pieceAt(s, 0, 0);
  assert.deepEqual(neighboursOf(s, a, { reach: 'adjacent', filter: { kind: 'ToyPlain' } }).map((p) => p.x), [3]);
  const d = fromAscii(['A#..', '..#A'], L);
  assert.deepEqual(neighboursOf(d, pieceAt(d, 0, 0), { reach: 'adjacent', filter: { kind: 'ToyPlain' } }), []);
});

test('multOf is 1 plus sum of boosts; 1 when takesMult false', () => {
  const s = fromAscii(['BAB', '.N.'], L);
  assert.equal(multOf(s, pieceAt(s, 1, 0)), 3);
  assert.equal(multOf(s, pieceAt(s, 1, 1)), 1);
  const s2 = fromAscii(['.A.'], L);
  assert.equal(multOf(s2, pieceAt(s2, 1, 0)), 1);
});

test('waitOf with two adjacent lamps and base 3 is 1, never 0', () => {
  const s = fromAscii(['LAL'], L);
  assert.equal(waitOf(s, pieceAt(s, 1, 0), 3), 1);
  const s1 = fromAscii(['LA.'], L);
  assert.equal(waitOf(s1, pieceAt(s1, 1, 0), 3), 2);
  const s3 = fromAscii(['LAL', 'LLL'], L);
  assert.equal(waitOf(s3, pieceAt(s3, 1, 0), 3), 1);
});

test('rangeOf and tagsOf basics', () => {
  const s = fromAscii(['.A.'], L);
  assert.equal(rangeOf(s, pieceAt(s, 1, 0), 2), 2);
  assert.deepEqual(tagsOf(s, pieceAt(s, 1, 0)), ['Toy', 'Engineering']);
});

test('legalCells honours placedOn and noDuplicateRange; Plaza lifts the duplicate limit', () => {
  const s = fromAscii(['s.s', '...'], L);
  assert.deepEqual(legalCells(s, 'ToySandOnly').map((p) => [p.x, p.y]), [[0, 0], [2, 0]]);
  const d = fromAscii(['D....', '.....', '.....'], L);
  const cells = legalCells(d, 'ToyDup');
  assert.ok(!cells.some((p) => p.x === 1 && p.y === 1), 'within range 2');
  assert.ok(cells.some((p) => p.x === 4 && p.y === 0), 'far away is legal');
  const q = fromAscii(['DP...', '.....'], L);
  assert.ok(legalCells(q, 'ToyDup').some((c) => c.x === 2 && c.y === 1) === true, 'adjacent to Plaza (1,0): exempt even though within range 2 of D');
  const q2 = fromAscii(['D....', '.....'], L);
  assert.ok(!legalCells(q2, 'ToyDup').some((c) => c.x === 2 && c.y === 1));
});

test('legalCells needs adjacent Forest; occupied cells are illegal', () => {
  const s = fromAscii(['F..', '...', '..A'], L);
  assert.deepEqual(legalCells(s, 'ToyNeedsForest').map((p) => [p.x, p.y]), [[1, 0], [0, 1], [1, 1]]);
});

test('validateRow returns [] for toy rows and names an unknown word', () => {
  for (const r of toyRows) assert.deepEqual(validateRow(r), [], r.name);
  const bad = { ...toyRows[0], rules: [{ when: { kind: 'every', n: 1 }, do: [{ word: 'teleport' }] }] };
  assert.ok(validateRow(bad).some((m) => m.includes('teleport')));
  assert.ok(validateRow({ ...toyRows[1], weird: 1 }).some((m) => m.includes('weird')));
});

test('rowOf knows resources and throws on unknown kind', () => {
  assert.deepEqual(rowOf('Rocks').tags, ['Resource']);
  assert.throws(() => rowOf('Nope'));
});
