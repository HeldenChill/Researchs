// Breeding laws of the group set: L14 the group follows the job, L15 every child can act.
import test from 'node:test';
import assert from 'node:assert/strict';
import { pace } from '../paced.mjs';
import { breed, mutate } from '../src/breed.js';
import { groupOf, canAct } from '../src/groups.js';
import { abilitiesOf, mergeTrees } from '../src/merge.js';
import { GROUP_PRESETS as KINDS } from '../src/presets.js';
import { genomeToSentences, validateSentence } from '../src/vocab.js';
import { makeState, placeTree } from '../src/board.js';
import { multiplier, effectiveN, fire } from '../src/rules.js';
import { lifeOf } from '../src/season.js';
import { runWaves, emit } from '../src/waves.js';
import { makeRng } from '../src/rng.js';
import { CONFIG } from '../src/config.js';
import { canMeet } from '../src/boardbreed.js';
import { oldLinden } from './fixtures/old-linden.js';

const J = JSON.stringify;
const CFG = { ...CONFIG, boardSize: 5, chainMode: 'waves', scoring: 'd', presetSet: 'groups', breedRule: 'coins', mutationChance: 0 }; // the inheritance before merging, still a switch
const G = (n) => (n === 'old Linden' ? oldLinden() : KINDS.find((p) => p.name === n));

// Does this rule ever change anything? Plays it on boards full of all kinds and dead trees. Must not use canAct.
function fullBoard(rule, turn) {
  const s = makeState(turn + 1, CFG);
  const me = placeTree(s, { ...structuredClone(KINDS[0]), name: 'me', tags: [groupOf(rule)], rules: [structuredClone(rule)] }, 2, 2, { age: 5, countdown: [9] });
  let k = turn;
  for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
    if (x === 2 && y === 2) continue;
    if ((x + 2 * y) % 5 === 0) s.cells.get(`${x},${y}`).snag = { tags: ['deadwood'], blight: false, lived: 6 };
    else placeTree(s, structuredClone(KINDS[k++ % KINDS.length]), x, y, { age: 5, countdown: [9] });
  }
  s.answered = new Set();
  return { s, me };
}
const wakeable = (t) => t.genome.rules[0].when.every || t.genome.rules[0].when.on === 'activate';
function auraActs(rule, turn) {
  const { s, me } = fullBoard(rule, turn), others = s.trees.filter((t) => t !== me);
  const numbers = () => J(others.map((t) => [multiplier(s, t), t.genome.rules[0].when.every ? effectiveN(s, t, 0) : 0, others.filter((o) => canMeet(s, t, o)).length]));
  const before = numbers();
  s.trees = others;
  return numbers() !== before;
}
function fireActs(rule, turn, at) {
  const { s, me } = fullBoard(rule, turn);
  for (const t of s.trees) t.asleep = t !== me; // only this tree may act
  const things = () => J([[...s.cells.values()].map((c) => [c.soil, !!c.tree, !!c.snag]), s.born.length, s.vitality, s.trees.map((t) => t.worn ?? 0)]);
  const before = things(), standing = s.trees.length;
  if (rule.when.every) runWaves(s, [{ tree: me, i: 0 }]);
  else if (rule.when.on === 'activate') { emit(s, 'activate', s.trees[1], me, me); runWaves(s, []); }
  else {
    const src = s.cells.get(at).tree;
    if (!src || (src === me && rule.when.on !== 'birth')) return false; // its own planting is not heard, a dead tree hears nothing
    emit(s, rule.when.on, src, null, src); runWaves(s, []);
  }
  const mine = s.chainLog.find((e) => e.name === 'me');
  if (!mine || ((rule.do[0].verb === 'change' || rule.do[0].to === 'lifespan') && J(mine.targets) === '["2,2"]')) return false; // breeding with or killing itself does not count
  if (rule.do[0].to === 'lifespan') return s.trees.length < standing || s.trees.some((t) => t.worn); // the job is the first step: points from a dead tree, which has no years to take, do not count
  return things() !== before || (rule.do[0].verb === 'activate' && mine.targets.some((p) => { const t = s.cells.get(p).tree; return t && t !== me && wakeable(t); }));
}
function acts(rule) {
  const places = rule.when.every || rule.when.on === 'activate' ? [null] : ['1,1', '3,2', '2,2'];
  for (let turn = 0; turn < KINDS.length; turn++)
    if (rule.when.always ? auraActs(rule, turn) : places.some((at) => fireActs(rule, turn, at))) return true;
  return false;
}

// Every way to mix does, when, reach and whom of the 14 rules, with the aura repair of breed.
const isAura = (r) => !!r.when.always;
const mixes = (() => {
  const rules = KINDS.map((p) => p.rules[0]), out = new Map();
  for (const d of rules) for (const w of rules) for (const r of rules) for (const s of rules) {
    const rule = { when: isAura(d) === !!w.when.always ? w.when : d.when, reach: r.reach, ...(s.filter && { filter: s.filter }), ...(s.pick !== undefined && { pick: s.pick }), do: d.do };
    out.set(J(rule), rule);
  }
  return [...out.values()];
})();

