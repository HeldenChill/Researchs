# Forest_Bloom multi-placement economy Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task (project rule: no subagent-driven-development). Steps use checkbox (`- [ ]`) syntax for tracking. Never change an expected value to make a test pass. Tick a box only when observed; otherwise write PENDING with the reason.

**Goal:** Let a season hold several placements paid with energy from stored hybrids, with per-placement event scope and timers at season end, and compare 5 bot play styles against the old single-placement loop.

**Architecture:** Split `runSeason` internals into shared helpers; new `src/economy.js` holds the multi mode (`startSeason`, `play`, `placeStep`, `endSeason`). Bots in `src/bots.js` drive `play`. `src/economy-run.js` runs a full game; `src/economy-report.mjs` writes doc 11.

**Tech Stack:** Node ESM, `node:test`, no dependencies. Run tests from `prototypes/forestbloom-sim` with `node --test`.

**Spec:** `.cursor/plans/design/2026-12-17-forest-bloom-multi-placement-economy.md`

## Global Constraints

- Branch `feat/forestbloom-economy`, created from `feat/forestbloom-triggers`. No push, no merge.
- `runSeason` single-mode results unchanged: all 69 existing tests stay green after every task, expected values untouched.
- Multi mode requires `cfg.seasonMode === 'multi'`, `cfg.chainMode === 'waves'`; `startSeason` throws `Error('multi mode needs chainMode waves')` otherwise.
- Config additions: `seasonMode: 'single'`, `energyYield: 1`. Defaults of existing keys unchanged.
- Cost of next placement = `state.placementsThisSeason`. Seed available iff `bornSeason < state.season`.
- A rejected `play` returns `{ ok: false, reason }` and changes nothing (deep-equal state, rng included).
- Store never expires. Only store items convert. Pool cards never convert.
- Births of season s enter the store at the end of season s with `bornSeason = s`.
- Report: seeds 1 to 10, `years: 20`, `presetSet: 'reaction'`. If one game runs over 120 s, stop the sweep and report the bot and seed; do not tune silently.

## Review Focus

- Paying with the very store seed being planted → rejected `'card used as payment'` (Task 2 test `pay with planted seed rejected`).
- Using a seed born this season → rejected `'seed not available'` (Task 2 test `newborn not usable this season`).
- Illegal cell with a valid payment → rejected, seeds kept (Task 2 test `rejected play changes nothing`).
- Bot on a full board or with no cards → stops without throwing (Task 4 test `bots stop on full board`).
- Same store item planted twice → second play rejected `'no such card'` (Task 2 test `store item used once`).

---

### Task 0: Branch and baseline

- [ ] **Step 1:** `git switch -c feat/forestbloom-economy` from `feat/forestbloom-triggers`. Expected: new branch, uncommitted owner files untouched (do not stage them).
- [ ] **Step 2:** `node --test` in `prototypes/forestbloom-sim`. Expected: `pass 69`, `fail 0`. Record the count.

### Task 1: Engine split, E1 and E2 (`placeStep`, `endSeason`)

**Files:**
- Modify: `src/season.js` (extract helpers, `runSeason` calls them)
- Modify: `src/config.js` (`seasonMode`, `energyYield`)
- Modify: `src/board.js` `makeState` (new fields)
- Create: `src/economy.js`
- Test: `test/economy.test.js`

**Interfaces:**
- Produces in `season.js`: `tickTimers(state): Array<{tree, i}>` (per-tree reset of fires, calledBy, cooldown minus 1, asleep false, then timer countdown as today); `ageAndBlight(state): Tree[]` (aging deaths plus blight turns, returns all deaths).
- Produces in `board.js` `makeState`: `store: []`, `energy: 0`, `placementsThisSeason: 0`, `nextStoreId: 1`, stats `extraPlacements: 0, converted: 0, hybridsPlanted: 0, poolPlanted: 0, storeMax: 0`.
- Produces in `economy.js`: `placeStep(state, genome, x, y): number` (gain); `endSeason(state): { gainAuto: number }`; `startSeason(state): void`.

- [ ] **Step 1: Write failing tests** in `test/economy.test.js`. Helper: `const multi = () => makeState(1, { ...CONFIG, chainMode: 'waves', presetSet: 'reaction', seasonMode: 'multi' })`, `const P = (n) => structuredClone(REACTION_PRESETS.find((p) => p.name === n))`.

