# Recipe 2, Clear and Birth: Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans, inline, task by task. The owner approved the design, this plan and carrying it out in one answer. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Rowan's body with Linden's ability gives a tree that clears a dead tree and puts its exact seed in the store, behind the switch `cfg.recipes`.

**Architecture:** `src/merge.js` lets birth join a clearing body, as waking does in recipe 1. `src/season.js` makes a dead tree keep its genome. `src/waves.js` turns a finished clearing into one seed. The ability stays Linden's step in the genome, so it can be passed on, and the sentence shows it as `create copy to store`.

**Tech Stack:** Node, `node:test`, no packages.

**Spec:** [design](../design/2026-12-25-forest-bloom-recipe-clear-and-birth.md)

## Global Constraints

- CPU: [budget](../../../memory/2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first). One worker, nothing in parallel, tests through `npm run test:paced -- <files>`.
- No new word. The vocabulary keeps 24.
- `cfg.recipes` unset means none, also in the group set, until the owner decides. Unset, every saved game must give its old score.
- Price: `payBirth`, a tenth of the whole life. `mayBreed` false: it clears, no seed, no birth event.
- Paths below start at `prototypes/forestbloom-sim/`. Branch `feat/forestbloom-tree-groups`, local commits, no push.

## Review Focus

- Another tree cleared the longest-lived one first: it gets the best of those it cleared itself (Task 2).
- Two such trees beside one dead tree: one seed, one price (Task 2).
- It is killed in the same step: no seed (Task 2).
- A seed of a drawn tree has no lineage: the store, the bots and the tally must take it (Tasks 2 and 3).
- The seed must not share its genome with anything alive: a change to one must not reach the other (Task 2).

---

### Task 1: The recipe in merging

**Files:** Modify `src/merge.js`, `src/vocab.js`, `src/config.js` (comment). Test `test/merge.test.js`.

**Interfaces:** Produces `clearsAndBears(rule)`, true for a rule on dead trees with clear and birth. `mergeTrees(body, other, ['birth'])` and `everyAbilityActs(rule)` accept it.

- [x] **Step 1: Failing tests** in `test/merge.test.js`:
  - `recipe 2: Rowan's body with Linden clears and bears`: `do` is `[CLEAR, BIRTH]`, reach `{ range: 1 }`, filter `deadwood`, tags `['flowering']`, life 10. Its sentence is valid, kind `snags`, and its second step is `{ verb: 'change', op: 'create copy', to: 'store' }`.
  - `recipe 2: only there`: over all 196 pairs, `['birth']` changes exactly `Rowan with Linden`. `['wake', 'birth']` changes the four of both recipes.
  - `recipe 2: passed on, it is Linden's birth again`: Oak's body with a clear + birth tree gives `[pts(20), BIRTH]`, and that sentence says `create child`. With Oak as the later parent, the clearing tree gets `[CLEAR, pts(10)]`.
  - `deep lines stay sound` runs a third time with `recipes: ['birth']`, finds more than 20 clear + birth trees, none with roots.
- [x] **Step 2:** `npm run test:paced -- test/merge.test.js`. Expected: the new tests fail.
- [x] **Step 3: Implement.** `everyAbilityActs` lets both recipe abilities stand in a clearing body. `ruleToSentence` writes the step as a copy when the kind is `snags`.
- [x] **Step 4:** Same command. Expected: PASS.
- [x] **Step 5: Commit** `feat(forestbloom-sim): clearing and birth can merge, as a switch`

### Task 2: What it does on the board

**Files:** Modify `src/season.js`, `src/waves.js`, `src/vocab.js`, `../../docs/explorations/forest-bloom-word-game/12-vocabulary-grammar.md`, `test/vocab.test.js` (21 laws). Test `test/recipes.test.js`.

**Interfaces:** Consumes Task 1. Produces `snag.genome` in the group set, and the log field `entry.brought`: the seed's genome object, `null` when it cleared but could not pay, unset when it cleared nothing. The same object is in the store and later in the planted tree, so a test can follow it.

