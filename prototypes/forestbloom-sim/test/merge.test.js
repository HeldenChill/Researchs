// Merged breeding, switch breedRule 'merge' (design 2026-12-25-forest-bloom-merging-abilities, owner approved):
// one coin picks the body, a shared ability grows, another one joins at starting size, two at most.
import test from 'node:test';
import assert from 'node:assert/strict';
import { abilityOf, abilitiesOf, everyAbilityActs, mergeTrees } from '../src/merge.js';
import { GROUP_PRESETS as KINDS } from '../src/presets.js';
import { genomeToSentences, validateSentence } from '../src/vocab.js';
import { breed } from '../src/breed.js';
import { makeRng } from '../src/rng.js';
import { CONFIG } from '../src/config.js';
import { makeState, placeTree } from '../src/board.js';
import { runWaves, emit } from '../src/waves.js';
import { pace } from '../paced.mjs';

const J = JSON.stringify;
const G = (n) => KINDS.find((p) => p.name === n), M = (a, b) => mergeTrees(G(a), G(b));
const pts = (amount) => ({ verb: 'add', amount }), age = (times) => pts({ read: 'target age', times });
const years = (n) => ({ verb: 'add', amount: -n, to: 'lifespan' }), soil = (n) => ({ verb: 'add', amount: n, to: 'soil' });
const WAKE = { verb: 'activate' }, BIRTH = { verb: 'change', op: 'create child' }, CLEAR = { verb: 'change', op: 'remove' };
const pairs = KINDS.flatMap((a) => KINDS.map((b) => [a, b]));