```js
test('E1 second placement re-fires the network', () => {
  const s = multi();
  placeTree(s, P('Aspen'), 2, 1);
  const a = placeStep(s, P('Oak'), 1, 1); s.trees.at(-1).countdown = [99];
  const b = placeStep(s, P('Oak'), 3, 1);
  assert.deepEqual([a, b], [10, 20]);
});
test('E2 timers do not fire in a placement step', () => {
  const s = multi();
  placeTree(s, P('Oak'), 1, 1, { countdown: [1] });
  placeTree(s, P('Oak'), 2, 1, { countdown: [99] });
  assert.equal(placeStep(s, P('Alder'), 8, 8), 0);
  endSeason(s);
  assert.equal(s.vitality, 10);
  assert.equal(s.stats.gainPlayer, 0);
});
test('births go to the store at season end', () => {
  const s = multi();
  placeTree(s, P('Linden'), 1, 1, { countdown: [1] });
  placeTree(s, P('Oak'), 2, 1, { countdown: [99] });
  endSeason(s);
  assert.equal(s.store.length, 1);
  assert.equal(s.store[0].bornSeason, 0);
  assert.equal(s.season, 1);
});
test('startSeason deals 3 fresh pool cards and resets cost', () => {
  const s = multi(); s.placementsThisSeason = 2; s.energy = 1;
  startSeason(s);
  assert.equal(s.hand.length, 3);
  assert.equal(s.placementsThisSeason, 0);
  assert.equal(s.energy, 0);
  assert.throws(() => startSeason(makeState(1)), /multi mode needs chainMode waves/);
});
```

Expected-value reasoning: E1 numbers were probed on the current engine (2026-12-17): with one answered set per season the second Oak gives 10 (Oak 1 already answered its activate); with a fresh set per placement Aspen activates both Oaks, each adds 10 to Aspen (broadleaf, range 1) = 20. Note `placeStep` places with default countdown, so the first test sets the first Oak's countdown to 99 to keep timers out (they do not run in `placeStep` anyway). E2: Oak at 1,1 countdown clamps to min(1, 2) minus 1 = 0 and fires, adding 10 to Oak at 2,1; Oak at 2,1 clamps to min(99, 2) minus 1 = 1, no fire; Alder far away has no neighbour. Births: Linden countdown 1 fires create child on Oak (pick 1, range 1) in the season-end run; `breedAge` is not checked by create child.

- [ ] **Step 2:** `node --test test/economy.test.js`. Expected: FAIL, `economy.js` not found.
- [ ] **Step 3:** Extract `tickTimers` and `ageAndBlight` from `runSeason` (same order, same code); `runSeason` calls them. Add config keys and state fields.
- [ ] **Step 4:** Implement `economy.js`. `placeStep`: `placeTree`, add `genome.name` to `stats.types`, `stats.placements++`, `state.answered = new Set()`, `emit(... 'neighbor planted', tree, tree, tree, 'player')`, `runWaves(state, [])`, update `stats.maxChain`, return vitality delta. `endSeason`: `tickTimers`, new answered set, `runWaves(state, queue)`, `ageAndBlight`, `boardBreed`, emit `death` per death, `runWaves(state, [])`, count births and `bornKinds` as `runSeason` does, push each `born` child to `store` as `{ id: nextStoreId++, genome: child, bornSeason: season }`, update `storeMax`, clear `born`, `season++`, `energy = 0`. `startSeason`: guard, drop all hand cards, deal `cfg.handSize` clones from `state.rng.pick(state.pool)`, reset `placementsThisSeason` and `energy`.
- [ ] **Step 5:** `node --test`. Expected: all pass, count 69 + 4.
- [ ] **Step 6:** Commit `feat(forestbloom-sim): multi mode placement step and season end (E1 E2 E6)`.

### Task 2: `play` with cost, payment and storage

**Files:** Modify `src/economy.js`. Test: `test/economy.test.js`.

**Interfaces:**
- Produces: `nextCost(state): number`; `availableSeeds(state): StoreItem[]` (sorted bornSeason then id); `play(state, { from: 'hand' | 'store', index?: number, id?: number, x, y, pay?: number[] }): { ok: true, gained, cost } | { ok: false, reason }`.
- Reasons (exact strings): `'no such card'`, `'seed not available'`, `'cell taken'`, `'card used as payment'`, `'bad payment'`, `'not enough energy'`.

- [ ] **Step 1: Write failing tests.** Helper `seeded(n)`: `multi()`, push n store items with `bornSeason: -1` and `P('Alder')` genomes, then `startSeason`.

