# Forest_Bloom Word Game Phase 2 (Simulator) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task (project rule: no subagent-driven-development). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A headless Node simulator that plays the Forest_Bloom word game from the 9 paper presets and the paper operators, reproduces the 05 hand-play exactly, and reports balance numbers over many seeded runs.

**Architecture:** Plain ES modules, no dependencies. State is a plain object (cells, trees, hand, pool, Vitality); one season is a pure-ish function `runSeason(state, placement)` that mutates a state; the agent clones state to look one season ahead. The 05 hand-play is the golden test: seasons 1 to 3 must give Vitality 240, 480, 700.

**Tech Stack:** Node 24, `node --test`, `node:assert/strict`. No npm packages.

**Spec:** `.cursor/plans/design/2026-12-16-forest-bloom-word-game.md` (FBG-1 to FBG-7), with the approved paper: `docs/explorations/forest-bloom-word-game/` 02 (words, schema), 03 (presets), 04 (operators), 05 (hand-play), 06 (expansion 1, FBG-12).

## Global Constraints

- Folder: `prototypes/forestbloom-sim/`. `package.json`: `{"name":"forestbloom-sim","private":true,"type":"module","scripts":{"test":"node --test"}}`. Gitignore `out/`.
- Copy only `prototypes/combolands-sim/src/rng.js` (mulberry32, `makeRng(seed)` with `next, int, pick, shuffle, state, clone`). Copy nothing else from combolands-sim.
- Words allowed in presets: exactly FBW-1 to FBW-17. Verbs exactly `add`, `boost`, `change`, `activate`, `modify`.
- Start values (all in one exported object `CONFIG` in `src/config.js`, so the sweep can vary them): `fireCap: 2`, `seedlingCap: 1`, `keepPicks: 1`, `mutationChance: 0.1`, `handSize: 3`, `boardSize: 10`, `seasonsPerYear: 4`, `years: 4`, `targets: [400, 1000, 2000, 3500]`, `soilBonus: 0.25`, `oldAgeMargin: 2`.
- Never change an expected value in a test to make it pass. If the golden 05 test disagrees with the paper, stop and report which step differs.
- Do not touch `docs/` paper files 01 to 06, Forest_Bloom repo, or combolands-sim.
- Commit after each task on branch `explore/forest-bloom-word-game`. No push.

## Review Focus

1. Board full, no legal cell: the season runs with no placement, no crash. Test in Task 5.
2. A queued tree removed mid-chain (Fig kills it): it is skipped, no fire from the grave. Test in Task 3.
3. Rule selects nothing (Fig with no broadleaf, Linden with no flowering): nothing happens, no clone, no Vitality. Test in Task 2.
4. Blight spread reaches a cell that is already a snag, or an empty cell: only living trees turn. Test in Task 3.
5. Several Willows on one tree: effective N never below 1. Test in Task 2.

---

## Data shapes (all tasks use these names)

```js
// cell key: `${x},${y}`, x = column (a = 0), y = row (1 = 0)
Genome = { name, tags: string[], lifespan: number, rules: Rule[], lineage?: { parents: [string, string], gen: number } }
Rule   = { when: { every?: number, always?: true, mature?: number }, reach: { range?: number, roots?: true },
           filter?: { tags: string[] }, pick?: number | 'all', do: Step[] }
Tree   = { id: number, genome: Genome, x, y, age: number, countdown: number[], fires: number, order: number, alive: true }
Cell   = { tree: Tree | null, snag: { tags: string[], blight: boolean } | null, soil: number }
State  = { cfg, size, cells: Map<string, Cell>, trees: Tree[] /* placement order */, vitality: number, season: number,
           hand: Genome[], pool: Genome[], rng, nextId: number, nextOrder: number, born: Genome[], log: object[], stats: object }
```

### Task 0: Scaffold, rng, config, presets

