# Forest_Bloom Tree Groups (Simulator) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task by task. Do not use superpowers:subagent-driven-development (project rule). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The simulator can play the 14 trees whose group is their job, and a small balance run shows where the first numbers are wrong.

**Architecture:** A new tree set `groups` sits beside `classic` and `reaction`. One new file, `src/groups.js`, reads a rule's group and says whether the rule can act. Breeding, targeting and dead trees ask it only when the new set is in use, so old games stay identical.

**Tech Stack:** Node 24.12, ES modules, `node:test`. No new dependency.

**Spec:** [design](../design/2026-12-25-forest-bloom-tree-groups.md), approved 2026-12-25.

**Scope:** design sections 4 to 6, 8 and 9 (steps 1 to 3). The pixel page (section 7, step 4) gets its own plan after the balance run, because trees and numbers may still change.

## Global Constraints

- Paths are from `prototypes/forestbloom-sim/`, except those starting with `docs/`, `memory/` or `.cursor/` (from the repo root).
- Branch `feat/forestbloom-tree-groups` from `bed915a`. One commit per task. No push, no merge.
- [CPU budget](../../../memory/2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first): one worker, target 50% of one logical processor, pause at 70% over one second. **Tests count too.** Never run two of these commands at once. On an owner heat warning, stop and wait.
- `classic` and `reaction` sets, their tests and saved results do not change.
- Never change an expected value to make a test pass. Only exception: the word and law counts named in Task 4.
- Source files have CRLF line ends in the working copy. Scripted multi-line replacements must handle that and fail loudly.
- Every number in the 14 trees comes from design section 4.

## Review Focus

1. **Children of children:** a hybrid of hybrids still has one group, the right one, and can act. Test: Task 3 `three generations`.
2. **Old games change by accident.** Test: Task 1 `old set games are unchanged`, rerun in every task.
3. **Rowan and Cypress react to the same death:** both must score, whoever is asked first. Test: Task 2 `Fig, Cypress and Rowan`.
4. **Maple with nothing beside it, or two trees of one group with equal age:** 0 points, or exactly one of the two counts. Test: Task 2 `Maple`.
5. **Balance run stopped halfway** (heat warning, closed window): finished games are kept and not played again. Test: Task 5 `resume`.

## Flow

Current:

```mermaid
flowchart LR
  A["Parents"] --> B["breed.js"]
  B -->|own coin flip| T["Tags"]
  B -->|own coin flip| D["Does part"]
  T --> P["Problem: tags and job disagree in a third of children"]
  D --> P
```

Target, only for the set `groups`:

```mermaid
flowchart LR
  A["Parents"] --> B["breed.js mixes the rule"]
  B --> C{"canAct"}
  C -->|no| J["Whole rule of the job parent"]
  C -->|yes| G["groupOf"]
  J --> G
  G --> T["One tag"]
  T --> S["rules.js: filters, one per group"]
  T --> L["season.js: blight, years lived"]
```

## Already tried

A throwaway build in a temporary folder gave these facts. The tests below hold the same values.

- Old tests: all pass except the two that count 23 words. Six old-set games gave the same points and births as before.
- `canAct` against a board check that does not use it: 1,568 different mixes, 416 rejected, no disagreement.
- About 6% of children of two different plain trees need L15 (186 of 2,912 possible mixes).
- One game costs about 0.03 to 0.15 s of processor time. The `scorer` bot costs 2 to 3 s.

---

### Task 1: The 14 trees and their groups

**Files:**
- Create: `src/groups.js`, `paced.mjs`, `test/groups.test.js`
- Modify: `src/presets.js`, `src/board.js:13` (pool), `package.json`

**Interfaces:**
- Produces: `GROUPS: string[]`, `grouped(cfg): boolean`, `groupOf(rule): string`, `canAct(rule): boolean` in `src/groups.js`; `GROUP_PRESETS: Genome[]` in `src/presets.js`; `cfg.presetSet === 'groups'`; `npm run test:paced -- <files>`; `pace()` from `paced.mjs`.

- [x] **Step 1: Create the branch and commit the design, this plan and the memory note**

`git switch -c feat/forestbloom-tree-groups`, then commit those three files: `docs(forest-bloom): design and plan for tree groups`.

- [x] **Step 2: Paced test runner**