- [x] **Step 1: Failing tests** in `test/recipes.test.js`:
  - `a death: it clears, and an exact seed goes to the store`: a bred dead tree with raised numbers. The seed equals its genome, is another object, the cell is empty, the tree paid 1 year of its 10 and rests, `s.vitality` is 0.
  - `old age and a kill: the dead tree's own kind comes back`: a drawn Oak that dies at year end, and an Oak killed by Fig. After `endSeason` the store has Oak, and Oak can be planted next season.
  - `Cypress hears the birth, Elder the clearing`, both in wave 2.
  - `two dead trees: both cleared, one seed, the longest-lived, one price`.
  - `too old to pay: it only clears`: age 9 of 10. No seed, `brought` is `null`, Cypress does not act.
  - `another tree cleared it first: no seed, no price`, and with a second dead tree of its own it takes that one.
  - `killed in the same step: no seed`.
- [x] **Step 2:** `npm run test:paced -- test/recipes.test.js`. Expected: FAIL.
- [x] **Step 3: Implement.** While collecting: plan no birth step for such a rule. At each successful clearing: remember the dead tree for this entry. After all steps of the wave and before the tolls: if the tree is alive and `mayBreed`, take the one with most `lived` (first on ties), push its cloned genome to `state.born`, `payBirth`, `startCooldown`, emit `birth` at that cell by this entry.
- [x] **Step 4:** L21 with the text of design section 3 in `LAWS` and doc 12, marked as under test. Run `npm run test:paced -- test/recipes.test.js test/merge.test.js test/waves.test.js test/vocab.test.js test/groups.test.js`. Expected: PASS.
- [x] **Step 5: Commit** `feat(forestbloom-sim): a tree that brings the dead back as a seed`

### Task 3: The test script

**Files:** Create `experiments/tree-groups/recipe-birth.mjs`, `recipe-birth.test.mjs`. Modify `recipe.mjs` (export `compare`, `plantedSort`, more values in `T95`), `breed-rule.mjs` (tally, seeds without lineage), `balance.mjs` (`rowanBears`).

**Interfaces:** `readGame` adds `brought: { acts, seeds, bred, heard, planted, left }` when such a tree acted. `birthVerdict(rows, bot)` returns `[{ name, value, ok }]` for `seen, job, chains, score, runaway, variety, safety`. Parts: `games` (network and saver, seeds 101 to 300, with and without) and `stress` (seeds 101 to 200, `bestSeeds`, with every Rowan bearing and without).

- [x] **Step 1: Failing tests** in `recipe-birth.test.mjs`, 200 rows per side: equal games pass all seven. Each rule fails alone: planted in 49 games, planted again in fewer than half, chains 16% down in every game, score × 0.79, score × 3.01, five more games above 10 times the middle, most planted sort 6 points up, three more ended games. The edge on the good side passes: 50 games, half, chains 14% down, × 0.81, × 3, four, 5 points, two.
- [x] **Step 2:** Run it, expected FAIL. **Step 3:** Implement, with the pass rules and predictions of design section 6 at the top of the script. **Step 4:** Run it with `recipe.test.mjs`, `breed-rule.test.mjs` and `balance.test.mjs`. Expected PASS. The report of recipe 1 prints the same text as before, and saved games replay to their old scores.
- [x] **Step 5: Commit** before the first game: `feat(forestbloom-sim): test script for the second recipe`

### Task 4: Play, report, hand over

- [x] **Step 1:** Full suite in serial parts, expected 0 failures.
- [x] **Step 2:** `node recipe-birth.mjs games`, then `node recipe-birth.mjs stress`. Look into the highest game before naming a cause.
- [x] **Step 3:** Report section "Recipe 2, clear and birth" with each verdict, wrong predictions and what is within luck. Update the design status, session memory, index lines, playbook if a lesson came out. Commit.
- [x] **Step 4: Owner gate.** Asked 2026-12-25, answer: yes, into the set. `recipes` unset now means `['birth']` with merged breeding, `[]` means none. The scripts of older tests play `[]`, so their saved games stay valid.
