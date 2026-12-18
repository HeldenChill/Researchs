// Experiment checks: node --test check.mjs   (not part of npm test, on purpose).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generate, controls, compileTree, classify, sample, genomeOf } from './lib.mjs';
import { validateSentence } from '../../src/vocab.js';
import { SCENARIOS, board, seasonEnd, plant, raw } from './traces.mjs';
import { makeRng } from '../../src/rng.js';

const canon = (o) => JSON.stringify(o, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v));
const G = generate();
const live = G.candidates.filter((c) => c.engine && !c.inert);

test('counts inside the explored bounds', () => {
  // 10 when x 3 condition x 7 reach x 6 target x 3 select x 14 do = 52920.
  assert.equal(G.candidates.length, 52920);
  assert.equal(G.duplicates, 0);
  assert.equal(G.candidates.filter((c) => c.grammar).length, 52920); // grammar has no slot type rules
  assert.equal(G.candidates.filter((c) => c.engine).length, 19350);
  assert.equal(live.length, 17838);
});

test('reproducible: same enumeration, same seeded sample; another seed differs', () => {
  const again = generate();
  assert.deepEqual(again.candidates.map((c) => c.key), G.candidates.map((c) => c.key));
  const a = sample(live, 15, 20261218).map((c) => c.key), b = sample(live, 15, 20261218).map((c) => c.key);
  assert.deepEqual(a, b);
  assert.notDeepEqual(sample(live, 15, 7).map((c) => c.key), a);
});

test('all 11 controls: grammar ok, engine ok, round trip to the exact preset rule, inside the generated live set', () => {
  const ctl = controls();
  assert.equal(ctl.length, 11);
  const liveRules = new Set(live.map((c) => canon(c.rule)));
  for (const c of ctl) {
    assert.ok(validateSentence(c.sentence).ok, c.name);
    const out = compileTree(c.sentence);
    assert.ok(out.ok, `${c.name}: ${out.reason}`);
    assert.equal(canon(out.rule), canon(c.rule), c.name);
    assert.ok(liveRules.has(canon(c.rule)), c.name);
  }
});

test('invalid sentences fail the grammar gate', () => {
  const bad = [
    { actor: 'tree', when: { every: 0 }, reach: { range: 1 }, do: [{ verb: 'add', amount: 5 }] },
    { actor: 'tree', when: { on: 'sunrise' }, reach: { range: 1 }, do: [{ verb: 'activate' }] },
    { actor: 'tree', when: { every: 2 }, reach: { range: 0, shape: 'cross' }, do: [{ verb: 'add', amount: 5 }] },
    { actor: 'tree', when: { every: 2 }, reach: { range: 1 }, then: { reach: { range: 1 } }, do: [{ verb: 'add', amount: 5 }] },
    { actor: 'tree', when: { every: 2 }, reach: { range: 1 }, do: [] },
  ];
  for (const s of bad) assert.equal(classify(s).grammar, false, JSON.stringify(s));
});

test('engine gate rejects what the engine would run differently', () => {
  const r = (s) => compileTree({ actor: 'tree', reach: { range: 1 }, kind: 'trees', ...s });
  assert.match(r({ when: { every: 1 }, do: [{ verb: 'boost', amount: 1 }] }).reason, /aura/);
  assert.match(r({ when: { always: true }, do: [{ verb: 'add', amount: 5 }] }).reason, /never fire/);
  assert.match(r({ when: { every: 1 }, select: { pick: 1, by: 'random' }, do: [{ verb: 'change', op: 'create child' }] }).reason, /oldest/);
  assert.match(r({ when: { on: 'choose' }, do: [{ verb: 'activate' }] }).reason, /no tree listener/);
  assert.match(r({ when: { every: 1 }, do: [{ verb: 'change', op: 'create copy' }] }).reason, /not built/);
});