`paced.mjs` sets its own process to below-normal priority (`os.setPriority`), makes a pacer from `./experiments/dead-paths/pass-1/pacer.mjs`, calls `tick()` in a global `afterEach`, and in a global `after` calls `finish()` and prints `CPU <report as JSON>`. It exports `pace(): Promise<void>`, the same `tick()`, for long loops inside one test. Script in `package.json`:

```json
"test:paced": "node --test --test-isolation=none --import ./paced.mjs"
```

Run: `npm run test:paced -- test/breed.test.js test/presets.test.js`
Expected: all pass, one `CPU` line, `avgOneCpu` at most 0.5.

- [x] **Step 3: Write the failing tests in `test/groups.test.js`**

```js
test('14 trees, group read from the job', () => {
  const by = Object.fromEntries(GROUPS.map((g) => [g, GROUP_PRESETS.filter((p) => p.tags.join() === g).map((p) => p.name)]));
  assert.deepEqual(by, {
    broadleaf: ['Oak', 'Hawthorn', 'Maple'], conifer: ['Yew', 'Sequoia', 'Cypress'],
    flowering: ['Linden', 'Rowan', 'Strangler Fig'], pioneer: ['Birch', 'Aspen', 'Willow', 'Alder', 'Elder'] });
});
test('unchanged trees keep their rule', () => {
  for (const n of ['Birch', 'Aspen', 'Linden', 'Rowan', 'Willow', 'Alder', 'Elder'])
    assert.deepEqual(G(n).rules, REACTION_PRESETS.find((p) => p.name === n).rules, n);
});
test('new and changed rules', () => {
  const add = (amount) => [{ verb: 'add', amount }], age = (times) => ({ read: 'target age', times });
  assert.deepEqual(G('Oak').rules, [{ when: { every: 2 }, reach: { range: 1 }, filter: { tags: ['pioneer'] }, do: add(20) }]);
  assert.deepEqual(G('Hawthorn').rules, [{ when: { on: 'activate' }, reach: { range: 1 }, filter: { tags: ['flowering'] }, do: add(20) }]);
  assert.deepEqual(G('Maple').rules, [{ when: { every: 2 }, reach: { range: 1 }, pick: 'per group', do: add(30) }]);
  assert.deepEqual(G('Yew').rules, [{ when: { every: 1 }, reach: { range: 2, shape: 'cross' }, do: add(age(3)) }]);
  assert.deepEqual(G('Sequoia').rules, [{ when: { every: 2 }, reach: { range: 0 }, do: add(age(10)) }]);
  assert.deepEqual(G('Cypress').rules, [{ when: { on: 'death' }, reach: { range: 1 }, filter: { tags: ['deadwood'] }, do: add(age(3)) }]);
  assert.deepEqual(G('Strangler Fig').rules, [{ when: { every: 2 }, reach: { range: 1 }, filter: { tags: ['broadleaf', 'conifer'] }, pick: 1,
    do: [{ verb: 'change', op: 'remove' }, ...add(age(10))] }]);
  assert.deepEqual(['Maple', 'Sequoia', 'Cypress'].map((n) => [G(n).lifespan, G(n).breedAge, G(n).breedCooldown]), [[10, 5, 3], [12, 6, 3], [12, 6, 3]]);
});
test('the set is a choice', () => {
  assert.equal(makeState(1, { ...CONFIG, presetSet: 'groups' }).pool.length, 14);
  assert.equal(makeState(1, { ...CONFIG, presetSet: 'reaction' }).pool.length, 11);
});
test('old set games are unchanged', () => {
  const cfg = { ...ECONOMY_CFG, scoring: 'd', snagRot: 2, boardSize: 8 };
  const r = (bot) => { const x = runEconomyGame(1, cfg, BOTS[bot]); return [x.finalVitality, x.births, x.hybridsPlanted]; };
  assert.deepEqual(r('farmer'), [150054.4140625, 92, 0]);
  assert.deepEqual(r('network'), [12947.5, 103, 50]);
});
```

`G(name)` returns a copy of that tree from `GROUP_PRESETS`. The two old-set results were taken from the untouched code at `bed915a`.

Run: `npm run test:paced -- test/groups.test.js`. Expected: FAIL, `groups.js` not found.

- [x] **Step 4: `src/groups.js`**

