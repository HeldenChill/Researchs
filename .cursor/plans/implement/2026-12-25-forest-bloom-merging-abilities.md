# Merging Abilities Implementation Plan (step A)

> **For agentic workers:** execute inline with superpowers:executing-plans, task by task (project rule: no subagents unless the owner asks). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Breeding that merges and grows abilities, playable as the switch `breedRule: 'merge'`, and measured against today's coins in 80 games.

**Architecture:** A new pure file, `src/merge.js`, turns two trees into one child without any luck. `breed.js` adds the one coin, the mutation and the name. The wave engine gets one new limit: a birth takes one partner. Today's coins stay the default.

**Tech Stack:** Node 24, `node:test`, no dependencies.

**Spec:** [2026-12-25-forest-bloom-merging-abilities.md](../design/2026-12-25-forest-bloom-merging-abilities.md), approved by the owner on 2026-12-25. Step C, the recipes, gets its own plan after this one.

```mermaid
flowchart LR
  B["breed.js: coin, mutation, name"] --> M["merge.js: abilities, sizes, what fits"]
  M --> G["groups.js: canAct and groupOf, unchanged"]
  W["waves.js: birth takes one partner"] --> B
  T["breed-rule.mjs merge: 80 games, five pass rules"] --> B
```

## Global Constraints

- All paths below start at `prototypes/forestbloom-sim/`. Run commands from that folder.
- Tests: `npm run test:paced -- <files>`. One worker, nothing beside it. [CPU budget](../../../memory/2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first). Stop on a heat warning from the owner and wait.
- `merge` works only with `presetSet: 'groups'` and the wave engine. With another set, `breed` throws.
- Nothing changes while the switch is off: same children, same random draws, saved games replay to the same score.
- Seven abilities: `points`, `wake`, `birth`, `soil`, `boost`, `life`, `clear`. At most two per tree.
- Starting sizes: points +10 or age × 3, in the giver's kind. Soil +1. Life −1.
- One step: points +10, or age × 2 more. Soil +1. Boost +0.5. Life one year more. Wake, birth and clear: Where one cell farther, up to 3, else Life +2.
- Breeding age is half of life, rest is 3. No new word.
- Source files have CRLF line ends. Scripted edits must handle that and fail loudly.
- Never change an expected value to make a test pass. The values of Task 1, the coin counts and the five saved games were checked with a throwaway prototype on 2026-12-25. The board values of Task 3 were worked out by hand: if one differs, find out why first.
- Commit locally on `feat/forestbloom-tree-groups`. No push, no merge. Commit messages end with the attribution line of the session.

**Two calls made while planning**
- **Years in a waking rule.** In a rule with `every N` and `activate`, a `lifespan` step **after** `activate` is the price, not an ability. A `lifespan` step before it is Fig's ability and serves as the price. So `life` never fits a body that wakes on a timer: it would only repeat the price. Walnut's body with Fig gets points instead.
- **Names** are the two root kinds and the generation, such as `Oak x Aspen g3`. The scripts find bred trees by ` x ` and read the generation from ` g3`, so the added ability cannot be in the name.

## Review Focus

1. A line many generations deep, both slots full and sizes above every list: still two abilities, each can act, valid sentence (Task 2).
2. Linden's ability in Aspen's body, planted beside a big network: one birth, not one per tree (Task 3).
3. A merged tree that wakes on a timer: each woken tree pays one year. After an event: nobody pays (Task 3).
4. A child whose life grew: breeding age follows the new life (Task 2).
5. The switch is off: five saved games give exactly their saved score (Task 2).

---

### Task 1: The merge itself

**Files:**
- Create: `src/merge.js`
- Test: `test/merge.test.js`