// Engine-gate evidence on the real engine.
test('fired boost does nothing: Oaks score as without it (2 Oaks x 2 broadleaf targets x 10)', () => {
  assert.equal(SCENARIOS.firedBoost().vitality, 40);
});
test('always + add never fires: only the Oak scores (10 on its broadleaf neighbour)', () => {
  assert.equal(SCENARIOS.auraAdd().vitality, 10);
});
test('pick 1 by random on create child takes the oldest neighbour on every seed', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const s = board([[raw({ when: { every: 1 }, reach: { range: 1 }, pick: 1, do: [{ verb: 'change', op: 'create child' }] }, 'R'), 1, 1], ['Oak', 0, 1, 1], ['Oak', 2, 1, 7]], seed);
    seasonEnd(s);
    assert.equal(s.born[0].partner.x, 2, `seed ${seed}`);
  }
});

test('traces: Aspen wake, and a matching event is not a reachable chain', () => {
  // Aspen wakes 3 roots: 2 Oaks add 10 to Aspen each, Hawthorn adds 5 to 2 broadleaf-blind neighbours = 10. Total 30.
  assert.equal(SCENARIOS.aspenWake().vitality, 30);
  // Elder 2 cells from the snag: Rowan's remove event never reaches it.
  const far = SCENARIOS.figRowanElder();
  assert.ok(!far.chainLog.some((e) => e.name === 'Elder'));
  const near = SCENARIOS.figRowanElderNear();
  assert.ok(near.chainLog.some((e) => e.name === 'Elder' && e.event === 'remove'));
  assert.ok(near.vitality > far.vitality);
});

test('trace: Mourner (on death, activate) gives Fig chains neither makes alone', () => {
  const pair = SCENARIOS.mournerWithFig();
  assert.ok(pair.chainLog.some((e) => e.name === 'Mourner' && e.event === 'death'));
  assert.ok(pair.chainLog.some((e) => e.name === 'Strangler Fig' && e.event === 'activate'));
  assert.ok(!SCENARIOS.mournerAlone().chainLog.some((e) => e.name === 'Mourner'));
});

test('smoke: 500 sampled live candidates run in a placement and a season end without error or wave cap', () => {
  for (const c of sample(live, 500, 99)) {
    const g = genomeOf(c);
    const s = board([[g, 2, 2], ['Oak', 1, 2], ['Strangler Fig', 3, 2], ['Rowan', 2, 3], ['Elder', 2, 1], ['Hawthorn', 3, 3]]);
    plant(s, 'Aspen', 1, 1);
    seasonEnd(s);
    assert.equal(s.stats.waveCapHits, 0, c.key);
    assert.ok(Number.isFinite(s.vitality), c.key);
  }
});

test('TG-1 statuses: 17838 valid, 1512 inert, 33570 unsupported; controls valid; probes invalid', () => {
  const t = {};
  for (const c of G.candidates) t[c.status] = (t[c.status] ?? 0) + 1;
  assert.deepEqual(t, { valid: 17838, unsupported: 33570, inert: 1512 });
  for (const c of controls()) assert.equal(classify(c.sentence).status, 'valid', c.name);
  assert.equal(classify({ actor: 'tree', when: { every: 0 }, reach: { range: 1 }, do: [{ verb: 'add', amount: 5 }] }).status, 'invalid');
});

test('TG-6 fixed: snag filter + pick + create child runs without crash and breeds nothing', () => {
  const g = raw({ when: { every: 1 }, reach: { range: 1 }, filter: { tags: ['deadwood'] }, pick: 1, do: [{ verb: 'change', op: 'create child' }] }, 'Bad');
  const s = board([[g, 1, 1], ['Oak', 2, 1]]);
  s.cells.get('0,1').snag = { tags: ['deadwood'], blight: false, fromId: 0 };
  s.cells.get('0,0').snag = { tags: ['deadwood'], blight: false, fromId: 0 };
  assert.doesNotThrow(() => seasonEnd(s));
  assert.equal(s.born.length, 0);
});