**Files:**
- Create: `prototypes/forestbloom-sim/package.json`, `.gitignore`, `src/rng.js` (copy), `src/config.js`, `src/presets.js`
- Test: `test/presets.test.js`

**Produces:** `CONFIG`, `PRESETS: Genome[]`, `presetByName(name): Genome` (deep copy).

- [ ] **Step 1: Write the failing test**

```js
test('9 presets, names in paper order', () => {
  assert.deepEqual(PRESETS.map((p) => p.name),
    ['Oak', 'Birch', 'Aspen', 'Linden', 'Rowan', 'Willow', 'Strangler Fig', 'Yew', 'Alder']);
});
test('presets use only the 5 verbs and the allowed rule keys', () => {
  const verbs = new Set(['add', 'boost', 'change', 'activate', 'modify']);
  for (const p of PRESETS) for (const r of p.rules) {
    for (const k of Object.keys(r)) assert.ok(['when', 'reach', 'filter', 'pick', 'do'].includes(k), p.name + ' ' + k);
    for (const s of r.do) assert.ok(verbs.has(s.verb), p.name);
  }
});
test('presetByName returns a copy', () => {
  const a = presetByName('Oak'); a.tags.push('x');
  assert.deepEqual(presetByName('Oak').tags, ['broadleaf']);
});
```

- [ ] **Step 2:** Run `cd prototypes/forestbloom-sim && node --test`. Expected: FAIL, module not found.
- [ ] **Step 3:** `src/presets.js`: copy the `PRESETS` array verbatim from `docs/explorations/forest-bloom-word-game/03-presets.md` (9 entries). `src/config.js`: `CONFIG` with the Global Constraints values.
- [ ] **Step 4:** Run `node --test`. Expected: PASS, 3 tests.
- [ ] **Step 5:** Commit `feat(forestbloom-sim): scaffold, rng, config, 9 presets`.

### Task 1: Board, geometry, placement

**Files:**
- Create: `src/board.js`
- Test: `test/board.test.js`

**Produces:**
- `makeState(seed: number, cfg = CONFIG): State` (empty board `cfg.boardSize` square, vitality 0, season 0, pool = PRESETS copies, hand empty)
- `inRange(state, x, y, r): Cell-with-coords[]` Chebyshev distance 1..r, self excluded
- `rootsOf(state, tree): Tree[]` living trees joined by a chain of 8-neighbour touching living trees, self excluded; snags break chains
- `canPlace(state, x, y): boolean` (on board, no tree, no snag)
- `placeTree(state, genome, x, y, { age = 0, countdown } = {}): Tree` (countdown per timed rule defaults to effective N; see Task 2 `effectiveN`; `order = state.nextOrder++`)

- [ ] **Step 1: Write the failing test**

```js
test('range 1 has 8 cells in the middle, 3 in a corner', () => {
  const s = makeState(1);
  assert.equal(inRange(s, 5, 5, 1).length, 8);
  assert.equal(inRange(s, 0, 0, 1).length, 3);
});
test('roots follow touching trees and stop at a snag', () => {
  const s = makeState(1);
  const a = placeTree(s, presetByName('Aspen'), 0, 0);
  placeTree(s, presetByName('Oak'), 1, 1);
  placeTree(s, presetByName('Oak'), 2, 2);
  s.cells.get('3,3').snag = { tags: ['deadwood'], blight: false };
  placeTree(s, presetByName('Oak'), 4, 4);
  assert.equal(rootsOf(s, a).length, 2);
});
test('cannot place on a snag or a tree', () => {
  const s = makeState(1);
  placeTree(s, presetByName('Oak'), 1, 1);
  s.cells.get('2,2').snag = { tags: ['deadwood'], blight: false };
  assert.equal(canPlace(s, 1, 1), false);
  assert.equal(canPlace(s, 2, 2), false);
  assert.equal(canPlace(s, 3, 3), true);
});
```

- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement in `src/board.js`.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit `feat(forestbloom-sim): board, range, roots, placement`.