**Interfaces:**
- Consumes: `canAct(rule)`, `groupOf(rule)` from `src/groups.js`. `GROUP_PRESETS` from `src/presets.js`.
- Produces:
  - `abilityOf(step) → string`, one of the seven names
  - `abilitiesOf(rule) → step[]`, the steps without the price, main one first
  - `fits(step, rule) → boolean`
  - `everyAbilityActs(rule) → boolean`
  - `mergeTrees(body, other) → { tags, lifespan, rules }`, new objects, parents untouched

- [x] **Step 1: Commit the approved design, this plan and the memory note**

```bash
git add ../../.cursor/plans/design/2026-12-25-forest-bloom-merging-abilities.md ../../.cursor/plans/implement/2026-12-25-forest-bloom-merging-abilities.md ../../memory/2026-12-25-forest-bloom-tree-groups-session.md
git commit -m "docs(forest-bloom): design and plan for breeding that merges abilities"
```

- [x] **Step 2: Write the failing tests in `test/merge.test.js`**

Header comment: what merging is, link to the design. Helpers and values:

```js
const G = (n) => KINDS.find((p) => p.name === n), M = (a, b) => mergeTrees(G(a), G(b));
const pts = (amount) => ({ verb: 'add', amount }), age = (times) => pts({ read: 'target age', times });
const years = (n) => ({ verb: 'add', amount: -n, to: 'lifespan' }), soil = (n) => ({ verb: 'add', amount: n, to: 'soil' });
const WAKE = { verb: 'activate' }, BIRTH = { verb: 'change', op: 'create child' }, CLEAR = { verb: 'change', op: 'remove' };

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
```

| Test | Asserts |
|---|---|
| `each case: does, where, life` | `rules[0].do`, `rules[0].reach` and `lifespan` equal the row |
| `the rest of the rule comes from the body` | for all 196 ordered pairs: `when`, `filter`, `pick`, `by` and `tags` equal the body's |
| `every pair: no copy, two abilities at most, each can act` | over the 182 pairs of different trees: at most two abilities, `everyAbilityActs`, a valid sentence. The rule equals a parent's only for Aspen's body with Birch, Walnut and Elder, there with life 10. 65 different rules |
| `two generations: both shared abilities grow` | `mergeTrees(M('Oak','Aspen'), M('Aspen','Oak'))` has `[pts(30), WAKE, years(1)]`, `{ range: 2 }`, life 12 |
| `the price is not an ability` | `abilitiesOf` names: Walnut `['wake']`, Fig `['life','points']`, Fig's body with Aspen `['life','wake']`, Aspen's body with Fig `['wake','life']` |
| `parents are not changed` | deep-frozen parents merge without an error |

- [x] **Step 3: Run and see it fail**

Run: `npm run test:paced -- test/merge.test.js`
Expected: FAIL, `src/merge.js` not found.

- [x] **Step 4: Write `src/merge.js`**

`fits(step, rule)` is false when: boost is in a rule that is not always on, or another ability is in one that is. Clear has no `deadwood` filter. Life meets `every` and `activate` in the same rule. Otherwise it is `canAct` of the rule with only this step.

`mergeTrees`, in this order:
1. Copy the body's rule and life. `mine` = its abilities, `theirs` = the other's.
2. Grow every ability of `mine` that `theirs` also has.
3. If `mine` has a free slot, or nothing was shared: `keep` = all of `mine` when a slot is free, else only the main one. Take the first of `theirs` that `mine` does not have and that fits the rule holding only `keep`. Found: abilities = `keep` + it at starting size.
4. Nothing shared and nothing found: grow the main ability, keep the rest.
5. A rule with `every` and `activate` and no life ability gets `years(1)` as its last step.
6. `tags = [groupOf(rule)]`.

Where grows on the first part when a reach has parts, as `mutate` does.

- [x] **Step 5: Run and see it pass**

Run: `npm run test:paced -- test/merge.test.js`
Expected: PASS, 6 tests, 0 overruns.

- [x] **Step 6: Commit** `feat(forestbloom-sim): merge the abilities of two trees`

---

### Task 2: The switch in breeding

