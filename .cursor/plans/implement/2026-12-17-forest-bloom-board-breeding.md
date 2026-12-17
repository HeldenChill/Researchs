# Forest_Bloom Board Breeding (FBG-14) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
> Implement in order. Never skip an "expect FAIL" step. Never change an expected value to make a test pass. If an anchor is not found, STOP and report.

**Goal:** Any two adjacent trees past their own `breedAge` and off cooldown can breed; Linden forces breeding at a lifespan cost.

**Architecture:** New genome fields `breedAge`, `breedCooldown`; per-tree runtime `cooldown`. New module `src/boardbreed.js` runs the board rule at season end, pushing into the existing `state.born`, so `settleBirths` (breed modes) is unchanged. Linden's `create child` branch in `rules.js` becomes forced breed.

**Tech Stack:** Node ESM, `node --test`. Working dir `prototypes/forestbloom-sim`.

**Spec:** `.cursor/plans/design/2026-12-17-forest-bloom-board-breeding.md`

## Global Constraints
- Adjacent = range 1 via existing `inRange(state, x, y, 1)`.
- Eligible: `tree.age > tree.genome.breedAge` AND `tree.cooldown <= 0`, for both trees.
- Defaults: breedAge Birch 2, Willow 3, Aspen 4, Linden 4, Alder 4, Rowan 5, Strangler Fig 5, Oak 6, Yew 6, Hazel 5. breedCooldown 3 for all.
- Mutation lists: `breedAge [1,2,3,4,5,6]`, `breedCooldown [2,3,4,5]`.
- Each tree breeds at most once per board pass. Pair order: higher age sum first; tie → lower `min(order)` first, then lower `max(order)`.
- After any breed (board or forced): both parents `cooldown = genome.breedCooldown`.
- Cooldown ticks −1 per season for every living tree, at season start (before rules fire).
- Forced breed (Linden `create child`): ignores both trees' breedAge and cooldown; reach range 1, pick 1 oldest neighbour (tie lower order); both trees `genome.lifespan -= 1`; it sets cooldown, so neither tree can board-breed the same season.
- Lifespan loss kills only through the normal age check (age >= lifespan → `killTree(...,'age')`).
- Board pass runs after aging/deaths and blight, before `state.stats.births` is counted.
- Linden preset: drop `filter`; `reach: { range: 1 }`; keep `every: 2`, `pick: 1`.

## Review Focus
- Tree with several eligible neighbours breeds once only → Task 3 test `each tree breeds once per pass`.
- Tree dead this season (age/blight) never breeds → Task 3 test `dead trees skipped`.
- Forced breed reduces lifespan so tree dies at end of same season if age reaches it → Task 4 test `forced breed can kill`.
- Child genome always has numeric breedAge/breedCooldown even from old genomes without them → Task 2 test `breed fills missing breed words`.
- Bank/graft/hand modes still receive board births → Task 3 test `board births go through settleBirths`.

---

### Task 0: Baseline
- [ ] `git status --short` clean; note branch (expect `main`; design was on `explore/forest-bloom-word-game`, merged). Owner says which branch to commit on; if unsure STOP.
- [ ] `npm test` in `prototypes/forestbloom-sim` → record pass count (expect 32).

### Task 1: Genome words and presets

**Files:** Modify `src/presets.js`, `test/presets.test.js`

**Interfaces — Produces:** every preset and `HAZEL` has `breedAge: number`, `breedCooldown: number`.