test('canAct agrees with the board on every mix', async () => {
  // Since 2026-12-26 Linden's job is always on, and nobody else picked one tree of any group: 6 whoms, not 7.
  assert.equal(mixes.length, 1560); // 9 jobs x 7 whens x 4 reaches x 6 whoms, and 2 always-on jobs x 24
  // By hand. The 9 jobs, looking for dead trees by roots 9 x 7, by the 3 that cannot use them in the 2 other reaches 3 x 7 x 2. Reaching only itself:
  // 4 jobs never 4 x 42, 5 jobs that add not on 3 whens 5 x 18, nor for 3 whoms on the 4 others 5 x 12. The 2 always-on jobs: 3 dead + 6 itself, each.
  assert.equal(mixes.filter((r) => !canAct(r)).length, 63 + 42 + 168 + 90 + 60 + 18);
  const wrong = [];
  for (const r of mixes) { await pace(); if (canAct(r) !== acts(r)) wrong.push(J(r)); }
  assert.deepEqual(wrong, []);
});
test('a mutation never turns the years Fig takes into a gift', () => {
  const fig = G('Strangler Fig');
  for (let i = 0; i < 200; i++) assert.deepEqual(mutate(fig, makeRng(i), CFG).rules[0].do[0], { verb: 'add', amount: -2, to: 'lifespan' });
});
test('three generations: one group, the right one, and every child can act', async () => {
  const seen = new Map();
  for (const mutationChance of [0, 1]) {
    const rng = makeRng(5), cfg = { ...CFG, mutationChance }, pool = [...KINDS];
    let made = 0, deepest = 0;
    for (let round = 0; round < 12; round++) for (const a of KINDS) for (const b of KINDS) {
      const child = breed(a, round % 3 === 2 ? pool[rng.int(pool.length)] : b, rng, cfg), rule = child.rules[0];
      assert.deepEqual(child.tags, [groupOf(rule)], J(rule));
      assert.ok(canAct(rule), J(rule));
      assert.deepEqual(validateSentence(genomeToSentences(child)[0]).errors, [], J(rule));
      pool[made++ % 400] = child; // rolls over, so later rounds breed with later generations
      deepest = Math.max(deepest, child.lineage.gen);
      seen.set(J(rule), rule);
      await pace();
    }
    assert.ok(deepest >= 3, `generation ${deepest}`);
  }
  const dead = [];
  for (const [key, rule] of seen) { await pace(); if (!acts(rule)) dead.push(key); }
  assert.deepEqual(dead, []);
  assert.ok(seen.size > 500);
});
test('a useless mix becomes the whole rule of the job parent', () => {
  for (const other of ['Sequoia', 'Rowan']) {
    let copies = 0;
    for (let seed = 0; seed < 200; seed++) {
      const { rules: [rule] } = breed(G('Birch'), G(other), makeRng(seed), CFG);
      if (rule.do[0].verb !== 'boost') continue;
      copies++;
      assert.deepEqual(rule, G('Birch').rules[0]); // itself or dead trees cannot be boosted
    }
    assert.ok(copies > 50, other);
  }
});
test('a mutation never changes the group and keeps numbers in the list', () => {
  const amounts = (name) => {
    const rng = makeRng(4), seen = new Set();
    for (let i = 0; i < 500; i++) { const m = mutate(G(name), rng, CFG); assert.deepEqual(m.tags, G(name).tags); seen.add(m.rules[0].do[0].amount); }
    return [...seen].sort((a, b) => a - b);
  };
  assert.deepEqual(amounts('Oak'), [10, 20, 30]);
  assert.deepEqual(amounts('Maple'), [20, 30]);
});

test('the chooser travels with the pick', () => {
  const fig = structuredClone(G('Strangler Fig')), oak = G('Oak');
  fig.rules[0].by = 'oldest';
  const kids = Array.from({ length: 60 }, (_, i) => breed(fig, oak, makeRng(i + 1), CFG).rules[0]);
  assert.ok(kids.some((r) => r.pick === 1) && kids.some((r) => r.pick === undefined));
  for (const r of kids) assert.equal(r.by, r.pick === 1 ? 'oldest' : undefined);
  assert.deepEqual(genomeToSentences(fig)[0].select, { pick: 1, by: 'oldest' });
  assert.ok(validateSentence(genomeToSentences(fig)[0]).ok);
});