**Files:**
- Modify: `src/breed.js` (the top of `breed`, and one new function beside it)
- Modify: `src/config.js` (one comment line: `breedRule`: unset or `coins`, `age`, `merge`)
- Test: `test/merge.test.js`, `experiments/tree-groups/balance.test.mjs`

**Interfaces:**
- Consumes: `mergeTrees`, `everyAbilityActs`, `abilitiesOf` from Task 1. `mutate(genome, rng, cfg)`.
- Produces: `breed(a, b, rng, cfg)` with `cfg.breedRule === 'merge'` returns a full genome: `name, tags, lifespan, rules, lineage { parents, gen }, breedAge, breedCooldown`. `breedTrees` needs no change.

- [x] **Step 1: Write the failing tests in `test/merge.test.js`**

`CFG = { ...CONFIG, presetSet: 'groups', chainMode: 'waves', scoring: 'd', breedRule: 'merge', mutationChance: 0 }`

| Test | Asserts |
|---|---|
| `one coin: each parent is the body about half the time` | Oak and Aspen, seeds 0 to 199: every child's `rules`, `tags` and `lifespan` equal `M('Oak','Aspen')` or `M('Aspen','Oak')`, each between 70 and 130 times |
| `breeding age follows life` | Aspen's body with Elder: life 10, `breedAge` 5, `breedCooldown` 3 |
| `names stay short` | 12 generations of a child with `G('Strangler Fig')`: every name matches `/^[A-Z][A-Za-z ]* x [A-Z][A-Za-z ]* g\d+$/`, is at most 40 long, and the last ends in ` g12` |
| `deep lines stay sound` | `mutationChance: 1`, `makeRng(7)`, 4,000 births from a rolling pool of the 14 kinds and the last 400 children: at most two abilities, at most three steps, `everyAbilityActs`, a valid sentence, `breedAge` is half of `lifespan`. `await pace()` in the loop |
| `only for the group set` | `breed` with `presetSet: 'classic'` throws an error that names `breedRule` |

- [x] **Step 2: Write the guard for the default in `balance.test.mjs`**

```js
test('saved games replay to the same score', async () => {
  const rows = readFileSync(new URL('./evidence/walnut.jsonl', import.meta.url), 'utf8').trim().split('\n').map((l) => JSON.parse(l))
    .filter((r) => r.side === 'swap' && r.bot === 'farmer' && r.seed <= 5);
  assert.equal(rows.length, 5);
  for (const r of rows) assert.equal((await playJob(job({ seed: r.seed }), pacer)).vitality, r.vitality, `seed ${r.seed}`);
});
```

- [x] **Step 3: Run both files**

Run: `npm run test:paced -- test/merge.test.js`, then `npm run test:paced -- experiments/tree-groups/balance.test.mjs`
Expected: the new tests in `merge.test.js` FAIL. The saved games PASS already, since nothing has changed yet.

- [x] **Step 4: Add the merge branch to `breed`**

First line of `breed`: with `merge`, return the new function's child. The function draws one coin for the body, calls `mergeTrees`, then draws the mutation chance as today. A mutated child is kept only when `everyAbilityActs`. Breeding age and rest are set after the mutation, so `mutate` never touches them. Root kind for the name: the part of a parent's name before the first ` x `.

- [x] **Step 5: Run both files and `test/breed.test.js`**

Expected: PASS, 0 overruns.

- [x] **Step 6: Commit** `feat(forestbloom-sim): breeding that merges abilities, as a switch`

---

### Task 3: Births on the board, sentences and laws

**Files:**
- Modify: `src/waves.js` (the loop in `runWaves` that plans one entry per target and step)
- Modify: `src/vocab.js` (`ruleToSentence`, `LAWS`)
- Modify: `../../docs/explorations/forest-bloom-word-game/12-vocabulary-grammar.md` (law table)
- Test: `test/merge.test.js`, `test/groups-breed.test.js`, `test/vocab.test.js`