### Task 2: Rule pieces

**Files:**
- Create: `src/rules.js`
- Test: `test/rules.test.js`

**Consumes:** Task 1 functions.
**Produces:**
- `effectiveN(state, tree, ruleIndex): number`: `every` plus all `modify timer` from living `always` trees whose range holds this tree; minimum 1
- `multiplier(state, tree): number`: 1 + sum of `boost` amounts from living `always` trees whose range holds it + `cfg.soilBonus` x soil on its cell
- `selectTargets(state, tree, rule): Target[]`: reach (range r cells, or roots), then filter: a filter with `deadwood` matches snags only; any other filter, or no filter, matches living trees only (so a blight snag's leftover `broadleaf` tag never feeds Oak), then `pick` (N chosen by `state.rng.shuffle`, `'all'` or absent = all), in cell order (y then x)
- `fire(state, tree, ruleIndex, queue: Tree[]): void`: runs `do` steps in order on each target. Steps: `add` (Vitality += amount x multiplier(tree); amount `{read:'target age', times}` reads target age before removal; `to:'soil'` adds amount to the target's cell soil, not multiplied); `activate` (push each target tree that has a timed rule, `fires < cfg.fireCap`, not itself, in placement `order`, as 05 does); `change` `remove` (snag: clear cell; living tree: see Task 3 `killTree`); `change` `create child` (push `breed(...)` result to `state.born`; Task 4); `boost`/`modify` only in `always` rules (no fire effect). `tree.fires++`. Appends a log entry `{ season, tree: tree.genome.name, id, step, targets, vitality }`.

- [ ] **Step 1: Write the failing test**

```js
test('Oak next to 2 Birches and soil 0: multiplier 2', () => {
  const s = makeState(1);
  const oak = placeTree(s, presetByName('Oak'), 2, 2);
  placeTree(s, presetByName('Birch'), 1, 2); placeTree(s, presetByName('Birch'), 3, 2);
  assert.equal(multiplier(s, oak), 2);
});
test('soil 3 adds 0.75', () => {
  const s = makeState(1);
  const oak = placeTree(s, presetByName('Oak'), 2, 2);
  s.cells.get('2,2').soil = 3;
  assert.equal(multiplier(s, oak), 1.75);
});
test('two Willows never push every below 1', () => {
  const s = makeState(1);
  const oak = placeTree(s, presetByName('Oak'), 2, 2);
  placeTree(s, presetByName('Willow'), 1, 2); placeTree(s, presetByName('Willow'), 3, 2);
  assert.equal(effectiveN(s, oak, 0), 1);
});
test('Fig with no broadleaf in range does nothing', () => {
  const s = makeState(1);
  const fig = placeTree(s, presetByName('Strangler Fig'), 2, 2);
  placeTree(s, presetByName('Rowan'), 3, 2); // flowering only
  fire(s, fig, 0, []);
  assert.equal(s.vitality, 0);
  assert.ok(s.cells.get('3,2').tree);
});
test('Linden with no flowering partner makes no child', () => {
  const s = makeState(1);
  const l = placeTree(s, presetByName('Linden'), 2, 2);
  placeTree(s, presetByName('Oak'), 3, 2);
  fire(s, l, 0, []);
  assert.equal(s.born.length, 0);
});
```

Expected-value reasoning: Birch boost 0.5 each, so 1 + 0.5 + 0.5 = 2. Soil bonus 0.25 x 3 = 0.75. Oak every 2, two Willows −1 each gives 0, clamped to 1. Linden's own flowering tag does not count: it never targets itself.

- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. `create child` calls `breed` from `src/breed.js`; until Task 4 a stub `breed(a, b, rng) => ({ ...a, lineage: { parents: [a.name, b.name], gen: 1 } })` is enough.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit `feat(forestbloom-sim): targets, multiplier, timers, fire`.

### Task 3: Season, death, blight, golden hand-play

**Files:**
- Create: `src/season.js`
- Create: `test/fixtures/handplay05.js` (start board and the three placements from 05)
- Test: `test/season.test.js`

**Consumes:** Tasks 1, 2.
**Produces:**
- `killTree(state, tree, cause: 'age' | 'removed'): void`: `age`: normal snag. `removed`: old if `age >= lifespan - cfg.oldAgeMargin` gives a normal snag, else a blight snag `{ tags: ['deadwood', 'blight', ...victim tags], blight: true }`. Tree leaves `state.trees`, `alive = false`. Soil stays.
- `runSeason(state, placement: { genome, x, y } | null): { vitalityGained, placed: boolean }`, order exactly as 04 section 1: place (refused if `!canPlace`, `placed = false`); reset `fires`; tick (for each timed rule whose `mature` is met by `age`: `countdown = min(countdown, effectiveN)`, then `-1`; at 0 queue the tree and reset to effectiveN); fire queue front to back, skipping dead trees and trees at `fireCap`; age +1, deaths at lifespan (`killTree(..., 'age')`); blight spread (every living tree in range 1 of a blight snag sharing a non-deadwood, non-blight tag becomes a blight snag; computed from the board before this step, one ring per season); seedlings: keep first `seedlingCap` of `state.born` into `state.hand`, clear `born`; `season++`.

- [ ] **Step 1: Write the failing tests**

```js
test('05 hand-play: Vitality 240, 480, 700', () => {
  const s = handplayStart(); // fixture: 7 trees, ages and countdowns from 05 Start table
  runSeason(s, { genome: presetByName('Birch'), x: 3, y: 1 });   // d2
  assert.equal(s.vitality, 240);
  assert.ok(s.cells.get('1,2').snag);                              // Birch b3 is a snag
  assert.equal(s.hand.filter((g) => g.lineage).length, 1);         // 2 born, 1 kept
  assert.equal(runSeason(s, { genome: presetByName('Oak'), x: 1, y: 2 }).placed, false); // b3 snag refused
});
test('05 hand-play seasons 2 and 3 (fresh fixture, legal placements)', () => {
  const s = handplayStart();
  runSeason(s, { genome: presetByName('Birch'), x: 3, y: 1 });
  runSeason(s, { genome: presetByName('Oak'), x: 1, y: 1 });       // Oak2 at b2
  assert.equal(s.vitality, 480);
  assert.equal(s.cells.get('1,2').snag, null);                     // Rowan cleared b3
  runSeason(s, { genome: presetByName('Willow'), x: 4, y: 2 });    // Willow2 at e3
  assert.equal(s.vitality, 700);
});
test('a dead tree in the queue does not fire', () => {
  // Fig at 2,2 (countdown 1, placed first) kills young Oak at 3,2 (countdown 1, queued after Fig)
  const s = makeState(1);
  placeTree(s, presetByName('Strangler Fig'), 2, 2, { countdown: [1] });
  placeTree(s, presetByName('Oak'), 3, 2, { age: 2, countdown: [1] });
  runSeason(s, null);
  assert.equal(s.vitality, 20 * 1); // Fig: age 2 x 10 = 20; Oak never fires
  assert.equal(s.cells.get('3,2').snag.blight, true);
});
test('blight turns only living kin, not snags or empty cells', () => {
  const s = makeState(1);
  s.cells.get('2,2').snag = { tags: ['deadwood', 'blight', 'broadleaf'], blight: true };
  placeTree(s, presetByName('Oak'), 3, 2, { countdown: [9] });      // broadleaf: turns
  placeTree(s, presetByName('Rowan'), 1, 2, { countdown: [9] });    // flowering: stays
  s.cells.get('2,3').snag = { tags: ['deadwood'], blight: false };  // snag: unchanged
  runSeason(s, null);
  assert.equal(s.cells.get('3,2').snag.blight, true);
  assert.ok(s.cells.get('1,2').tree);
  assert.equal(s.cells.get('2,3').snag.blight, false);
});
test('Yew pays nothing before age 4', () => {
  const s = makeState(1);
  placeTree(s, presetByName('Yew'), 2, 2);
  placeTree(s, presetByName('Oak'), 3, 2, { countdown: [99] });
  for (let i = 0; i < 4; i++) runSeason(s, null);
  assert.equal(s.vitality, 0);
  runSeason(s, null);
  assert.equal(s.vitality, 15);
});
```

Expected-value reasoning: 240, 480, 700 are the 05 totals (paper, owner approved). Fig kills Oak aged 2 of 12: young (2 < 10), reward 2 x 10 x Fig multiplier 1 = 20, blight snag. Yew placed at age 0 is active when age reaches 4, which is the 5th season; one tree in range 2 gives 15. In the blight test the Rowan has no deadwood in range 1 except the blight snag at 2,2: give it countdown 9 so it does not fire.

`handplayStart()` in the fixture: `makeState(1)` then `placeTree` in this order with `{ age, countdown }` from 05 Start: Oak c3 (2,2) age 2 cd [1]; Birch b3 (1,2) age 3; Aspen d3 (3,2) age 1 cd [1]; Aspen d4 (3,3) age 1 cd [2]; Linden c4 (2,3) age 1 cd [1]; Rowan b4 (1,3) age 1 cd [1]; Willow c2 (2,1) age 1. Use `makeState(1, { ...CONFIG, boardSize: 6 })`.

- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement `src/season.js`.
- [ ] **Step 4:** Run. Expected: PASS. If a 05 total differs, print the season log, find the first step that differs from the 05 tables, and **stop and report**; do not change 240, 480 or 700.
- [ ] **Step 5:** Commit `feat(forestbloom-sim): season order, death, blight, golden 05 hand-play`.

### Task 4: Breeding and mutation

**Files:**
- Create: `src/breed.js` (replaces the stub)
- Test: `test/breed.test.js`

**Produces:** `breed(a: Genome, b: Genome, rng, cfg): Genome`, `mutate(genome: Genome, rng): Genome`, `MUTATION_LISTS`.
- Child parts each from one parent by `rng.next() < 0.5`: `tags`, `lifespan`, and from each parent's first rule `when`, `reach`, `select` (`filter` + `pick` together), `do`. Child has one rule.
- Repair: `do` verb `boost` or `modify` needs `when.always`; `add`, `activate`, `change` need `when.every`. Mismatch takes the `do`-parent's `when`.
- Mutation with `cfg.mutationChance`: one random part moves one step in its list from 04 section 3 (tags: each tag moves; duplicates removed); at a list end it moves to the only neighbour.
- `lineage: { parents: [a.name, b.name], gen: max(parent gen, 0) + 1 }`, `name: \`${a.name} x ${b.name} g${gen}\``.

- [ ] **Step 1: Write the failing test**

```js
test('child parts each come from a parent and the child is valid', () => {
  const rng = makeRng(3);
  for (let i = 0; i < 200; i++) {
    const c = breed(presetByName('Linden'), presetByName('Birch'), rng, { ...CONFIG, mutationChance: 0 });
    const r = c.rules[0], v = r.do[0].verb;
    assert.equal(['boost', 'modify'].includes(v) ? !!r.when.always : !!r.when.every, true);
    assert.ok([8, 4].includes(c.lifespan));
  }
});
test('mutation stays inside the lists', () => {
  const rng = makeRng(5);
  let g = presetByName('Oak');
  for (let i = 0; i < 500; i++) g = mutate(g, rng);
  assert.ok([4, 6, 8, 10, 12].includes(g.lifespan));
  assert.ok([1, 2, 3, 4].includes(g.rules[0].when.every));
  assert.equal(new Set(g.tags).size, g.tags.length);
});
test('gen counts up', () => {
  const rng = makeRng(1);
  const c1 = breed(presetByName('Linden'), presetByName('Rowan'), rng, CONFIG);
  const c2 = breed(c1, presetByName('Rowan'), rng, CONFIG);
  assert.equal(c2.lineage.gen, 2);
});
```

- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run all tests. Expected: PASS, including the 05 golden test (breeding never changes Vitality in 05).
- [ ] **Step 5:** Commit `feat(forestbloom-sim): breeding with part inheritance, repair, mutation`.

### Task 5: Full run, draw, keep picks, agent

**Files:**
- Create: `src/run.js`, `src/agent.js`
- Test: `test/run.test.js`

**Produces:**
- `drawHand(state): void` refill `hand` to `cfg.handSize` with `rng.pick(pool)` copies.
- `greedyAgent(state): { genome, x, y, handIndex } | null`: for each hand genome and each `canPlace` cell, clone state (`cloneState`), run one season, take max `vitalityGained`; ties: first hand index, then cell order. Null if no legal cell.
- `cloneState(state): State` (deep copy, rng via `makeRng(state.rng.state())`).
- `runGame(seed, cfg = CONFIG, agent = greedyAgent): Result`, where `Result = { seed, vitalityByYear: number[], yearsPassed: number, won: boolean, births: number, distinctTypes: number, topLineShare: number, blightSnags: number, maxChain: number }`. Each season: `drawHand`, agent picks, remove picked genome from hand, `runSeason`. At each year end: keep pick (agent keeps the first seedling type placed that year, `cfg.keepPicks` times) into `pool`, then `vitality >= targets[year]` or stop.

- [ ] **Step 1: Write the failing test**

```js
test('same seed, same result', () => {
  assert.deepEqual(runGame(11, { ...CONFIG, boardSize: 6 }), runGame(11, { ...CONFIG, boardSize: 6 }));
});
test('full board: season runs with no placement', () => {
  const cfg = { ...CONFIG, boardSize: 2 };
  const s = makeState(2, cfg);
  for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) placeTree(s, presetByName('Oak'), x, y);
  drawHand(s);
  assert.equal(greedyAgent(s), null);
  assert.doesNotThrow(() => runSeason(s, null));
});
test('a run ends when a target is missed', () => {
  const r = runGame(1, { ...CONFIG, targets: [1e9, 1e9, 1e9, 1e9] });
  assert.equal(r.yearsPassed, 0);
  assert.equal(r.won, false);
});
```

- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run all. Expected: PASS.
- [ ] **Step 5:** Commit `feat(forestbloom-sim): full run, draws, keep picks, greedy agent`.

### Task 6: Sweep report and owner review

**Files:**
- Create: `src/report.mjs`
- Create: `docs/explorations/forest-bloom-word-game/07-sim-results.md`
- Modify: `docs/explorations/forest-bloom-word-game/README.md` (file row 07), memory session file

- [ ] **Step 1:** `report.mjs`: `node src/report.mjs <seeds> [key=value ...]` runs `runGame` for seeds 1..N with config overrides, prints a markdown table (per seed: Vitality per year, yearsPassed, births, distinctTypes, topLineShare, blightSnags, maxChain) and a summary row (win rate, median Vitality per year).
- [ ] **Step 2:** Run `node src/report.mjs 20`, then `fireCap=1`, `fireCap=3`, `seedlingCap=2`, `mutationChance=0.3`. Record the run time of the first sweep; if one run takes over 10 s, stop and report before the others.
- [ ] **Step 3:** Write `07-sim-results.md`: the tables, what each knob did, which tree or line dominates, whether blight wipes happen and how often, proposed year targets (from the median, owner decides). Mark every number with the command that made it.
- [ ] **Step 4:** Owner gate: owner reads 07 and decides the starting values. Record as FBG-13.
- [ ] **Step 5:** Commit `docs(forest-bloom): phase 2 simulator results`.
