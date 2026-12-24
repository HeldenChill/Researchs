// Breeding laws of the group set: L14 the group follows the job, L15 every child can act.
import test from 'node:test';
import assert from 'node:assert/strict';
import { pace } from '../paced.mjs';
import { breed, mutate } from '../src/breed.js';
import { groupOf, canAct } from '../src/groups.js';
import { GROUP_PRESETS as KINDS } from '../src/presets.js';
import { genomeToSentences, validateSentence } from '../src/vocab.js';
import { makeState, placeTree } from '../src/board.js';
import { multiplier, effectiveN, fire } from '../src/rules.js';
import { lifeOf } from '../src/season.js';
import { runWaves, emit } from '../src/waves.js';
import { makeRng } from '../src/rng.js';
import { CONFIG } from '../src/config.js';

const J = JSON.stringify;
const CFG = { ...CONFIG, boardSize: 5, chainMode: 'waves', scoring: 'd', presetSet: 'groups', mutationChance: 0 };
const G = (n) => KINDS.find((p) => p.name === n);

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
  const numbers = () => J(others.map((t) => [multiplier(s, t), t.genome.rules[0].when.every ? effectiveN(s, t, 0) : 0]));
  const before = numbers();
  s.trees = others;
  return numbers() !== before;
}
function fireActs(rule, turn, at) {
  const { s, me } = fullBoard(rule, turn);
  for (const t of s.trees) t.asleep = t !== me; // only this tree may act
  const things = () => J([[...s.cells.values()].map((c) => [c.soil, !!c.tree, !!c.snag]), s.born.length, s.vitality]);
  const before = things();
  if (rule.when.every) runWaves(s, [{ tree: me, i: 0 }]);
  else if (rule.when.on === 'activate') { emit(s, 'activate', s.trees[1], me, me); runWaves(s, []); }
  else {
    const src = s.cells.get(at).tree;
    if (!src || (src === me && rule.when.on !== 'birth')) return false; // its own planting is not heard, a dead tree hears nothing
    emit(s, rule.when.on, src, null, src); runWaves(s, []);
  }
  const mine = s.chainLog.find((e) => e.name === 'me');
  if (!mine || (rule.do[0].verb === 'change' && J(mine.targets) === '["2,2"]')) return false; // breeding with or killing itself does not count
  return things() !== before || (rule.do[0].verb === 'activate' && mine.targets.some((p) => { const t = s.cells.get(p).tree; return t && t !== me && wakeable(t); }));
}
function acts(rule) {
  const places = rule.when.every || rule.when.on === 'activate' ? [null] : ['1,1', '3,2', '2,2'];
  for (let turn = 0; turn < KINDS.length; turn++)
    if (rule.when.always ? auraActs(rule, turn) : places.some((at) => fireActs(rule, turn, at))) return true;
  return false;
}

// Every way to mix does, when, reach and whom of the 14 rules, with the aura repair of breed.
const isAura = (r) => ['boost', 'modify'].includes(r.do[0].verb);
const mixes = (() => {
  const rules = KINDS.map((p) => p.rules[0]), out = new Map();
  for (const d of rules) for (const w of rules) for (const r of rules) for (const s of rules) {
    const rule = { when: isAura(d) === !!w.when.always ? w.when : d.when, reach: r.reach, ...(s.filter && { filter: s.filter }), ...(s.pick !== undefined && { pick: s.pick }), do: d.do };
    out.set(J(rule), rule);
  }
  return [...out.values()];
})();

test('canAct agrees with the board on every mix', async () => {
  assert.equal(mixes.length, 1820); // 9 jobs x 7 whens x 4 reaches x 7 whoms, and 2 always-on jobs x 28
  assert.equal(mixes.filter((r) => !canAct(r)).length, 472);
  const wrong = [];
  for (const r of mixes) { await pace(); if (canAct(r) !== acts(r)) wrong.push(J(r)); }
  assert.deepEqual(wrong, []);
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
  const s = makeState(1, { ...CFG, chainMode }), linden = placeTree(s, structuredClone(G('Linden')), 1, 1), oak = placeTree(s, structuredClone(G('Oak')), 2, 1);
  const rule = 0, act = () => { if (chainMode === 'waves') { s.answered = new Set(); runWaves(s, [{ tree: linden, i: rule }]); } else fire(s, linden, rule, []); };
  for (let i = 0; i < 4; i++) act();
  assert.deepEqual([lifeOf(s, linden), lifeOf(s, oak)], [8 - 4, 12 - 4]);
  assert.equal(s.born.length, 4);
  for (const { child } of s.born) assert.ok([8, 12].includes(child.lifespan), `life ${child.lifespan}`);
});