**Interfaces:**
- Consumes: `mergeTrees`, `abilitiesOf` from Task 1. In `groups-breed.test.js`, the existing helper `acts(rule)`.
- Produces: no new names.

- [x] **Step 1: Write the failing tests**

In `test/merge.test.js`, on a 6 × 6 board, `s.answered = new Set()` before each run:

| Test | Asserts |
|---|---|
| `a birth takes one partner, the oldest` | `M('Yew','Linden')` at 2,2, Oak age 5 at 3,2, Maple age 7 at 1,2, `runWaves` with its timer: `s.born.length` is 1 and the partner is Maple. The same board without `breedRule`: 2 births |
| `equal age: the one planted first` | Oak and Maple both age 5, Oak planted first: the partner is Oak |
| `one planting beside a network: one birth` | `M('Aspen','Linden')` with four connected trees, a `neighbor planted` event beside it: 1 birth |
| `waking on a timer costs a year, waking after an event is free` | `M('Oak','Aspen')` with Alder beside it, timer: Alder's `worn` is 1. `M('Aspen','Oak')` with Alder beside it, a planting: Alder acted and `worn` is unset |

In `test/groups-breed.test.js`:

```js
test('merged children: every ability changes something on a real board', async () => {
  const dead = [];
  for (const a of KINDS) for (const b of KINDS) {
    const rule = mergeTrees(a, b).rules[0];
    for (const step of abilitiesOf(rule)) { await pace(); if (!acts({ ...rule, do: [step] })) dead.push(`${a.name} x ${b.name}: ${J(step)}`); }
  }
  assert.deepEqual(dead, []);
});
```

In `test/vocab.test.js`: `LAWS` has 18 entries. The sentence of `M('Oak','Alder')` has kind `trees`, Alder alone keeps kind `cells`.

- [x] **Step 2: Run and see them fail**

Run: `npm run test:paced -- test/merge.test.js test/vocab.test.js`, then `npm run test:paced -- test/groups-breed.test.js`
Expected: FAIL on both birth limits, the law count and the kind. The price test and the board test may pass already: the engine knows L16, and Task 1 did the rest. If the board test fails, stop and find out why before going on.

- [x] **Step 3: Limit births in `runWaves`**

Only with `breedRule === 'merge'`: a `create child` step is planned for one target, the living tree with the highest age, ties by lower `order`. Other steps of the same rule keep all targets. The old queue engine in `rules.js` stays as it is.

- [x] **Step 4: Update `vocab.js` and doc 12**

`ruleToSentence`: kind `cells` from soil only when **every** step goes to soil. New laws, the same text in both places:

- **L17** `Merged breeding (switch breedRule merge): one coin picks the body, which gives when, where, whom, life and its abilities. Shared abilities grow one step. Another ability joins at starting size if it can act, two at most. If neither happens, the main ability grows.`
- **L18** `With merged breeding, a birth takes one partner, the oldest target, and waking on a timer costs each woken tree one year after it acted.`

Say in doc 12 that L17 replaces L10 and L15 while the switch is on, and that it is a test, not part of the set.

- [x] **Step 5: Run and see them pass**

Run: the two commands of Step 2, then `npm run test:paced -- test/waves.test.js test/groups.test.js`
Expected: PASS, 0 overruns.

- [x] **Step 6: Commit** `feat(forestbloom-sim): one partner per birth and the laws of merged breeding`

---

### Task 4: The test script

**Files:**
- Modify: `experiments/tree-groups/breed-rule.mjs`
- Create: `experiments/tree-groups/breed-rule.test.mjs`

**Interfaces:**
- Consumes: `playJob({ set, bot, seed, breedRule }, pacer, seen)`, `abilitiesOf`, `abilityOf`.
- Produces: `node breed-rule.mjs age` and `node breed-rule.mjs merge`. Exports `sortOf(rule) → string` and `verdict(rows, bot) → { name, value, ok }[]`, five entries in the order of the table in Step 3.

