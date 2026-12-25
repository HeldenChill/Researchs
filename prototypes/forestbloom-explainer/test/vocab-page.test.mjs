// The page is read from the simulator: trees, words, laws and the example table. Run: node --test test/vocab-page.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { build } from 'esbuild';
import { WORDS, LAWS, genomeToSentences } from '../../forestbloom-sim/src/vocab.js';
import { GROUP_PRESETS } from '../../forestbloom-sim/src/presets.js';

const out = await build({ entryPoints: [new URL('../src/vocab-page.ts', import.meta.url).pathname.replace(/^\/(\w:)/, '$1')], bundle: true, format: 'esm', write: false });
const page = await import(`data:text/javascript;base64,${Buffer.from(out.outputFiles[0].contents).toString('base64')}`);

const ids = {};
globalThis.document = { getElementById: (id) => (ids[id] ??= { innerHTML: '', outerHTML: '' }) };
page.renderVocab();
const html = (id) => ids[id].innerHTML;
const count = (id, re) => (html(id).match(re) ?? []).length;
const items = (id, tag) => html(id).split(`<${tag}`).slice(1);

test('every word gets an entry', () => assert.equal(count('vocab-entries', /<article/g), WORDS.length));
test('one per group is drawn as its own tile', () => {
  const maple = genomeToSentences(GROUP_PRESETS.find((g) => g.name === 'Maple'))[0];
  assert.match(page.sentenceTiles(maple), /one per group/);
});
test('fourteen trees, each once, under four group heads', () => {
  assert.equal(count('tree-list', /<div class="who">/g), 14);
  assert.equal(count('tree-list', /<li class="group"/g), 4);
});
test('the new trees are marked new', () => {
  const marked = items('tree-list', 'li').filter((li) => li.includes('class="mark">new<'));
  assert.deepEqual(marked.map((li) => li.match(/<div class="who">.*?<\/span>([^<]+)/)[1]).sort(), ['Cypress', 'Maple', 'Sequoia', 'Walnut']);
});
test('words no sentence of today uses are marked, and still show an example', () => {
  const unused = items('vocab-entries', 'article').filter((a) => a.includes('not in today'));
  assert.deepEqual(unused.map((a) => a.match(/<h4>([^<]+)</)[1]).sort(), ['modify', 'tags (modify)', 'timer']);
  for (const a of unused) assert.match(a, /Used by /);
});
test('every law is listed, the ones outside today are marked', () => {
  assert.equal(count('law-list', /<li>/g), LAWS.length);
  const marked = items('law-list', 'li').filter((li) => li.includes('class="note"')).map((li) => li.match(/<b>(L\d+)\./)[1]);
  assert.deepEqual(marked, ['L5', 'L10', 'L15', 'L20']);
});
test('the cell table ends at the number the simulator gives', () => assert.match(html('cell-rows'), /555/));
// The fixed text of the page: counts that must follow the simulator, and nothing left from the older set.
test('page text holds for today', () => {
  const text = readFileSync(new URL('../page.html', import.meta.url), 'utf8');
  assert.ok(text.includes(`${WORDS.length} words`), 'word count');
  assert.equal(GROUP_PRESETS.length, 14);
  assert.match(text, /fourteen trees/i);
  assert.doesNotMatch(text, /23 words|eleven trees|blight spreads|Willow/i);
  // The simulator's own texts say season; the page says year, and says so once.
  assert.doesNotMatch(text.replace('call a year a season', ''), /season/i);
});
