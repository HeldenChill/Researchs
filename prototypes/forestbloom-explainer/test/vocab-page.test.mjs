// The word list is read from the simulator: a new word must not break the page. Run: node --test test/vocab-page.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { WORDS, genomeToSentences } from '../../forestbloom-sim/src/vocab.js';
import { GROUP_PRESETS } from '../../forestbloom-sim/src/presets.js';

const out = await build({ entryPoints: [new URL('../src/vocab-page.ts', import.meta.url).pathname.replace(/^\/(\w:)/, '$1')], bundle: true, format: 'esm', write: false });
const page = await import(`data:text/javascript;base64,${Buffer.from(out.outputFiles[0].contents).toString('base64')}`);

test('every word gets an entry', () => {
  const ids = {};
  globalThis.document = { getElementById: (id) => (ids[id] ??= { innerHTML: '', outerHTML: '' }) };
  page.renderVocab();
  assert.equal(ids['vocab-entries'].innerHTML.match(/<article/g).length, WORDS.length);
});
test('one per group is drawn as its own tile', () => {
  const maple = genomeToSentences(GROUP_PRESETS.find((g) => g.name === 'Maple'))[0];
  assert.match(page.sentenceTiles(maple), /one per group/);
});