`groupOf` reads only `rule.do[0]`: `change` is flowering; `add` to Vitality is broadleaf with a fixed number and conifer with a read amount; everything else is pioneer. `canAct` needs this exact logic:

```js
export function canAct(rule) {
  const d = rule.do[0], tags = rule.filter?.tags, dead = !!tags?.includes('deadwood');
  const self = !rule.reach.roots && reachParts(rule.reach).every((p) => p.range === 0);
  if (dead && (self || rule.reach.roots || !(d.verb === 'add' || d.op === 'remove'))) return false; // only clearing or counting works on dead trees, roots never hold one
  if (!self) return true;
  if (d.verb !== 'add' || ['neighbor planted', 'death', 'remove'].includes(rule.when.on)) return false; // cannot wake, breed with or kill itself, and hears only its own cell
  return !tags || tags.includes(groupOf(rule));
}
```

- [x] **Step 5: `GROUP_PRESETS`** in the order of `REACTION_PRESETS`, then Maple, Sequoia, Cypress. `tags` is always `[groupOf(rules[0])]`, never typed. Lives, breeding age and rest of the 11 old trees come from `REACTION_PRESETS`. Pool choice in `makeState`.

- [x] **Step 6: Run** `npm run test:paced -- test/groups.test.js test/presets.test.js test/reaction-presets.test.js`. Expected: PASS.

- [x] **Step 7: Commit** `feat(forestbloom-sim): 14 trees grouped by their job`

---

### Task 2: One per group, and years a dead tree lived

**Files:**
- Modify: `src/rules.js` (`selectTargets`), `src/season.js` (`killTree`, the blight step in `ageAndBlight`), `src/waves.js` (`rawAmount`)
- Test: `test/groups.test.js`

**Interfaces:**
- Consumes: `grouped(cfg)`, `GROUP_PRESETS`.
- Produces: `rule.pick === 'per group'`; `snag.lived: number`, only in the set `groups`. `{ read: 'target age' }` means the years lived when the target is a dead tree.

- [x] **Step 1: Write the failing tests**

Helper: `board(list)` makes a 6×6 board with `{ chainMode: 'waves', scoring: 'd', seasonMode: 'multi', presetSet: 'groups', mutationChance: 0 }` and seed 1. A list entry is `[name, x, y, age = 0, due = false]`. The countdown is 1 when due, else 9. `year(list)` runs `endSeason` and returns the state.

| Test | Board | Expect |
|---|---|---|
| `Maple` picks | Maple (2,2) due, Aspen (1,1) age 1, Alder (2,1) age 3, Oak (3,1) age 2, Sequoia (1,2) age 4, Rowan (1,3) age 1 | targets Alder, Oak, Sequoia, Rowan; Vitality 120 |
| `Maple` tie | Maple (2,2) due, Alder (3,3) age 2, Aspen (1,1) age 2 | target Alder only, planted first; Vitality 30 |
| `Maple` alone | Maple (2,2) due | Vitality 0 |
| `Sequoia` | Sequoia (2,2) age 7, due | Vitality 70 |
| `Yew` | Yew (2,2) age 1 due, Oak (4,2) age 5, Oak (3,3) age 5 | Vitality 15, the diagonal Oak does not count |
| `Fig and Cypress` | Fig (2,2) due, Sequoia (3,2) age 6, Cypress (4,2) | Vitality 78 (60 + 18), dead tree at (3,2) with `lived` 6 |
| `Fig, Cypress and Rowan` | the same plus Rowan (3,3) | Vitality 98 (60 + 18 + 20), cell (3,2) empty |
| `old age` | Oak (2,2) age 11, Cypress (3,2) | Vitality 36, `lived` 12 |
| `Figs spare each other` | Fig (2,2) age 3 due, Fig (3,2) age 3 due, Birch (3,3) | 3 trees left |
| `blight stays in its group` | Fig (2,2) due, Oak (3,2) age 3, Maple (4,2) age 3, Birch (4,3) | left alive: Fig, Birch; Vitality 30 |
| `Hawthorn and Oak` | Aspen (1,1), Hawthorn (2,1), Linden (3,1), Rowan (3,2), Oak (0,1), then `placeStep` Willow at (0,0) | gained 80: Oak 40, Hawthorn 40 |
| `old set stores nothing new` | old Oak age 11 in the set `reaction` | dead tree has no `lived` field |

