// Run: node --test --test-concurrency=1 experiments/tree-groups/events.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { genomeToSentences, validateSentence } from '../../src/vocab.js';
import { GROUP_PRESETS } from '../../src/presets.js';
import { makePacer } from '../dead-paths/pass-1/pacer.mjs';
import { readSandbox } from './sandbox.mjs';
import { EVENT_TREES, EVENTS, allowedPlaces, listeners, readEvents, singles } from './events.mjs';

test('twelve new trees, three per event, each a lawful sentence', () => {
  assert.equal(Object.keys(EVENT_TREES).length, 12);
  for (const g of Object.values(EVENT_TREES)) for (const s of genomeToSentences(g)) assert.doesNotThrow(() => validateSentence(s), g.name);
});

test('today one tree hears each event', () => assert.deepEqual(
  Object.fromEntries(EVENTS.map((e) => [e, listeners(GROUP_PRESETS, e)])),
  { death: ['Rowan'], birth: ['Cypress'], remove: ['Elder'], activate: ['Hawthorn'] }));

test('a new tree never takes the last listener of another event', () => {
  assert.equal(allowedPlaces('death').length, 10);
  assert.ok(allowedPlaces('death').includes('Rowan'));
  assert.ok(!allowedPlaces('death').includes('Elder') && !allowedPlaces('death').includes('Aspen'));
  assert.equal(singles().length, 120);
});

// The new observer against the planting counter that was there before, on the same game.
test('counting events agrees with the planting counter and changes no game', async () => {
  const job = { swaps: [], bot: 'farmer', seed: 1 };
  const before = await readSandbox(job, makePacer()), after = await readEvents(job, makePacer());
  assert.equal(after.vitality, before.vitality);
  assert.deepEqual(after.chains, before.chains);
  assert.deepEqual(after.events['neighbor planted'], [before.plantings, before.answered]);
  for (const e of EVENTS) assert.ok(after.events[e][1] <= after.events[e][0], e);
});