- [x] **Step 1: Save today's report:** `node breed-rule.mjs > <scratchpad>/age-before.txt`. All 80 of its games are saved, so it plays nothing.

- [x] **Step 2: Write the failing tests in `breed-rule.test.mjs`**

- `sortOf` ignores sizes and distance: Oak and `M('Oak','Oak')` are one sort. Oak and Maple are two, and so are Oak and `M('Oak','Aspen')`.
- `verdict` on hand-made rows, two seeds per side: all five pass, then one test per rule where only that rule fails. Edges: exactly a third passes, equal chains pass, score exactly 1 passes, one more stopped game passes, two more fail.

Run: `npm run test:paced -- experiments/tree-groups/breed-rule.test.mjs`. Expected: FAIL, no such exports.

- [x] **Step 3: Change the script**

- The first argument picks the rule to compare with coins. Playing happens only when the file is run directly. `merge` saves to `evidence/merge-rule.jsonl` and plays its **own** coin games: the old ones were played with Willow in the set.
- Each row gets `planted`: bred trees counted once by tree id, by `sortOf`, when alive at a year's end. A `coins` job is `breedRule: 'coins'`.
- The report prints today's table for either rule, and the five verdicts for `merge`.
- Header comment, **written before the first game**, with these pass rules for both bots and the predictions below:

| | Pass | Compared over |
|---|---|---|
| 1 Chains | chains of 3 or more steps at least as many as with coins | seeds where both games ended normally |
| 2 Score | geometric mean against coins at least 1 | the same seeds |
| 3 Growth | base points per act of generation 3 and later above those of drawn trees, merge games | the same seeds |
| 4 Variety | the most planted sort is at most a third of all bred trees planted | all merge games |
| 5 Safety | at most one more game ended by the CPU limit than with coins | all games |

Predictions: 1 to 4 hold, since a child never loses its body's main ability and sizes only rise. 5 is the danger: waking and points together in Aspen's body.

- [x] **Step 4: Run the tests, then compare the old report**

Run: the test command of Step 2, then `node breed-rule.mjs age > <scratchpad>/age-after.txt`
Expected: tests PASS. The two reports are the same except for the CPU line.

- [x] **Step 5: Commit** `feat(forestbloom-sim): test script for the merge rule`

---

### Task 5: Play, report, hand over

**Files:**
- Create: `experiments/tree-groups/evidence/merge-rule.jsonl` (by the script)
- Modify: `experiments/tree-groups/REPORT.md`, the design's status line, `../../memory/2026-12-25-forest-bloom-tree-groups-session.md`

- [x] **Step 1: Full test suite before playing,** one command after another: `test/run.test.js`. `test/groups-breed.test.js`. The other 22 files of `test/` in three parts. The two test files in `experiments/tree-groups/` that this plan touches.
Expected: 0 failures, 0 overruns except the known one of `run.test.js`. Write down the counts.

- [x] **Step 2: Play the 80 games:** `node breed-rule.mjs merge`, in the background, nothing beside it. A game ends at 15 seconds of CPU, so all 80 need at most 20 minutes of CPU, about 40 minutes at half speed. A stopped run continues where it ended.

- [x] **Step 3: Check the evidence:** 80 different rows, 40 per rule, `overruns` read from the CPU line. Replay two merge games and compare the score with the saved row.

- [x] **Step 4: Write the report section** "Merged abilities, tested": the five verdicts per bot, the table, which predictions were wrong, and what the bots cannot show (they never choose who stands beside whom). Say when a pass is within luck. A failed rule is reported as failed, with the switch left off.

- [x] **Step 5: Update the design's status and the session memory,** then commit `feat(forestbloom-sim): test merged abilities`

- [ ] **Step 6: Owner gate.** Show the result and ask whether `merge` goes into the set. Do not change the default, start the recipes or touch the pixel page before the answer.
