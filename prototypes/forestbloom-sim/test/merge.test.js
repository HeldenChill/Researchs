// Merged breeding, breedRule 'merge', in the group set (design 2026-12-25-forest-bloom-merging-abilities, owner approved):
// one coin picks the body, another ability joins at starting size, two at most. Then every number rolls: rarely up, rarely down (owner, 2026-12-25).
import test from 'node:test';
import assert from 'node:assert/strict';
import { abilityOf, abilitiesOf, clearsAndBears, clearsAndWakes, driftStats, everyAbilityActs, isHub, mergeTrees, strength } from '../src/merge.js';
import { oldestSeeds, seedsToPlant } from '../src/bots.js';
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
  ['Sequoia', 'Alder', [age(10), soil(1)], { range: 0 }, 12],
  // birth and boost hold all the time, since 2026-12-26 they join each other and nothing else
  ['Birch', 'Linden', [{ verb: 'boost', amount: 0.5 }, BIRTH], { range: 1 }, 4],
  ['Linden', 'Birch', [BIRTH, { verb: 'boost', amount: 0.5 }], { range: 1 }, 8],
  ['Elder', 'Linden', [WAKE], { range: 1 }, 10],
  ['Yew', 'Linden', [age(3)], { range: 2, shape: 'cross' }, 12],
  ['Linden', 'Oak', [BIRTH], { range: 1 }, 8],
  // a shared ability stays as it is, and a free slot is filled
  ['Oak', 'Hawthorn', [pts(20)], { range: 1 }, 12],
  ['Sequoia', 'Oak', [age(10)], { range: 0 }, 12],
  ['Strangler Fig', 'Oak', [years(2), age(10)], { range: 1 }, 10],
  ['Oak', 'Strangler Fig', [pts(20), years(1)], { range: 1 }, 12],
  ['Walnut', 'Aspen', [WAKE, years(1)], { range: 1 }, 8],
  ['Aspen', 'Elder', [WAKE], { roots: true }, 8],
  // both slots full, nothing shared: the new one takes the second slot
  ['Rowan', 'Alder', [CLEAR, soil(1)], { range: 1 }, 10],
  ['Strangler Fig', 'Aspen', [years(2), WAKE], { range: 1 }, 10],
  // the first ability does not fit, the second does
  ['Alder', 'Rowan', [soil(1), pts(10)], { range: 1 }, 8],
  ['Walnut', 'Strangler Fig', [WAKE, age(3), years(1)], { range: 1 }, 8],
  // nothing fits: the body as it is
  ['Oak', 'Birch', [pts(20)], { range: 1 }, 12],
  ['Birch', 'Oak', [{ verb: 'boost', amount: 0.5 }], { range: 1 }, 4],
  ['Rowan', 'Aspen', [CLEAR, pts(20)], { range: 1 }, 10],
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
test('every pair: two abilities at most, each can act, half of the pairs give the body unless a number rolls', () => {
  const flat = ({ when, reach, filter, pick, by, do: d }) => J([when, reach, filter, pick, by, d]), rules = new Set(); let same = 0;
  for (const [a, b] of pairs.filter(([x, y]) => x !== y)) {
    const c = mergeTrees(a, b), r = c.rules[0], name = `${a.name} with ${b.name}`;
    assert.ok(abilitiesOf(r).length <= 2, name);
    assert.ok(everyAbilityActs(r), name);
    assert.deepEqual(validateSentence(genomeToSentences(c)[0]).errors, [], name);
    if ([a, b].some((p) => flat(p.rules[0]) === flat(r))) same++;
    rules.add(flat(r));
  }
  // 91 until 2026-12-26 (design, section 4). Linden as a hub: 10 bodies no longer take its birth, its own body no longer takes 12 abilities, and Birch and Linden now take from each other: 91 + 10 + 12 - 2.
  assert.equal(same, 111);
});
// Recipe 1, cfg.recipes ['wake'] (design 2026-12-25-forest-bloom-recipe-clear-and-wake): in a body that clears the dead, waking may join.
const WAKERS = ['Aspen', 'Elder', 'Walnut'], RAISE = ['wake'];
test("recipe: Rowan's body with a waking parent clears and wakes", () => {
  for (const other of WAKERS) {
    const c = mergeTrees(G('Rowan'), G(other), RAISE), r = c.rules[0];
    assert.deepEqual([r.do, r.reach, r.filter, r.when, c.tags, c.lifespan], [[CLEAR, WAKE], { range: 1 }, { tags: ['deadwood'] }, { on: 'death' }, ['flowering'], 10], other);
    assert.ok(everyAbilityActs(r), other);
    assert.deepEqual(validateSentence(genomeToSentences(c)[0]).errors, [], other);
  }
});
test('recipe: only there', () => {
  const changed = pairs.filter(([a, b]) => J(mergeTrees(a, b, RAISE)) !== J(mergeTrees(a, b))).map(([a, b]) => `${a.name} with ${b.name}`);
  assert.deepEqual(changed.sort(), WAKERS.map((n) => `Rowan with ${n}`).sort());
});
test('recipe: a later parent takes the second slot again', () => {
  const raiser = mergeTrees(G('Rowan'), G('Aspen'), RAISE), next = (n) => mergeTrees(raiser, G(n), RAISE).rules[0].do;
  assert.deepEqual([next('Oak'), next('Aspen'), next('Alder')], [[CLEAR, pts(10)], [CLEAR, WAKE], [CLEAR, soil(1)]]);
});
test('recipe: breeding uses it only when the switch says so', () => {
  const raisers = (cfg) => Array.from({ length: 40 }, (_, i) => breed(G('Rowan'), G('Aspen'), makeRng(i), cfg)).filter((c) => J(c.rules[0].do) === J([CLEAR, WAKE])).length;
  assert.equal(raisers(CFG), 0);
  assert.ok(raisers({ ...CFG, recipes: RAISE }) >= 10);
});
// Recipe 2, cfg.recipes ['birth'] (design 2026-12-25-forest-bloom-recipe-clear-and-birth): the dead tree's own seed.
const BEAR = ['birth'], sentence = (g) => genomeToSentences(g)[0];
test("recipe 2: Rowan's body with Linden clears and bears", () => {
  const c = mergeTrees(G('Rowan'), G('Linden'), BEAR), r = c.rules[0], s = sentence(c);
  assert.deepEqual([r.do, r.reach, r.filter, r.when, c.tags, c.lifespan], [[CLEAR, BIRTH], { range: 1 }, { tags: ['deadwood'] }, { on: 'death' }, ['flowering'], 10]);
  assert.ok(everyAbilityActs(r) && clearsAndBears(r) && !clearsAndWakes(r));
  assert.deepEqual([validateSentence(s).errors, s.kind, s.do], [[], 'snags', [CLEAR, { verb: 'change', op: 'create copy', to: 'store' }]]);
});
test('recipe 2: only there', () => {
  const changed = (recipes) => pairs.filter(([a, b]) => J(mergeTrees(a, b, recipes)) !== J(mergeTrees(a, b))).map(([a, b]) => `${a.name} with ${b.name}`).sort();
  assert.deepEqual(changed(BEAR), ['Rowan with Linden']);
  assert.deepEqual(changed(['wake', 'birth']), [...WAKERS, 'Linden'].map((n) => `Rowan with ${n}`).sort());
});
test("recipe 2: passed on, it is Linden's hub again, only in a tree that works all the time", () => {
  const bearer = mergeTrees(G('Rowan'), G('Linden'), BEAR), [oak, birch] = ['Oak', 'Birch'].map((n) => mergeTrees(G(n), bearer, BEAR));
  assert.deepEqual(oak.rules[0].do, [pts(20)]);
  assert.deepEqual([sentence(birch).do[1], sentence(birch).kind], [BIRTH, 'trees']);
  assert.ok(isHub(birch.rules[0]) && !clearsAndBears(birch.rules[0]));
  assert.deepEqual(mergeTrees(bearer, G('Oak'), BEAR).rules[0].do, [CLEAR, pts(10)]);
});
test('recipe 2 is in the set (owner, 2026-12-25), recipe 1 is not, and an empty list plays the set before', () => {
  const made = (other, does, cfg) => Array.from({ length: 40 }, (_, i) => breed(G('Rowan'), G(other), makeRng(i), cfg)).filter((c) => does(c.rules[0])).length, bears = (cfg) => made('Linden', clearsAndBears, cfg);
  assert.ok(bears(CFG) >= 10, `${bears(CFG)}`);
  assert.deepEqual([bears({ ...CFG, recipes: BEAR }), bears({ ...CFG, recipes: [] }), made('Aspen', clearsAndWakes, CFG)], [bears(CFG), 0, 0]);
});
// Every number rolls once, in this order: life, reach, then the abilities. 0 falls, 0.5 stays, 0.99 rises.
const rolls = (...list) => ({ next: () => { if (!list.length) throw new Error('one roll too many'); return list.shift(); }, left: () => list.length });
const drift = (body, other, list, limits) => {
  const rng = rolls(...list), { rules: [r], lifespan } = driftStats(mergeTrees(body, other), body, other, rng, limits);
  assert.equal(rng.left(), 0);
  return [r.do, r.reach, lifespan];
};
const OAKSPEN = M('Oak', 'Aspen'), LOW = 0, STAY = 0.5, HIGH = 0.99;
test('roll: each number moves alone, up, down or not at all', () => {
  assert.deepEqual(drift(G('Elder'), G('Oak'), [STAY, STAY, STAY]), [[WAKE, pts(10)], { range: 1 }, 10]);
  assert.deepEqual(drift(G('Elder'), G('Oak'), [HIGH, STAY, STAY]), [[WAKE, pts(10)], { range: 1 }, 12]);
  assert.deepEqual(drift(G('Elder'), G('Oak'), [LOW, STAY, HIGH]), [[WAKE, pts(20)], { range: 1 }, 8]);
  assert.deepEqual(drift(G('Elder'), G('Oak'), [STAY, HIGH, STAY]), [[WAKE, pts(10)], { range: 2 }, 10]);
  assert.deepEqual(drift(G('Yew'), G('Alder'), [LOW, LOW, HIGH, HIGH]), [[age(5), soil(2)], { range: 1, shape: 'cross' }, 10]);
  assert.deepEqual(drift(G('Strangler Fig'), G('Oak'), [STAY, STAY, LOW, LOW]), [[years(1), age(8)], { range: 1 }, 10]);
  assert.deepEqual(drift(G('Birch'), G('Oak'), [HIGH, STAY, HIGH]), [[{ verb: 'boost', amount: 1 }], { range: 1 }, 6]);
});
test('roll: the price of a timed wake, roots and "only itself" do not roll', () => {
  assert.deepEqual(drift(G('Walnut'), G('Elder'), [HIGH, HIGH]), [[WAKE, years(1)], { range: 2 }, 10]);
  assert.deepEqual(drift(G('Aspen'), G('Elder'), [LOW]), [[WAKE], { roots: true }, 6]);
  assert.deepEqual(drift(G('Sequoia'), G('Oak'), [LOW, HIGH]), [[age(12)], { range: 0 }, 10]);
});
const line = (g, roll, limits) => { for (let i = 0; i < 12; i++) g = driftStats(mergeTrees(g, g), g, g, { next: () => roll }, limits); return [g.rules[0].do, g.rules[0].reach, g.lifespan]; };
test('roll: the ceiling, even when every roll goes up', () => {
  assert.deepEqual(line(OAKSPEN, HIGH), [[pts(50), WAKE, years(1)], { range: 2 }, 12]);
  assert.deepEqual(line(G('Sequoia'), HIGH), [[age(14)], { range: 0 }, 12]);
  assert.deepEqual(line(G('Alder'), HIGH)[0], [soil(3)]);
  assert.deepEqual(line(G('Birch'), HIGH), [[{ verb: 'boost', amount: 1.5 }], { range: 2 }, 12]);
  assert.deepEqual(line(G('Strangler Fig'), HIGH)[0], [years(4), age(14)]);
  assert.deepEqual(line(OAKSPEN, HIGH, { range: 3, points: Infinity }), [[pts(140), WAKE, years(1)], { range: 3 }, 12]); // cfg.mergeMax
});
test('roll: the floor, even when every roll goes down', () => {
  assert.deepEqual(line(OAKSPEN, LOW), [[pts(10), WAKE, years(1)], { range: 1 }, 4]);
  assert.deepEqual(line(G('Sequoia'), LOW), [[age(3)], { range: 0 }, 4]);
  assert.deepEqual(line(G('Alder'), LOW)[0], [soil(1)]);
  assert.deepEqual(line(G('Birch'), LOW), [[{ verb: 'boost', amount: 0.5 }], { range: 1 }, 4]);
  assert.deepEqual(line(G('Strangler Fig'), LOW)[0], [years(1), age(3)]);
});
test('roll: 1 in 10 down, 1 in 10 up, 2 in 10 up when both parents have the ability', async () => {
  const rng = makeRng(5), n = 4000, share = async (body, other, read, start) => {
    const seen = [];
    for (let i = 0; i < n; i++) { seen.push(read(driftStats(mergeTrees(body, other), body, other, rng))); await pace(); }
    return [seen.filter((x) => x < start).length / n, seen.filter((x) => x > start).length / n];
  };
  const near = (got, want) => got.forEach((x, i) => assert.ok(Math.abs(x - want[i]) < 0.025, `${got} against ${want}`));
  const points = (t) => t.rules[0].do.find((d) => abilityOf(d) === 'points').amount, reach = (t) => t.rules[0].reach.range;
  near(await share(G('Oak'), G('Aspen'), points, 20), [0.1, 0.1]);
  near(await share(G('Oak'), G('Hawthorn'), points, 20), [0.1, 0.2]);
  near(await share(G('Elder'), G('Oak'), (t) => t.lifespan, 10), [0.1, 0.1]);
  near(await share(G('Elder'), G('Oak'), reach, 1), [0, 0.1]);
  near(await share(G('Elder'), G('Aspen'), reach, 1), [0, 0.2]); // waking has no number, its reach is its size
});
test('the price is not an ability', () => {
  const names = (g) => abilitiesOf(g.rules[0]).map(abilityOf);
  assert.deepEqual([G('Walnut'), G('Strangler Fig'), M('Strangler Fig', 'Aspen'), M('Aspen', 'Strangler Fig')].map(names),
    [['wake'], ['life', 'points'], ['life', 'wake'], ['wake', 'life']]);
});
test('parents are not changed', () => {
  const before = J(KINDS);
  for (const [a, b] of pairs) { const c = mergeTrees(a, b), text = J(c); driftStats(c, a, b, makeRng(1)); mergeTrees(c, c); assert.equal(J(c), text); }
  assert.equal(J(KINDS), before);
});

