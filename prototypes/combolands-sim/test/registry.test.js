import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { WORD_REGISTRY } from '../src/registry.js';

const samples = fileURLToPath(new URL('./samples/', import.meta.url));

test('every registry word has a sample test', () => {
  for (const e of WORD_REGISTRY.filter((x) => x.approval !== 'CL-5')) {
    assert.ok(e.sample && fs.existsSync(samples + e.sample), `${e.word}: missing sample ${e.sample}`);
  }
});
test('registry lists every CL-5 do word', () => {
  const words = WORD_REGISTRY.filter((x) => x.kind === 'word').map((x) => x.word);
  for (const w of ['add', 'boost', 'change', 'activate', 'modify']) assert.ok(words.includes(w), w);
});
test('registry holds the reduce-phase count (10 section 0: 78 to 56, CL-18 to CL-24)', () => {
  assert.equal(WORD_REGISTRY.length, 56);
  assert.equal(WORD_REGISTRY.filter((x) => x.approval === 'CL-5').length, 28);
});