```js
test('first play free, then 1, 2', () => {
  const s = seeded(3);
  assert.equal(play(s, { from: 'hand', index: 0, x: 0, y: 0 }).cost, 0);
  assert.equal(play(s, { from: 'hand', index: 0, x: 5, y: 5, pay: [1] }).cost, 1);
  assert.equal(play(s, { from: 'hand', index: 0, x: 9, y: 9, pay: [2, 3] }).cost, 2);
  assert.equal(s.store.length, 0);
  assert.equal(s.stats.converted, 3);
  assert.equal(s.stats.extraPlacements, 2);
});
test('rejected play changes nothing', () => {
  const s = seeded(2); play(s, { from: 'hand', index: 0, x: 0, y: 0 });
  const before = structuredClone({ ...s, rng: s.rng.state() });
  assert.deepEqual(play(s, { from: 'hand', index: 0, x: 0, y: 0, pay: [1] }), { ok: false, reason: 'cell taken' });
  assert.deepEqual(play(s, { from: 'hand', index: 0, x: 4, y: 4 }), { ok: false, reason: 'not enough energy' });
  assert.deepEqual(structuredClone({ ...s, rng: s.rng.state() }), before);
});
test('pay with planted seed rejected', () => {
  const s = seeded(2); play(s, { from: 'hand', index: 0, x: 0, y: 0 });
  assert.equal(play(s, { from: 'store', id: 1, x: 4, y: 4, pay: [1] }).reason, 'card used as payment');
});
test('newborn not usable this season', () => {
  const s = seeded(0); s.store.push({ id: 9, genome: P('Oak'), bornSeason: s.season });
  assert.equal(play(s, { from: 'store', id: 9, x: 4, y: 4 }).reason, 'seed not available');
});
test('store item used once', () => {
  const s = seeded(1);
  assert.equal(play(s, { from: 'store', id: 1, x: 4, y: 4 }).ok, true);
  assert.equal(s.stats.hybridsPlanted, 1);
  assert.equal(play(s, { from: 'store', id: 1, x: 6, y: 6 }).reason, 'no such card');
});
```

Expected-value reasoning: costs follow `placementsThisSeason` 0, 1, 2; three seeds paid in total, each yield 1, exactly the 1 + 2 cost, so energy ends 0. `'bad payment'` covers unknown, duplicate or unavailable ids in `pay`.

- [ ] **Step 2:** Run, expect FAIL (`play` not exported).
- [ ] **Step 3:** Implement. Validate everything before mutating, in this order: card exists (`no such card`), store card available (`seed not available`), `canPlace` (`cell taken`), pay contains the card id (`card used as payment`), every pay id is a distinct available store item (`bad payment`), `energy + pay.length * cfg.energyYield >= cost` (`not enough energy`). Then remove paid items, `stats.converted += pay.length`, energy update, remove card from hand or store, `poolPlanted` or `hybridsPlanted` plus 1, `extraPlacements` plus 1 when cost > 0, `placementsThisSeason++`, `placeStep`.
- [ ] **Step 4:** `node --test`. Expected: all pass.
- [ ] **Step 5:** Commit `feat(forestbloom-sim): paid placements from hand and store`.

### Task 3: Full game runner

**Files:** Create `src/economy-run.js`. Test: `test/economy-run.test.js`.

**Interfaces:**
- Consumes: `startSeason`, `endSeason`, `play`.
- Produces: `ECONOMY_CFG` = `{ ...CONFIG, chainMode: 'waves', presetSet: 'reaction', seasonMode: 'multi' }`; `runEconomyGame(seed, cfg, bot): Result` where `bot(state): void` and Result has `seed, finalVitality, vitalityByYear, placements, extraPlacements, births, hybridsPlanted, poolPlanted, converted, storeEnd, storeMax, treesAtEnd, boardFill, gainPlayer, gainAuto, maxWaves, waveCapHits`.

- [ ] **Step 1: Write failing tests.**

```js
test('idle bot: no placements, vitality 0', () => {
  const r = runEconomyGame(1, { ...ECONOMY_CFG, years: 1 }, () => {});
  assert.equal(r.placements, 0);
  assert.equal(r.finalVitality, 0);
  assert.equal(r.vitalityByYear.length, 1);
});
test('same seed, same result', () => {
  const bot = (s) => { play(s, { from: 'hand', index: 0, x: s.season, y: 0 }); };
  const a = runEconomyGame(3, { ...ECONOMY_CFG, years: 2 }, bot), b = runEconomyGame(3, { ...ECONOMY_CFG, years: 2 }, bot);
  assert.deepEqual(a, b);
  assert.equal(a.placements, 8);
});
```

- [ ] **Step 2:** Run, expect FAIL.
- [ ] **Step 3:** Implement: loop years × `seasonsPerYear`: `startSeason`, `bot(state)`, `endSeason`; push Vitality per year; no targets. `boardFill = trees / cells`.
- [ ] **Step 4:** `node --test`. Expected: all pass.
- [ ] **Step 5:** Commit `feat(forestbloom-sim): economy game runner`.

### Task 4: Five bots (E5)

**Files:** Create `src/bots.js`. Modify `src/agent.js` (export `candidates`). Test: `test/bots.test.js`.