// In breed.js: one coin for the body, the rolls, then the mutation as before.
const CFG = { ...CONFIG, presetSet: 'groups', chainMode: 'waves', scoring: 'd', breedRule: 'merge', mutationChance: 0 };
test('one coin: each parent is the body about half the time', () => {
  const gene = ({ tags }) => tags[0], count = {};
  for (let seed = 0; seed < 200; seed++) { const k = gene(breed(G('Oak'), G('Aspen'), makeRng(seed), CFG)); count[k] = (count[k] ?? 0) + 1; }
  assert.deepEqual(Object.keys(count).sort(), [gene(M('Oak', 'Aspen')), gene(M('Aspen', 'Oak'))].sort());
  for (const n of Object.values(count)) assert.ok(n >= 70 && n <= 130, `${n} of 200`);
});
test('breeding age follows life', () => {
  for (let i = 0; i < 40; i++) {
    const c = breed(G('Aspen'), G('Elder'), makeRng(i), CFG);
    assert.deepEqual([c.breedAge, c.breedCooldown], [c.lifespan / 2, 2]);
  }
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
for (const [recipes, made] of [[[], (r) => clearsAndWakes(r) || clearsAndBears(r)], [RAISE, clearsAndWakes], [undefined, clearsAndBears]]) test(`deep lines stay sound, recipes: ${recipes?.join() ?? 'the set'}`, async () => {
  const rng = makeRng(7), pool = [...KINDS], cfg = { ...CFG, mutationChance: 1, recipes };
  let deepest = 0, found = 0;
  const inside = (d) => d.verb !== 'add' || d.to || (d.amount.times ? d.amount.times >= 3 && d.amount.times <= 14 : d.amount >= 10 && d.amount <= 50);
  for (let i = 0; i < 4000; i++) {
    const c = breed(pool[rng.int(pool.length)], pool[rng.int(pool.length)], rng, cfg), r = c.rules[0], text = J(c);
    assert.ok(abilitiesOf(r).length <= 2 && r.do.length <= 3, text);
    assert.ok(everyAbilityActs(r), text);
    assert.deepEqual(validateSentence(genomeToSentences(c)[0]).errors, [], text);
    assert.equal(c.breedAge * 2, c.lifespan, text);
    assert.ok(c.lifespan >= 4 && c.lifespan <= 12 && !((r.reach.parts?.[0] ?? r.reach).range > 2) && r.do.every(inside), text); // a mutation keeps the limits too
    if (made(r)) { found++; assert.ok(!r.reach.roots && r.when.on, text); }
    pool[KINDS.length + (i % 400)] = c;
    deepest = Math.max(deepest, c.lineage.gen);
    await pace();
  }
  assert.ok(deepest > 10, `generation ${deepest}`);
  assert.ok(recipes?.length === 0 ? found === 0 : found > 10, `${found}`); // enough to say something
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
// A birth inside a chain: no tree of the set does this since 2026-12-26, the engine still can.
const bears = (n) => { const g = structuredClone(G(n)); g.rules[0].do.push(BIRTH); return g; };
test('a birth takes one partner, the oldest', () => {
  const list = [[bears('Yew'), 2, 2, 4], [G('Oak'), 3, 2, 5], [G('Maple'), 1, 2, 7]], coins = { ...CFG, breedRule: 'coins' };
  assert.deepEqual(partners(timer(board(list))), ['Maple']);
  assert.deepEqual(partners(timer(board(list, coins))).sort(), ['Maple', 'Oak']);
});
test('a birth, equal age: the one planted first', () => {
  assert.deepEqual(partners(timer(board([[bears('Yew'), 2, 2, 4], [G('Oak'), 3, 2, 5], [G('Maple'), 1, 2, 5]]))), ['Oak']);
});
test('a birth limits only the birth: points still count every tree', () => {
  const s = timer(board([[bears('Yew'), 2, 2, 4], [G('Oak'), 3, 2, 5], [G('Maple'), 1, 2, 7]]));
  assert.equal(s.chainLog[0].base, (5 + 7) * 3);
});
test('one planting beside a network: one birth', () => {
  const s = planting(board([[bears('Aspen'), 1, 1, 4], [G('Oak'), 2, 1, 5], [G('Maple'), 3, 1, 7], [G('Yew'), 4, 1, 6], [G('Birch'), 1, 2, 0]]), '1,2');
  assert.deepEqual(partners(s), ['Maple']);
});
test('waking on a timer costs a year, waking after an event is free', () => {
  const paid = timer(board([[M('Oak', 'Aspen'), 2, 2, 4], [G('Alder'), 3, 2, 3]]));
  assert.deepEqual([paid.chainLog.map((e) => e.name), paid.trees[1].worn], [['merged', 'Alder'], 1]);
  const free = planting(board([[M('Aspen', 'Oak'), 2, 2, 4], [G('Alder'), 3, 2, 3], [G('Birch'), 1, 2, 0]]), '1,2');
  assert.deepEqual([free.chainLog.map((e) => e.name), free.trees[1].worn], [['merged', 'Alder'], undefined]);
});

// Bots plant the oldest seed. cfg.bestSeeds (a switch for tests) plays like a person who keeps the best: plants the strongest, pays with the weakest.
test('strength: every step above the lowest number counts one, every ability one', () => {
  assert.deepEqual([G('Oak'), G('Birch'), G('Aspen'), M('Oak', 'Aspen'), M('Birch', 'Linden')].map(strength), [6, 1, 3, 7, 2]);
});
test('bestSeeds: the strongest is planted, the weakest pay', () => {
  const store = [G('Birch'), M('Oak', 'Aspen'), G('Aspen')].map((genome, id) => ({ id, genome, bornSeason: 0 }));
  const s = (bestSeeds) => ({ season: 1, store, cfg: { bestSeeds } });
  assert.deepEqual([seedsToPlant(s(true)).map((x) => x.id), oldestSeeds(s(true), 2, 1)], [[1, 2, 0], [0, 2]]);
  assert.deepEqual([seedsToPlant(s()).map((x) => x.id), oldestSeeds(s(), 2, 1)], [[0, 1, 2], [0, 2]]);
  assert.deepEqual([oldestSeeds(s(true), 1), oldestSeeds(s(), 1)], [[0], [0]]);
  store.reverse().forEach((x, i) => { x.id = i; }); // now Aspen, Oak x Aspen, Birch
  assert.deepEqual([oldestSeeds(s(true), 1), oldestSeeds(s(), 1)], [[2], [0]]);
});