- [x] **Step 2: Run** `npm run test:paced -- test/groups.test.js`. Expected: the `Maple`, `Cypress` and `old age` rows FAIL.

- [x] **Step 3: Implement**

`selectTargets`: for `'per group'` keep, for each `tree.genome.tags[0]`, the cell with the oldest tree. Equal age: lower `order`. Result stays in cell order. No random draw.
`season.js`: both places that make a dead tree add `lived: tree.age` when `grouped(state.cfg)`.
`rawAmount`: age is `cell.tree?.age ?? cell.snag?.lived ?? 0`.

- [x] **Step 4: Run** `npm run test:paced -- test/groups.test.js test/rules.test.js test/season.test.js test/waves.test.js test/triggers.test.js`. Expected: PASS.

- [x] **Step 5: Commit** `feat(forestbloom-sim): one per group and years lived`

---

### Task 3: Breeding laws L14 and L15

**Files:**
- Modify: `src/breed.js`
- Create: `test/groups-breed.test.js`

**Interfaces:**
- Consumes: `grouped`, `groupOf`, `canAct`, `pace`. The two long tests call `await pace()` once per rule or per pair, else they break the CPU budget. They take about 10 s in all.
- Produces: `breed(a, b, rng, cfg)` and `mutate(genome, rng, cfg)`, same signatures.

- [x] **Step 1: Write the failing tests**

```js
test('three generations', () => { // 12 rounds over all 14 x 14 pairs, every third partner drawn from earlier children, mutationChance 0 and then 1
  assert.deepEqual(child.tags, [groupOf(child.rules[0])]);
  assert.ok(canAct(child.rules[0]));
  assert.ok(acts(child.rules[0]));      // run once per different rule
  assert.deepEqual(validateSentence(genomeToSentences(child)[0]).errors, []);
});
test('canAct agrees with the board', () => {
  assert.equal(mixes.length, 1568);
  assert.equal(mixes.filter((r) => !canAct(r)).length, 416);
  assert.deepEqual(mixes.filter((r) => canAct(r) !== acts(r)), []);
});
test('a useless mix copies its job parent', () => { // Birch x Sequoia and Birch x Rowan, 200 seeds each, mutationChance 0
  // whenever do is Birch's, the whole rule deep-equals Birch's rule
});
test('mutation steps', () => { // Oak and Maple, 500 single mutations of a fresh copy each
  // add amounts seen: Oak {10, 20, 30}, Maple {20, 30}; tags never change
});
```

`mixes`: every combination of does, when, reach and (filter with pick) taken from the 14 rules, with the aura repair of `breed` (does is boost or modify exactly when the time is `always`, else the time of the does tree), without duplicates by JSON.

`acts(rule)` must not use `canAct`. It plays the rule on a board and looks for a change:

- 5×5 board, the tree in the middle, age 5. For each of 14 turns, fill the other cells in reading order: a dead tree (`lived` 6) where `(x + 2y) % 5 === 0`, else the next of the 14 kinds, starting at kind number `turn`, age 5. Seed is `turn + 1`.
- `always`: remove the middle tree. It acts if any other tree's `multiplier` or `effectiveN` changes.
- Else all other trees sleep (`asleep = true`). Timer rules start by `runWaves(s, [{ tree, i: 0 }])`, `activate` by an event on the tree, all others by an event at (1,1), (3,2) or (2,2). At (2,2) only `birth` counts.
- It acts if soil, trees, dead trees, births or Vitality change, or if it wakes another tree that has a timer or `on activate`.
- Breeding with itself or killing itself does not count.

Expected-value reasoning: 1,568 and 416 were measured with this check on the trial build. They depend only on the 14 rules.

- [x] **Step 2: Run** `npm run test:paced -- test/groups-breed.test.js`. Expected: `canAct agrees` PASS, the others FAIL.

- [x] **Step 3: Implement in `breed`, only when `grouped(cfg)`**

1. After the rule is mixed: if it cannot act, use a copy of the whole rule of the parent that gave `do`.
2. `tags = [groupOf(rule)]`, with no coin flip for tags.
3. After a mutation: if the result cannot act, keep the child as it was.