- [ ] **Step 1: Failing test** `presets have breed words`:
```js
const want = { Oak: 6, Birch: 2, Aspen: 4, Linden: 4, Rowan: 5, Willow: 3, 'Strangler Fig': 5, Yew: 6, Alder: 4 };
for (const p of PRESETS) { assert.equal(p.breedAge, want[p.name]); assert.equal(p.breedCooldown, 3); }
assert.equal(HAZEL.breedAge, 5); assert.equal(HAZEL.breedCooldown, 3);
const l = presetByName('Linden').rules[0];
assert.equal(l.filter, undefined); assert.deepEqual(l.reach, { range: 1 });
```
- [ ] **Step 2:** `node --test test/presets.test.js` → FAIL.
- [ ] **Step 3:** Add fields; change Linden rule per Global Constraints.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(forestbloom-sim): breedAge and breedCooldown words`.

### Task 2: Inherit and mutate breed words

**Files:** Modify `src/breed.js`, `test/breed.test.js`

**Interfaces — Produces:** `breed(a,b,rng,cfg)` child has `breedAge`, `breedCooldown` each from a coin-flip parent; `MUTATION_LISTS.breedAge`, `MUTATION_LISTS.breedCooldown`; `mutate` may pick parts `'breedAge'`, `'breedCooldown'`.

- [ ] **Step 1: Failing tests**
  - `child breed words come from a parent`: 50 seeds, Oak×Birch, mutationChance 0 → `breedAge ∈ {6,2}`, `breedCooldown === 3`.
  - `breed fills missing breed words`: parents with fields deleted → child `breedAge === Math.max(1, Math.round(child.lifespan/2))`, `breedCooldown === 3`.
  - `mutate steps breedAge`: genome breedAge 1, force part by seeding until changed → value 2 (end neighbour).
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. Fallback for missing: `breedAge = max(1, round(lifespan/2))`, `breedCooldown = 3`.
- [ ] **Step 4:** Run `node --test test/breed.test.js` → PASS.
- [ ] **Step 5:** Commit `feat(forestbloom-sim): inherit and mutate breed words`.

### Task 3: Board breeding pass

**Files:** Create `src/boardbreed.js`, `test/boardbreed.test.js`; Modify `src/board.js` (tree gets `cooldown: 0`), `src/season.js`.

**Interfaces — Produces:** `export function boardBreed(state): number` (births added). Pushes `{ child, parent, partner }` to `state.born`; `parent` = older tree (tie lower order). Sets both `cooldown = genome.breedCooldown`.
`runSeason`: at start `for t of trees: t.cooldown = Math.max(0, (t.cooldown ?? 0) - 1)`; call `boardBreed(state)` after `state.trees = state.trees.filter(t => t.alive)` and before `state.stats.births += ...`.

Expected-value reasoning: Birch breedAge 2 → needs age 3. Placed with `age: 3` it is eligible; `age: 2` is not (strict `>`).

- [ ] **Step 1: Failing tests** (direct `boardBreed` calls on a fresh board, mutationChance 0):
  - `adjacent eligible pair breeds`: two Birch age 3 at (2,2),(3,2) → returns 1, both cooldown 3.
  - `age must exceed breedAge`: same, ages 3 and 2 → 0.
  - `cooldown blocks`: one cooldown 1 → 0.
  - `not adjacent`: (2,2),(4,2) → 0.
  - `each tree breeds once per pass`: Birch age 3 at (2,2),(3,2),(4,2) → 1 birth (middle pairs once; pair (2,2)-(3,2) wins by order tie-break).
  - `dead trees skipped`: via `runSeason`, pair Birch age 3 lifespan 4 → age 4 dies → 0 births.
  - `board births go through settleBirths`: `breedMode:'bank'`, eligible pair age 3, Oak lifespan so survives → after `runSeason` `state.seeds === 1`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement pair list from `inRange(...,1)`, dedupe by id pair, sort per Global Constraints, greedy once-per-tree.
- [ ] **Step 4:** `node --test test/boardbreed.test.js` → PASS.
- [ ] **Step 5:** Commit `feat(forestbloom-sim): board breeding rule with cooldown`.

### Task 4: Linden forced breed

**Files:** Modify `src/rules.js` (`create child` branch, and `selectTargets` pick for that op), `test/rules.test.js`.

**Interfaces — Consumes:** `breed`, tree `cooldown`. **Produces:** forced breed pushes to `state.born`, both trees `genome.lifespan -= 1`, both `cooldown = breedCooldown`. Partner = oldest adjacent tree (tie lower order), not random shuffle.

- [ ] **Step 1: Failing tests** (replace `Linden with no flowering partner makes no child`):
  - `Linden forces young partner`: Linden age 0 + Oak age 0 adjacent, Linden countdown [1] → after fire 1 born, Linden lifespan 7, Oak 11, both cooldown 3.
  - `Linden picks oldest neighbour`: Oak age 1 and Birch age 3 adjacent → partner Birch.
  - `Linden alone makes no child`.
  - `forced breed can kill`: Birch age 2 lifespan 4 next to Linden; `runSeason` → Birch lifespan 3, age 3 → dead.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** `node --test test/rules.test.js` → PASS.
- [ ] **Step 5:** Commit `feat(forestbloom-sim): Linden forced breed costs lifespan`.

### Task 5: Fixtures and full suite (OWNER GO for regeneration)
- [ ] `npm test` → list failing tests. Expected failures only in golden hand-play (`handplay05`) and FBG-13 / breed-mode expected numbers.
- [ ] STOP: report the list and old vs new values to owner. Regenerate only after owner GO; record in commit message that change is FBG-14 design, not bug.
- [ ] After GO: update expected values, `npm test` → all pass, record count.
- [ ] Commit `test(forestbloom-sim): regenerate fixtures for FBG-14`.

### Task 6: Record decision and runtime check
- [ ] Add FBG-14 to Forest_Bloom design record, playbook decision list, project memory (per decision-recording rule).
- [ ] Rerun doc 08 five-mode experiment script; record births/season on a crowded board (seasons 40–80). PENDING if not observed.
- [ ] Commit docs.
