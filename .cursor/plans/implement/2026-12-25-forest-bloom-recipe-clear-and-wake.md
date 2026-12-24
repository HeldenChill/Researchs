# Recipe 1, Clear and Wake: Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans, inline, task by task. The owner approved carrying it out without another review. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Rowan's body with a waking parent gives a tree that clears a dead tree and wakes the living around it, behind the switch `cfg.recipes`.

**Architecture:** `src/merge.js` decides that waking may join a clearing body. `src/waves.js` turns a finished clearing into waking. The test script gets a side that compares with the set as it is.

**Tech Stack:** Node, `node:test`, no packages.

**Spec:** [design](../design/2026-12-25-forest-bloom-recipe-clear-and-wake.md)

## Global Constraints

- CPU: [budget](../../../memory/2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first). One worker, nothing in parallel, tests through `npm run test:paced -- <files>`.
- No new word. The vocabulary keeps 24.
- `cfg.recipes` is a list of abilities that may join a clearing body, `['wake']` here. **Unset means none,** also in the group set, until the owner decides. Unset, every saved game must give its old score.
- Paths below start at `prototypes/forestbloom-sim/`. Branch `feat/forestbloom-tree-groups`, local commits, no push.

## Review Focus

- Another tree cleared the dead one first: nobody wakes (Task 2).
- Two dead trees in one act: a neighbor is woken once, with one waker (Task 2).
- A neighbor dies in the same step: it does not act (Task 2).
- A mutated trigger with no dead tree near: nobody wakes (Task 2).
- A mutation to roots, where no dead tree can be: undone (Task 1).

---

### Task 1: The recipe in merging

**Files:** Modify `src/merge.js`, `src/breed.js`, `src/config.js`. Test `test/merge.test.js`.

**Interfaces:** Produces `mergeTrees(body, other, recipes = [])`, `everyAbilityActs(rule)` unchanged in signature and true for clear + wake, `cfg.recipes`.

- [x] **Step 1: Failing tests** in `test/merge.test.js`:
  - `recipe: Rowan's body with a waking parent clears and wakes`: `mergeTrees(Rowan, X, ['wake'])` for Aspen, Elder and Walnut gives `do` `[CLEAR, WAKE]`, reach `{ range: 1 }`, filter `deadwood`, tags `['flowering']`, life 10, and a valid sentence.
  - `recipe: only there`: over all 196 pairs, `mergeTrees(a, b, ['wake'])` differs from `mergeTrees(a, b)` in exactly those three.
  - `recipe: a later parent takes the second slot again`: with Oak as other, `[CLEAR, pts(10)]`. With Aspen as other, `[CLEAR, WAKE]`.
  - `deep lines stay sound` runs a third time with `recipes: ['wake']`, finds at least one clear + wake tree, and none of them has roots.
- [x] **Step 2:** `npm run test:paced -- test/merge.test.js`. Expected: the new tests fail.
- [x] **Step 3: Implement.** `fits(d, rule, recipes)`: waking in a body whose filter is `deadwood` fits when `recipes` has `'wake'`, the rule's `do` has the clearing step, and that step can act. `everyAbilityActs` accepts it whenever the rule clears. `breed.js` passes `cfg.recipes`.
- [x] **Step 4:** Same command. Expected: PASS.
- [x] **Step 5: Commit** `feat(forestbloom-sim): clearing and waking can merge, as a switch`

### Task 2: What it does on the board

**Files:** Modify `src/waves.js`, `src/vocab.js`, `../../docs/explorations/forest-bloom-word-game/12-vocabulary-grammar.md`, `test/vocab.test.js` (20 laws). Create `test/recipes.test.js`.

**Interfaces:** Consumes Task 1. Produces the log field `entry.raised`, the number of living trees it called, set only when it cleared something.

- [x] **Step 1: Failing tests** in `test/recipes.test.js`, on a hand-built 6 × 6 board, scoring `d`:
  - `a death: it clears, then the living in its reach wake`: a woken Sequoia in reach acts one wave later with the recipe tree as its only waker. A Sequoia two cells away does not act. The recipe tree does not wake itself. The dead cell is empty. `raised` counts the living trees in reach.
  - `the road is four steps without an Elder`: Birch planted beside Aspen, Fig takes the last years of an Oak, the recipe tree clears, Yew acts. The log has waves 1 to 4 in that order.
  - `an Elder still hears the clearing`.
  - `two dead trees: each neighbor wakes once, with one waker`.
  - `another tree cleared it first: nobody wakes`: a Rowan planted earlier stands beside the same dead tree. `raised` is undefined.
  - `no dead tree: nobody wakes`: the recipe tree with trigger `activate`.
  - `a neighbor that dies in the same step does not act`.
- [x] **Step 2:** `npm run test:paced -- test/recipes.test.js`. Expected: FAIL, nobody is woken.
- [x] **Step 3: Implement.** While collecting a fire whose rule clears dead trees and wakes: remember the living trees in reach (`reachCells`, not itself) and plan no waking step. When its first clearing succeeds: set `entry.raised` and emit one `activate` per remembered tree, by this entry, at that tree's cell, no toll.
- [x] **Step 4:** L20 with the text of design section 3 in `LAWS` and doc 12, marked as under test. Run `npm run test:paced -- test/recipes.test.js test/merge.test.js test/waves.test.js test/vocab.test.js`. Expected: PASS.
- [x] **Step 5: Commit** `feat(forestbloom-sim): a tree that clears and wakes`

### Task 3: The test script

**Files:** Modify `experiments/tree-groups/balance.mjs`, `breed-rule.mjs`, `breed-rule.test.mjs`.

**Interfaces:** Produces `newGame({ ..., recipes, rowanWakes })`, the sides `clear-wake` and `rowan-wakes` (both compared with side `cost`), the seeds word `all` (1 to 40), and `recipeVerdict(rows, bot)` returning `[{ name, value, ok }]` for `seen, chains, score, runaway, variety, safety`.

- [x] **Step 1: Failing tests** in `breed-rule.test.mjs`: all six rules pass on equal games where 10 of 40 planted a `clear + wake` sort. Each rule fails alone: 9 of 40 seen, one chain less, score × 3.01, score clearly below 1 in every game, one more game above 10 times the middle, most planted sort 6 points higher, two more ended games.
- [x] **Step 2:** Run it, expected FAIL. **Step 3:** Implement, with the pass rules and predictions of design section 4 at the top of the script. **Step 4:** Run it with `balance.test.mjs`, expected PASS with the saved games unchanged.
- [x] **Step 5: Commit** before the first game: `feat(forestbloom-sim): test script for the first recipe`

### Task 4: Play, report, hand over

- [x] **Step 1:** Full suite in serial parts, expected 0 failures.
- [x] **Step 2:** `node breed-rule.mjs merge clear-wake all`, then `node breed-rule.mjs merge rowan-wakes farmer`. Look into the highest game before naming a cause.
- [x] **Step 3:** Report section "Recipe 1, clear and wake" with each verdict, wrong predictions and what is within luck. Update the design status, session memory, index lines. Commit.
- [ ] **Step 4: Owner gate.** Asked 2026-12-25 with the result "does not pass, keep it off", answer open. Ask whether it goes into the set. Keep the default until then.