// body, other, does, where, life
const CASES = [
  // a new ability joins at starting size
  ['Oak', 'Aspen', [pts(20), WAKE, years(1)], { range: 1 }, 12],
  ['Aspen', 'Oak', [WAKE, pts(10)], { roots: true }, 8],
  ['Aspen', 'Strangler Fig', [WAKE, years(1)], { roots: true }, 8],
  ['Elder', 'Linden', [WAKE, BIRTH], { range: 1 }, 10],
  ['Yew', 'Linden', [age(3), BIRTH], { range: 2, shape: 'cross' }, 12],
  ['Sequoia', 'Alder', [age(10), soil(1)], { range: 0 }, 12],
  // a shared ability grows, and a free slot is filled too
  ['Oak', 'Hawthorn', [pts(30)], { range: 1 }, 12],
  ['Sequoia', 'Oak', [age(12)], { range: 0 }, 12],
  ['Strangler Fig', 'Oak', [years(2), age(12)], { range: 1 }, 10],
  ['Oak', 'Strangler Fig', [pts(30), years(1)], { range: 1 }, 12],
  ['Walnut', 'Aspen', [WAKE, years(1)], { range: 2 }, 8],
  ['Aspen', 'Elder', [WAKE], { roots: true }, 10],
  // both slots full, nothing shared: the new one takes the second slot
  ['Rowan', 'Alder', [CLEAR, soil(1)], { range: 1 }, 10],
  ['Strangler Fig', 'Aspen', [years(2), WAKE], { range: 1 }, 10],
  // the first ability does not fit, the second does
  ['Alder', 'Rowan', [soil(1), pts(10)], { range: 1 }, 8],
  ['Walnut', 'Strangler Fig', [WAKE, age(3), years(1)], { range: 1 }, 8],
  // nothing fits: the main ability grows
  ['Oak', 'Birch', [pts(30)], { range: 1 }, 12],
  ['Birch', 'Oak', [{ verb: 'boost', amount: 1 }], { range: 1 }, 4],
  ['Rowan', 'Aspen', [CLEAR, pts(20)], { range: 2 }, 10],
];
test('each case: does, where, life', () => {
  for (const [body, other, does, where, life] of CASES) {
    const { rules: [r], lifespan } = M(body, other);
    assert.deepEqual([r.do, r.reach, lifespan], [does, where, life], `${body} with ${other}`);
  }
});
test('the rest of the rule comes from the body', () => {
  for (const [a, b] of pairs) {
    const c = mergeTrees(a, b), rest = ({ when, filter, pick, by }) => ({ when, filter, pick, by });
    assert.deepEqual([rest(c.rules[0]), c.tags], [rest(a.rules[0]), a.tags], `${a.name} with ${b.name}`);
  }
});
test('every pair: no copy, two abilities at most, each can act', () => {
  const flat = ({ when, reach, filter, pick, by, do: d }) => J([when, reach, filter, pick, by, d]), rules = new Set(), same = [];
  for (const [a, b] of pairs.filter(([x, y]) => x !== y)) {
    const c = mergeTrees(a, b), r = c.rules[0], name = `${a.name} with ${b.name}`;
    assert.ok(abilitiesOf(r).length <= 2, name);
    assert.ok(everyAbilityActs(r), name);
    assert.deepEqual(validateSentence(genomeToSentences(c)[0]).errors, [], name);
    if ([a, b].some((p) => flat(p.rules[0]) === flat(r))) same.push([name, c.lifespan]);
    rules.add(flat(r));
  }
  assert.deepEqual(same, [['Aspen with Birch', 10], ['Aspen with Walnut', 10], ['Aspen with Elder', 10]]); // the same rule, a longer life
  assert.equal(rules.size, 65);
});
test('two generations: both shared abilities grow', () => {
  const { rules: [r], lifespan } = mergeTrees(M('Oak', 'Aspen'), M('Aspen', 'Oak'));
  assert.deepEqual([r.do, r.reach, lifespan], [[pts(30), WAKE, years(1)], { range: 2 }, 12]);
});
test('life grows to 12, the longest life of a drawn tree, and stops', () => {
  const line = (g, n) => Array.from({ length: n }, () => { g = mergeTrees(g, g); return g.lifespan; });
  assert.deepEqual(line(G('Aspen'), 4), [10, 12, 12, 12]); // by roots, so only life can grow
  assert.deepEqual(line(M('Oak', 'Aspen'), 4), [12, 12, 12, 12]); // reach 2, reach 3, then nothing
});
test('a full life does not stop the other ability', () => {
  let g = M('Oak', 'Aspen');
  for (let i = 0; i < 4; i++) g = mergeTrees(g, g);
  assert.deepEqual([g.rules[0].do, g.rules[0].reach], [[pts(60), WAKE, years(1)], { range: 3 }]);
});
test('the price is not an ability', () => {
  const names = (g) => abilitiesOf(g.rules[0]).map(abilityOf);
  assert.deepEqual([G('Walnut'), G('Strangler Fig'), M('Strangler Fig', 'Aspen'), M('Aspen', 'Strangler Fig')].map(names),
    [['wake'], ['life', 'points'], ['life', 'wake'], ['wake', 'life']]);
});
test('parents are not changed', () => {
  const before = J(KINDS);
  for (const [a, b] of pairs) { const c = mergeTrees(a, b); mergeTrees(c, c); }
  assert.equal(J(KINDS), before);
});

// The switch in breed.js: one coin for the body, then the mutation as before.
const CFG = { ...CONFIG, presetSet: 'groups', chainMode: 'waves', scoring: 'd', breedRule: 'merge', mutationChance: 0 };
test('one coin: each parent is the body about half the time', () => {
  const gene = ({ rules, tags, lifespan }) => J([rules, tags, lifespan]), count = {};
  for (let seed = 0; seed < 200; seed++) { const k = gene(breed(G('Oak'), G('Aspen'), makeRng(seed), CFG)); count[k] = (count[k] ?? 0) + 1; }
  assert.deepEqual(Object.keys(count).sort(), [gene(M('Oak', 'Aspen')), gene(M('Aspen', 'Oak'))].sort());
  for (const n of Object.values(count)) assert.ok(n >= 70 && n <= 130, `${n} of 200`);
});
test('breeding age follows life', () => {
  const child = Array.from({ length: 20 }, (_, i) => breed(G('Aspen'), G('Elder'), makeRng(i), CFG)).find((c) => c.rules[0].reach.roots);
  assert.deepEqual([child.lifespan, child.breedAge, child.breedCooldown], [10, 5, 3]);
});
test('names stay short', () => {
  let c = G('Oak');
  for (let gen = 1; gen <= 12; gen++) {
    const parents = [c.name, 'Strangler Fig'];
    c = breed(c, G('Strangler Fig'), makeRng(gen), CFG);
    assert.match(c.name, /^[A-Z][A-Za-z ]* x [A-Z][A-Za-z ]* g\d+$/);
    assert.ok(c.name.length <= 40, c.name);
    assert.ok(c.name.endsWith(` g${gen}`), c.name);
    assert.deepEqual(c.lineage, { parents, gen });
  }
});
test('deep lines stay sound', async () => {
  const rng = makeRng(7), pool = [...KINDS], cfg = { ...CFG, mutationChance: 1 };
  let deepest = 0;
  for (let i = 0; i < 4000; i++) {
    const c = breed(pool[rng.int(pool.length)], pool[rng.int(pool.length)], rng, cfg), r = c.rules[0], text = J(c);
    assert.ok(abilitiesOf(r).length <= 2 && r.do.length <= 3, text);
    assert.ok(everyAbilityActs(r), text);
    assert.deepEqual(validateSentence(genomeToSentences(c)[0]).errors, [], text);
    assert.equal(c.breedAge * 2, c.lifespan, text);
    assert.ok(c.lifespan <= 12, text);
    pool[KINDS.length + (i % 400)] = c;
    deepest = Math.max(deepest, c.lineage.gen);
    await pace();
  }
  assert.ok(deepest > 10, `generation ${deepest}`);
});
test('only for the group set', () => {
  assert.throws(() => breed(G('Oak'), G('Aspen'), makeRng(1), { ...CFG, presetSet: 'classic' }), /breedRule/);
});