// Owner 2026-12-25: the year a forced birth costs is paid by the two trees, not by their line.
for (const chainMode of ['waves', 'queue']) test(`a forced birth shortens both parents, their next child still gets the full life (${chainMode})`, () => {
  const s = makeState(1, { ...CFG, chainMode }), linden = placeTree(s, oldLinden(), 1, 1), oak = placeTree(s, structuredClone(G('Oak')), 2, 1);
  const rule = 0, act = () => { if (chainMode === 'waves') { s.answered = new Set(); runWaves(s, [{ tree: linden, i: rule }]); } else fire(s, linden, rule, []); };
  for (let i = 0; i < 4; i++) act();
  assert.deepEqual([lifeOf(s, linden), lifeOf(s, oak)], [8 - 4, 12 - 4]);
  assert.equal(s.born.length, 4);
  for (const { child } of s.born) assert.ok([8, 12].includes(child.lifespan), `life ${child.lifespan}`);
});

// Breeding rule 'age' (owner 2026-12-25, a switch): the older tree gives its job and its body, the younger gives when, whom and reach.
// Two trees of one group: the older one's whole rule, one number one step better.
const AGE = { ...CFG, breedRule: 'age' }, kid = (older, younger, cfg = AGE) => breed(G(older), G(younger), makeRng(1), cfg);
test('age rule, two groups: no luck, job and body from the older, the rest from the younger', () => {
  const c = kid('old Linden', 'Elder');
  assert.deepEqual(c.rules[0], { when: { on: 'remove' }, reach: { range: 1 }, do: [{ verb: 'change', op: 'create child' }] });
  assert.deepEqual([c.lifespan, c.breedAge, c.breedCooldown, c.tags], [8, 4, 3, ['flowering']]);
  assert.deepEqual(kid('Elder', 'old Linden').rules[0], { when: { every: 2 }, reach: { range: 1 }, pick: 1, do: [{ verb: 'activate' }] });
  for (const a of KINDS) for (const b of KINDS) assert.deepEqual(breed(a, b, makeRng(1), AGE), breed(a, b, makeRng(99), AGE));
});
test('age rule, two groups: a part that cannot work is still repaired', () => {
  assert.deepEqual(kid('Birch', 'Oak').rules[0].when, { always: true });
  assert.deepEqual(kid('Aspen', 'Sequoia').rules[0], G('Aspen').rules[0]); // waking only itself is useless, L15
  assert.deepEqual([kid('Linden', 'Oak').rules[0].when, kid('Oak', 'Linden').rules[0].when], [{ always: true }, { every: 2 }]); // what holds all the time stays so
});
test('age rule, one group: points first, then a shorter wait, then a longer life, then nothing', () => {
  const grown = (n, times) => { let g = G(n); for (let i = 0; i < times; i++) g = breed(g, G(n), makeRng(1), AGE); const r = g.rules[0], d = r.do.find((x) => x.verb === 'add' || x.verb === 'boost'); return [typeof d?.amount === 'object' ? d.amount.times : d?.amount, r.when.every, g.lifespan]; };
  assert.deepEqual([0, 1, 2, 3].map((i) => grown('Oak', i)), [[20, 2, 12], [30, 2, 12], [30, 1, 12], [30, 1, 12]]);
  assert.deepEqual([0, 1, 2, 3].map((i) => grown('Yew', i)), [[3, 1, 12], [5, 1, 12], [10, 1, 12], [10, 1, 12]]);
  assert.deepEqual([0, 1, 2].map((i) => grown('Birch', i)), [[0.5, undefined, 4], [1, undefined, 4], [1, undefined, 6]]);
  assert.deepEqual([0, 1, 2].map((i) => grown('old Linden', i)), [[undefined, 2, 8], [undefined, 1, 8], [undefined, 1, 10]]);
  assert.deepEqual(kid('Maple', 'Oak').rules[0], { ...G('Maple').rules[0], when: { every: 1 } }); // Maple is already at 30
});
test('age rule: on the board the older tree comes first, equal age the one planted first', () => {
  const child = (ageA, ageB) => { const s = makeState(1, AGE); placeTree(s, oldLinden(), 1, 1, { age: ageA, countdown: [9] }); placeTree(s, structuredClone(G('Elder')), 2, 1, { age: ageB, countdown: [9] }); s.answered = new Set(); runWaves(s, [{ tree: s.trees[0], i: 0 }]); return s.born[0].child.tags[0]; };
  assert.deepEqual([child(5, 2), child(2, 5), child(3, 3)], ['flowering', 'pioneer', 'flowering']); // Linden acts, its partner may be the older one
});
test('the set merges unless told otherwise', () => assert.deepEqual(breed(G('Linden'), G('Elder'), makeRng(3), { ...CFG, breedRule: undefined }), breed(G('Linden'), G('Elder'), makeRng(3), { ...CFG, breedRule: 'merge' })));

// Merged breeding, more in merge.test.js. Here because acts() plays a rule on real boards.
test('merged children: every ability changes something on a real board', async () => {
  const dead = [];
  for (const a of KINDS) for (const b of KINDS) {
    const rule = mergeTrees(a, b).rules[0];
    for (const step of abilitiesOf(rule)) { await pace(); if (!acts({ ...rule, do: [step] })) dead.push(`${a.name} x ${b.name}: ${J(step)}`); }
  }
  assert.deepEqual(dead, []);
});
