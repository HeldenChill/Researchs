// The Research section of the page: its numbers come from the saved sandbox games. Run: node --test test/research.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { build } from 'esbuild';
import { rows, summarize } from '../research-data.mjs';

const saved = JSON.parse(readFileSync(new URL('../src/research.json', import.meta.url), 'utf8'));
const pairs = (list, ...keys) => list.map((x) => keys.map((k) => x[k]));

test('the saved numbers are what the saved games give', () => assert.deepEqual(saved, summarize(rows())));

// The figures of the written report (experiments/tree-groups/REPORT.md, "Tree sandbox").
test('the answered share of the winning pair is the report\'s', () => {
  assert.equal(saved.games, 8552);
  assert.equal(saved.cut, 0);
  assert.deepEqual(pairs(saved.answered, 'bot', 'today', 'set'), [['farmer', 28, 62], ['network', 28, 83], ['scorer', 36, 71]]);
});
test('the screen and the eight trees are the report\'s', () => {
  assert.deepEqual(saved.screen, { singles: 112, singlesInside: 46, groups: 80, groupsInside: 41 });
  assert.deepEqual(pairs(saved.trees, 'name', 'gain', 'inside'), [
    ['Planting breeder', 34, 5], ['Maple on planting', 21, 5], ['Planting waker', 20, 8], ['Century Tree', 0, 0],
    ['Mushroom', -1, 5], ['Mangrove', -1, 10], ['Fern', -2, 6], ['Coffin Tree', -2, 7]]);
});
test('the price is the report\'s', () => {
  assert.deepEqual(saved.price, {
    score: [1.46, 0.88, 1.87], chains: [[16.1, 15.7], [9.8, 20], [10.8, 15.9]],
    bred: [29, 96], oneSort: [33, 51], plantings: [121, 262], zero: [1, 3],
  });
  assert.deepEqual(saved.calm, { answered: [62, 75], score: [1.06, 1.54], chains: [14.2, 6.1] });
});

const out = await build({ entryPoints: [new URL('../src/research.ts', import.meta.url).pathname.replace(/^\/(\w:)/, '$1')], bundle: true, format: 'esm', write: false });
const page = await import(`data:text/javascript;base64,${Buffer.from(out.outputFiles[0].contents).toString('base64')}`);
const ids = {};
globalThis.document = { getElementById: (id) => (ids[id] ??= { innerHTML: '' }) };
page.renderResearch();
const count = (id, re) => (ids[id].innerHTML.match(re) ?? []).length;

test('each new tree has one row, drawn as a sentence', () => {
  assert.equal(count('r-trees', /<tr>/g), 8);
  assert.equal(count('r-trees', /class="sent"/g), 8);
});
test('today one tree hears a planting, three with the two new trees', () => assert.deepEqual(
  [...ids['r-ears'].innerHTML.matchAll(/<li class="heard">([^<]+)</g)].map((m) => m[1]),
  ['Aspen', 'Aspen', 'Planting breeder', 'Maple on planting'])); // the order of the draw
test('every place in the page that the script fills exists, and the rail leads there', () => {
  const text = readFileSync(new URL('../page.html', import.meta.url), 'utf8');
  for (const id of Object.keys(ids)) assert.ok(text.includes(`id="${id}"`), id);
  assert.match(text, /href="#research"/);
  assert.match(text, /id="research"/);
});

// The other events, held to the report's "Other events" section.
test('how often each event is answered today', () => assert.deepEqual(saved.events.today.map((t) => [t.name, t.times, ...t.answered]),
  [['planting', 137, 28, 28], ['death', 125, 29, 28], ['birth', 68, 33, 33], ['clearing', 35, 28, 27], ['wake', 1050, 41, 28]]));
test('the best set per event and its verdict', () => assert.deepEqual(
  saved.events.best.map((b) => [b.into, b.out, ...b.answered.map((a) => a[1]), ...b.score, b.wins]),
  [['death breeder', 'Strangler Fig', 46, 66, 1.37, 0.6, false], ['birth points', 'Birch', 55, 44, 1.13, 0.95, true],
    ['clearing breeder', 'Birch', 47, 45, 1.12, 0.78, false], ['wake points', 'Birch', 44, 34, 1.26, 1.24, true]]));
test('twelve event trees, one row each in the drawer', () => {
  assert.deepEqual(saved.events.trees.map((t) => t.inside), [1, 1, 4, 1, 2, 1, 2, 2, 1, 2, 4, 4]);
  assert.equal(count('r-ev-trees', /<tr>/g), 12);
  assert.equal(count('r-ev-best', /<tr>/g), 4);
});

// Counted from the same saved games. Not in the written report: chains of 4+ steps.
test('the winning pair loses every chain of 4 for a bot that plants no bred seed', () => {
  assert.deepEqual(saved.long, { games: 100, withFour: [76, 0], fourPerGame: [1.9, 0] });
});
test('the map holds every set played by both bots, today apart', () => {
  assert.equal(saved.map.sets.length, 192);
  assert.deepEqual(saved.map.today, { answered: saved.map.today.answered, four: 2.15 });
  assert.equal(saved.map.sets.filter((s) => s.inside).length > 0, true);
});
test('the single swaps that keep long chains', () => {
  assert.deepEqual(saved.keep.map((k) => `${k.out}>${k.into}`).sort(), ['Birch>Planting breeder', 'Birch>Planting waker', 'Yew>Planting waker']);
});