// On the board. First tree: the merged one. List entry: genome, x, y, age.
const board = (list, cfg = CFG) => {
  const s = makeState(1, { ...cfg, boardSize: 6 });
  for (const [g, x, y, a = 0] of list) placeTree(s, { name: 'merged', breedAge: 6, breedCooldown: 3, ...structuredClone(g) }, x, y, { age: a, countdown: [9] });
  s.answered = new Set();
  return s;
};
const timer = (s) => { runWaves(s, [{ tree: s.trees[0], i: 0 }]); return s; };
const planting = (s, at) => { const t = s.trees.find((x) => `${x.x},${x.y}` === at); emit(s, 'neighbor planted', t, null, t); runWaves(s, []); return s; };
const partners = (s) => s.born.map((b) => b.partner.genome.name);
test('a birth takes one partner, the oldest', () => {
  const list = [[M('Yew', 'Linden'), 2, 2, 4], [G('Oak'), 3, 2, 5], [G('Maple'), 1, 2, 7]], coins = { ...CFG, breedRule: undefined };
  assert.deepEqual(partners(timer(board(list))), ['Maple']);
  assert.deepEqual(partners(timer(board(list, coins))).sort(), ['Maple', 'Oak']);
});
test('a birth, equal age: the one planted first', () => {
  assert.deepEqual(partners(timer(board([[M('Yew', 'Linden'), 2, 2, 4], [G('Oak'), 3, 2, 5], [G('Maple'), 1, 2, 5]]))), ['Oak']);
});
test('a birth limits only the birth: points still count every tree', () => {
  const s = timer(board([[M('Yew', 'Linden'), 2, 2, 4], [G('Oak'), 3, 2, 5], [G('Maple'), 1, 2, 7]]));
  assert.equal(s.chainLog[0].base, (5 + 7) * 3);
});
test('one planting beside a network: one birth', () => {
  const s = planting(board([[M('Aspen', 'Linden'), 1, 1, 4], [G('Oak'), 2, 1, 5], [G('Maple'), 3, 1, 7], [G('Yew'), 4, 1, 6], [G('Birch'), 1, 2, 0]]), '1,2');
  assert.deepEqual(partners(s), ['Maple']);
});
test('waking on a timer costs a year, waking after an event is free', () => {
  const paid = timer(board([[M('Oak', 'Aspen'), 2, 2, 4], [G('Alder'), 3, 2, 3]]));
  assert.deepEqual([paid.chainLog.map((e) => e.name), paid.trees[1].worn], [['merged', 'Alder'], 1]);
  const free = planting(board([[M('Aspen', 'Oak'), 2, 2, 4], [G('Alder'), 3, 2, 3], [G('Birch'), 1, 2, 0]]), '1,2');
  assert.deepEqual([free.chainLog.map((e) => e.name), free.trees[1].worn], [['merged', 'Alder'], undefined]);
});