In `mutate`, only when `grouped(cfg)`: `tags` is not a part that can change, and the steps for `add` are `[10, 20, 30]`. `MUTATION_LISTS` itself stays.

- [x] **Step 4: Run** `npm run test:paced -- test/groups-breed.test.js test/groups.test.js test/breed.test.js test/boardbreed.test.js test/tg6-forced-pick.test.js`. Expected: PASS.

- [x] **Step 5: Commit** `feat(forestbloom-sim): group follows the job, every child can act`

---

### Task 4: Vocabulary, 23 to 24 words

**Files:**
- Modify: `src/vocab.js`, `test/vocab.test.js`, `docs/explorations/forest-bloom-word-game/12-vocabulary-grammar.md`, `docs/explorations/forest-bloom-word-game/README.md`

**Interfaces:**
- Produces: `WORDS` entry `FBW-25`; sentence select `{ onePer: 'group', by: 'oldest' }`; read value `target.lived`; laws `L14`, `L15`.

- [ ] **Step 1: Change and add tests in `test/vocab.test.js`**

Allowed count changes: words 23 to 24 (two asserts and the title), laws 13 to 15 (two asserts and the titles). `FBW-25` joins the list of new words. The "every word is used" test also reads `GROUP_PRESETS`, with `'FBW-25': all.some((s) => s.select?.onePer)`. New:

```js
test('group set sentences', () => {
  const by = (n) => genomeToSentences(GROUP_PRESETS.find((g) => g.name === n))[0];
  for (const g of GROUP_PRESETS) assert.deepEqual(validateSentence(genomeToSentences(g)[0]).errors, [], g.name);
  assert.deepEqual(by('Maple').select, { onePer: 'group', by: 'oldest' });
  assert.deepEqual(by('Sequoia').reach, { range: 0 });
  assert.equal(by('Cypress').kind, 'snags');
  assert.deepEqual(by('Cypress').do[0].amount, { read: 'target.lived', times: 3 });
  assert.equal(validateSentence({ ...oak, select: { onePer: 'tree', by: 'oldest' } }).ok, false);
  assert.equal(validateSentence({ ...oak, select: { onePer: 'group', pick: 1, by: 'oldest' } }).ok, false);
});
```

Run: `npm run test:paced -- test/vocab.test.js`. Expected: FAIL on the counts and on `group set sentences`.

- [ ] **Step 2: Implement in `src/vocab.js`** with these texts:

- `FBW-25`, word `one per group`, slot `SELECT`, status `new`, meaning `keeps one target from each group, the oldest`.
- L14: `The group follows the job: it is read from the first step of a tree's sentence, never inherited on its own, never mutated.`
- L15: `Every child can act: a mix that can never change anything becomes the whole sentence of the parent that gave its job.`

- [ ] **Step 3: Doc 12 and README.** Doc 12: section 3 title and table (24 words), `one per group` in the SELECT row of section 2, `years lived` in the FBW-15 row, a table "Trees, group set (2026-12-25)" with the 14 sentences in section 4, L14 and L15 in section 5. One line says L14 and L15 hold for the set `groups` only. README: 24 words, laws L1 to L15.

The explainer page shows words and laws from `vocab.js`, but it is not rebuilt here. Its saved HTML still says 23.

- [ ] **Step 4: Run** `npm run test:paced -- test/vocab.test.js test/groups.test.js test/groups-breed.test.js`. Expected: PASS.

- [ ] **Step 5: Commit** `feat(forest-bloom): vocabulary 24 words, laws L14 and L15`

---

### Task 5: Balance script

**Files:**
- Create: `experiments/tree-groups/balance.mjs`, `experiments/tree-groups/balance.test.mjs`

**Interfaces:**
- Produces: `PARTS: { [part]: Job[] }`, `keyOf(job): string`, `playJob(job, pacer): Promise<Row>`, `runPart(part, file, pacer)`, `summary(rows): string`. Command: `node balance.mjs <part>` and `node balance.mjs report`. Rows go to `evidence/<part>.jsonl`.

**Setup of every game:** 8×8 board, 80 seasons, Shape D, dead trees stand one year (`snagRot` 2, as on the pixel page), lives ×1. The old set uses the agreed cross for Yew.