**Interfaces:**
- Consumes: `play`, `nextCost`, `availableSeeds`, `cloneState`, `candidates`, `rootsOf`, `endSeason`.
- Produces: `BOTS = { greedy, network, farmer, saver, spreader }`, each `(state) => void`. Shared helpers: `canAffordExtra(state, fromStoreId?)`, `oldestSeeds(state, n, excludeId?)`, `centre(state)`.
- Behaviour per spec table "Bots (E5)". Ties: lower y then lower x. Empty board: centre `(floor(size/2), floor(size/2))`. Spreader score: min Chebyshev distance to any tree or snag. Network score: number of distinct trees in roots networks touched by the cell (adjacent trees plus their `rootsOf`). Farmer score: adjacent living trees. Greedy: clone, `play` free card, `endSeason`, Vitality delta; candidates hand plus 3 newest distinct store genomes (by `JSON.stringify(genome.rules)`), cells `candidates(state, 6)`.

- [ ] **Step 1: Write failing tests.**

```js
test('farmer spends all seeds on extras', () => {
  const s = seeded(3); BOTS.farmer(s);
  assert.equal(s.placementsThisSeason, 3); // free, then 1, then 2: 3 seeds, 3 hand cards
  assert.equal(s.store.length, 0);
});
test('saver plays free only outside the spend season', () => {
  const s = seeded(3); BOTS.saver(s);
  assert.equal(s.placementsThisSeason, 1);
  assert.equal(s.store.length, 3);
});
test('spreader goes far from the first tree', () => {
  const s = seeded(0); placeTree(s, P('Oak'), 0, 0); BOTS.spreader(s);
  assert.ok(s.cells.get('11,11').tree);
});
test('greedy never converts', () => {
  const s = seeded(3); BOTS.greedy(s);
  assert.equal(s.placementsThisSeason, 1);
  assert.equal(s.stats.converted, 0);
});
test('bots stop on full board', () => {
  for (const [name, bot] of Object.entries(BOTS)) {
    const s = seeded(3);
    for (const c of s.cells.values()) c.snag = { tags: ['deadwood'], blight: false };
    assert.doesNotThrow(() => bot(s), name);
    assert.equal(s.placementsThisSeason, 0, name);
  }
});
```

Expected-value reasoning: `seeded` starts at season 0, so `season % 4 === 3` is false and saver keeps its seeds. Farmer: free card, extra 1 pays seed 1, extra 2 pays seeds 2 and 3; hand empty after 3. Spreader: from Oak at 0,0 the farthest cell on 12 × 12 is 11,11 (distance 11), unique.

- [ ] **Step 2:** Run, expect FAIL.
- [ ] **Step 3:** Implement `bots.js`; export `candidates` from `agent.js`.
- [ ] **Step 4:** `node --test`. Expected: all pass.
- [ ] **Step 5:** Smoke: `node -e "import('./src/economy-run.js').then(async m=>{const {BOTS}=await import('./src/bots.js');for(const [n,b] of Object.entries(BOTS)){const t=Date.now();const r=m.runEconomyGame(1,m.ECONOMY_CFG,b);console.log(n,r.finalVitality,r.placements,r.storeEnd,Date.now()-t,'ms')}})"`. Expected: 5 lines, each under 120000 ms. Record times.
- [ ] **Step 6:** Commit `feat(forestbloom-sim): five economy bots`.

### Task 5: Report and doc 11

**Files:** Create `src/economy-report.mjs`, `docs/explorations/forest-bloom-word-game/11-multi-placement-baseline.md`. Modify `docs/explorations/forest-bloom-word-game/README.md` (link doc 11).

**Interfaces:** Consumes `runEconomyGame`, `ECONOMY_CFG`, `BOTS`, and `runGame(seed, { ...CONFIG, chainMode: 'waves', presetSet: 'reaction' }, greedyAgent)` as row `old single`.

- [ ] **Step 1:** Implement report: seeds 1 to 10 per bot and old loop; print a Markdown table of medians (final Vitality, placements, extras, births, hybrids planted, converted, store end, store max, trees, board fill, gainPlayer share, maxWaves, waveCapHits) plus min and max final Vitality, and per-bot wall time. Apply the 120 s stop rule.
- [ ] **Step 2:** Run `node src/economy-report.mjs`. Expected: 6 rows. Paste output verbatim into doc 11 with run date and commit hash.
- [ ] **Step 3:** Write doc 11: setup (baseline: yield 1, origin, immediate, never expire), table, 3 to 5 observations each citing a cell, open questions. No claims about player feel.
- [ ] **Step 4:** `node --test`. Expected: all pass; record count.
- [ ] **Step 5:** Commit `docs(forest-bloom): multi-placement baseline report`.

### Task 6: Runtime checklist (cannot be ticked by tests)

- [ ] Read 3 chainLog entries from one network-bot game: a placement chain has origin player and no timer fires.
- [ ] Confirm in one farmer game that store size never goes negative and `converted` equals total paid seeds.
- [ ] Update memory note and CLAUDE.md pointer with results and open items; owner decides merge.