| Part | Games | About |
|---|---|---|
| `bots-old`, `bots-new` | farmer, network, spreader, saver × seeds 1 to 20 = 80 each | 10 s each |
| `scorer-old`, `scorer-new` | scorer × seeds 1 to 8 = 8 each | 1 min each |
| `mute-trees` | farmer, one of 14 trees silent × seeds 1 to 20 = 280 | 1 min |
| `mute-groups` | farmer, one of 4 groups silent × seeds 1 to 20 = 80 | 30 s |
| `mute-fig` | scorer, Fig silent × seeds 1 to 8 = 8 | 1 min |

**544 games, about 5 minutes in all**, one part after the other. The parts run in turn, not side by side, because of the CPU budget.

A **silent** tree keeps its body, group and place in the draw, but its rule never fires (`when: { on: 'never' }`). So the hands stay the same and only the rule is missing. Farmer and scorer plant no hybrids, so silent rules do not spread.

- [ ] **Step 1: Write the failing tests**

- `counts`: job numbers per part as in the table, 544 in all, all keys different.
- `silent`: with Sequoia silent, Sequoia makes 0 points in a farmer game, and the first hand equals the first hand of the full game with that seed.
- `shares`: the points per kind (`base * own` summed over all fires, hybrids as one kind) add up to final Vitality within 1e-6 relative.
- `resume`: run a two-job part, then again with the same file: no game is played, the file is unchanged. With the last line cut in half, only that game is played again.
- `flags`: hand-made rows give each warning below once, and rows inside the limits give none.

Run: `node --test --test-isolation=none --import ../../paced.mjs balance.test.mjs` from `experiments/tree-groups/`. Expected: FAIL, module not found.

- [ ] **Step 2: Implement.** `await pacer.tick()` before the bot, after the bot and after `endSeason` of each season. Clear `chainLog` and `log` every season, and shorten hybrid names over 40 letters, as `playGame` in `experiments/tree-generation/roster.mjs` does. A game over 15 s of processor time is stopped, saved as `stopped: true` and listed in the report. One line is appended per finished game. Each part ends by printing the pacer report.

`report` prints Markdown: per set and bot the median, lowest and highest Vitality and the three kinds with the largest share; per silent tree or group the median of silent / full by seed, and in how many seeds silent was better. Warnings, from design section 9:

| Warning | When |
|---|---|
| One tree dominates | a kind has a median share over 50% for a bot |
| Tree harms its owner | silent / full is 2 or more |
| Group does nothing | silent / full is between 0.95 and 1.05 |
| Group always harms | silent is better in every seed |
| Rowan against Cypress is one-sided | one is better silent in 18 or more of 20 seeds, the other in 2 or fewer |

- [ ] **Step 3: Run the tests again.** Expected: PASS.

- [ ] **Step 4: Commit** `feat(forestbloom-sim): balance script for the group set`

---

### Task 6: Run, report, hand over

**Files:**
- Create: `experiments/tree-groups/REPORT.md`, `experiments/tree-groups/evidence/*.jsonl`
- Modify: `memory/2026-12-20-forest-bloom-dead-paths-session.md`, `CLAUDE.md` (one entry), design status line

- [ ] **Step 1: Run the seven parts one by one.** The owner's approval of this plan covers these 544 games and nothing more. After each part check `peak1sMsUpperBound` under 700 and no overrun. A second overrun stops the run: report it, do not restart.

- [ ] **Step 2: Write `REPORT.md`.** Tables from `report`, every warning in plain words, what the run cannot show: bots are not players, eight scorer seeds are only a hint, numbers are first guesses. Propose number changes. **Do not apply them.**

- [ ] **Step 3: Whole test set once:** `npm run test:paced -- "test/*.test.js"`. Expected: all pass, about 12 s. One old test, `same seed, same result` in `test/run.test.js`, plays a whole game without a pause and burns about 4.7 s at once, so exactly one overrun is known and expected. Any other overrun is not.

- [ ] **Step 4: The pixel page's sources still agree with the simulator.** From `prototypes/keycap-flat`, one after the other: `node hand-check.mjs`, `node genes-check.mjs`. Expected: both OK. The page is not rebuilt.

- [ ] **Step 5: Update memory.** One new dated session file for this work, linked from `CLAUDE.md` and from the old "Resume here" line.

- [ ] **Step 6: Commit** `docs(forest-bloom): balance results for tree groups`, then tell the owner the findings and ask which numbers to change.
