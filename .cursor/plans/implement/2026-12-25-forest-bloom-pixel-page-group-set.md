# The Pixel Page Plays the Group Set: Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans, inline, task by task, with superpowers:test-driven-development. Approved on 2026-12-25. Tasks 0 to 8 done. Task 9: checks and notes done, one fix open (birth time), see the [session note](../../../memory/2026-12-25-forest-bloom-tree-groups-session.md#resume-here-last-session-of-2026-12-25). Steps use checkbox (`- [ ]`) syntax.

**Goal:** `breach-trees.html` plays the simulator's group set as it stands: 14 trees, own life per tree, strangling, Walnut's price, merged breeding, clear and birth, soil without a ceiling.

**Architecture:** A new bridge `src/forest.js` keeps the simulator's own genome in every card and cell, and reports years taken, seeds and dead trees beside the points. `src/words.js` says what a tree does. The page, tally, cards and drawings read only these two. `true-rules.js`, `scoring.js` and `genes.js` stay untouched for the grove demo.

**Tech Stack:** Plain JavaScript, canvas, three.js for the 3D view, esbuild (`build.mjs`), Node `assert` checks, puppeteer-core with Chrome.

**Spec:** [design](../design/2026-12-25-forest-bloom-pixel-page-group-set.md)

## Global Constraints

- CPU: [budget](../../../memory/2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first). One check at a time, **one browser check at a time**, nothing in parallel.
- `prototypes/forestbloom-sim` is not changed. If the page seems to need a change there, stop and ask the owner.
- One meaning per color: gold points, orange boost, light blue wake, blue soil, pink heart birth, orange-red vines strangling, purple Walnut's price.
- All nine score looks, three card ways, three hybrid looks and Flat / 3D / 3D flat stay. Flat loads first.
- All sprites are drawn in code. Board pixels scale by whole numbers.
- Every new mark works in Flat, 3D and 3D flat, and with reduced motion (end state only).
- Board 6 × 6. Texts on the page in plain English.
- Paths below start at `prototypes/keycap-flat/`. Branch `feat/forestbloom-tree-groups`, local commits, no push.
- Build: `node build.mjs src/breach.js src/breach-page.html ../../docs/explorations/forest-bloom-word-game/breach-trees.html`

## Review Focus

- A game played over the page's plain cells must equal one unbroken simulator game: order of planting, years lost, waits and rests survive each turn and each undo (Task 1).
- A tree woken while planting pays Walnut's price then, not at year end, so a stump can be made in the middle of a year and stands one year longer (Task 1).
- A tree loses years twice in one turn, by Fig and by birth: both losses are shown, once each (Tasks 1 and 5).
- A score of 7 digits and a year with 23 seeds (Task 8).
- Undo or skip in the middle of the new pictures leaves no strip, ghost or heart behind (Tasks 5 and 7).

## Files

| File | Change |
|---|---|
| `src/forest.js` | New. Bridge to the simulator, first board |
| `src/words.js` | New. Signs, sentence, arrows |
| `forest-check.mjs`, `words-check.mjs` | New, rules only |
| `src/tally.js`, `hand.js`, `scene.js`, `icons.js` | Read the new cells |
| `src/pixel-trees.js`, `trees3d.js` | 14 trees, group colors, stages by own life, new hybrid looks, stumps |
| `src/land.js` | 7 shades |
| `src/life.js` | Squeeze and let go, melting renamed |
| `src/cards.js`, `faces.js` | Two abilities, numbers, life strip, arrows |
| `src/breach.js`, `breach-page.html` | Play, pictures, New game |
| `tally-check`, `hand-check`, `breach-check`, `cards-check`, `life-check`, `view-check` `.mjs` | New values |
| `genes-check.mjs` | Removed: it checks hybrids of the old set on this page. The browser checks take their first board from `START` instead of `scoring-check`. `scoring-check` and `grove-check` keep covering the grove demo |

---

### Task 0: Where it stands

- [x] Run `scoring-check`, `genes-check`, `hand-check`, `tally-check` with `node`. Expected: all OK (they were on 2026-12-25).
- [x] Build into the scratchpad, not into `docs`. Run `breach-check`, `cards-check`, `life-check`, `view-check`, `grove-check` against it with `PAGE=`, one after the other. Write down which pass. A failure here is older than this plan: note it, do not repair it silently.

### Task 1: The bridge

**Files:** Create `src/forest.js`, `forest-check.mjs`.

**Interfaces (produces):**
```js
N = 6; CFG = {...CONFIG, boardSize:N, chainMode:'waves', presetSet:'groups', scoring:'d', snagRot:2, lifeScale:1}
KINDS                       // GROUP_PRESETS, index = kind
// card {s, gift, genome}   s = kind of the body, gift = kind that gave the joined ability or null
// cell {...card, age, worn, wait, rest, order}   stump {dead:true, s, gift, genome, lived, stood}
pure(s) -> card
cardOf(genome, a, b) -> card             // a, b = parent cards. s from the genome's name, or a.s without one
childrenOf(a, b) -> card[]               // one or two, no luck: mergeTrees both ways round
lifeLeft(cell) -> number                 // lifespan - worn - age, may have a part
plant(board, soil, i, card, seed), year(board, soil, seed) -> {steps, gained}
// step {board, soil, gained, fires, deaths, paid, births, cleared}
//   fire   {i, wave, base, own, value, by, parts, toll, from:[{i,n}]}   n = points of that target before the multiplier, only n > 0
//   deaths [{i, how:'kill'|'toll'|'age', by:[i], add}]
//   paid   [{i, by, years, why:'strangle'|'toll'|'birth'}]              deadly ones too. by = i itself for a birth
//   births [{by:[i,j], from:[card,card], card, forced, back}]           back = clear and birth, j = the stump
//   cleared [{i, by}]
reachOf(board, i) -> {covered, hit, edges, depth}
pairs(board, soil, seed) -> [[i,j]]      // who breeds at the next year end if nothing is planted
START = {board, soil}
```
`plant` and `year` follow `placeStep` and `endSeason` of `economy.js`. Trees are placed in the order of `order`; a planted tree gets the highest + 1. `reachOf().hit` comes from the simulator's `selectTargets`, minus targets where the ability changes nothing (waking a tree without timer and without `activate`, boosting one that neither scores nor wakes).

`START`, letters a to n = kinds 0 to 13, row by row, `order` = cell index, cell 2 = `{dead:true, s:3, lived:6, stood:1}`:
```
al.ehh aad.mh .dn..i bb.g.. bfjlg. .c.kk.      ages  34.345 203.75 .35..3 11.6.. 24241. .4.33.
soil  0,1,1,2,2,2, 0,0,1,1,2,2, 0,1,1,1,1,2, 1,1,2,1,0,1, 1,2,2,1,0,0, 2,2,1,1,0,0
```

- [x] **Step 1: Failing tests** in `forest-check.mjs`. Dry ground, seed 1, unless said. All values were read from the simulator on 2026-12-25.

| Test | Board | Expect |
|---|---|---|
| Strangle | 14 Fig age 1, 15 Oak age 3 | gained 30, `paid` `[{i:15,by:14,years:2,why:'strangle'}]`, no death, 15 has age 4 and worn 2 |
| Last years | 14 Fig age 1, 15 Oak age 8 worn 2 wait 2 | 80, `deaths` `[{i:15,how:'kill',by:[14],add:80}]`, stump `s:0 lived:8`, soil 8 |
| Walnut | 14 Walnut age 1, 15 Sequoia age 4 wait 2, soil 2 under it | 60, second fire `from [{i:15,n:40}]`, `toll 1`, parts one `dirt` of .5, 15 worn 1 |
| Woken in the last year | 14 Walnut age 1, 15 Oak age 11 wait 2 | 20, `deaths` `how:'toll' by:[14] add:0`, stump lived 11, soil 11 |
| Linden, Cypress | 14 Linden age 1, 15 Cypress age 4, 20 Oak age 2 | 9, one forced birth by `[14,15]`, `paid` .8 and 1.2 for `birth`, both rest 3 |
| Grown side by side | 14 Oak age 6 wait 2, 15 Maple age 7 wait 2, 20 Cypress age 3 | step 1 gained 0 and a birth by `[15,14]`, step 2 gained 45, worn 1.2 and 1 |
| Clear and birth | 13 Cypress age 2, 14 `cardOf(mergeTrees(Rowan, Linden))` age 2, 15 stump of Oak lived 7 stood 1, 20 Sequoia age 11 wait 2 | step 2: 9, `cleared [{i:20,by:14}]`, birth `by [14,20] back`, card = `pure(12)`, 14 worn 1, cells 15 and 20 free |
| Yew's cross | 14 Yew age 3 on soil 1, 16 Sequoia age 7 wait 2, 2 Birch age 0, 8 Hawthorn age 2 | 33.75, `from [{i:8,n:6},{i:16,n:21}]` |
| Maple | 14 Maple, 15 Oak, 13 Birch, 8 Aspen age 1, 20 Yew age 0 wait 1, 21 Hawthorn age 4 | 182 in all, Maple counts 8, 20, 21, own 1.5, value 135 |
| First board | `plant(START, 32, Birch)` | 2340.9375, 19 fires, waves 1, 17, 1, two births |
| | `year(START)` | 586.375, births by `[8,14] [13,14] [25,31]`, all 14 kinds on the board |

- [x] **Step 2: More failing tests**
  - `childrenOf(Rowan, Linden)`: `s:4 gift:3` with clear and birth, `s:3 gift:4` with birth and points 10. `childrenOf(Oak, Birch)`: Oak alone and Birch alone, both `gift:null`. `childrenOf(Oak, Oak)`: one card.
  - `gift` goes on: a child whose ability came from a grandparent names that grandparent.
  - `reachOf`: Sequoia hits its own cell; Fig hits only the oldest host; Maple one cell per group; Aspen follows roots and hits only trees that can wake; a tree on dead wood hits stumps only.
  - `pairs(START.board, START.soil, 1)` has `[25,31]`, and equals the births of `year` with the same seed.
  - A planted Aspen neighbor wakes a Walnut, Walnut wakes a tree in its last year: the stump has `stood:0`, and is still there after one `year`, gone after two.
  - Inputs are never changed (compare `JSON.stringify` before and after).
- [x] **Step 3: Failing test against the simulator.** 60 random boards with bred trees of three generations, random `worn`, `rest`, soil: `plant` equals `placeStep`, `year` equals `endSeason`, cell by cell (age, worn, cooldown, countdown, soil, `snag.lived`), and the same children. Then 10 games of 10 years, one planting a year: through page cells and in one unbroken state whose `rng` is set anew to the page's seed before each call. Same boards and points at every step.
- [x] **Step 4:** `node forest-check.mjs`. Expected: fails, no `src/forest.js`.
- [x] **Step 5: Write `src/forest.js`.** `paid` and `deaths` come from the run's log entries (`toll`, `died`, `kills`, targets of a `lifespan` step) and from `worn` before and after for births; `back` births from `born` entries with `partner: null`, their stump = the longest-lived cleared target.
- [x] **Step 6:** Run again. Expected: `Forest: ... OK`, under 3 seconds. Commit.

### Task 2: What a tree says

**Files:** Create `src/words.js`, `words-check.mjs`. Modify `src/icons.js`.

**Interfaces:** Consumes Task 1. Produces:
```js
ruleOf(c); groupOf(c)                    // 'broadleaf' | 'conifer' | 'flowering' | 'pioneer'
signsOf(c) -> string[]                   // one per ability: points boost wake child feed strangle clear hurry
sizesOf(c) -> string[]                   // the number of each ability: '20', '×10', '+0.5', '1', ''
drift(c) -> {life, range, abilities:[]}  // each -1, 0 or 1, against the drawn tree, or against mergeTrees of the two drawn kinds
sentence(c) -> string
ICON: + strangle, clear, hurry, - kill, speed      TREE: + pioneer (silver)
```

- [x] **Step 1: Failing tests.** Signs by kind 0 to 13: `points`, `boost`, `wake`, `child`, `clear points`, `hurry`, `strangle points`, `points`, `feed`, `wake`, `points`, `points`, `points`, `points`. Every sign has a drawing in `ICON`. Drawn trees have no arrow; Oak with life 10 gives `life:-1`; Rowan's body with Linden gives no arrow. Sentences, exact:

| Kind | Sentence |
|---|---|
| Oak | scores 20 for each pioneer tree next to it, every 2 years |
| Birch | adds 0.5× to scoring and waking trees next to it |
| Aspen | wakes all trees joined by roots, when a tree is planted beside it |
| Linden | breeds with the oldest tree next to it, every 2 years |
| Rowan | clears dead trees next to it and scores 20 for each, when a tree dies beside it |
| Walnut | wakes all trees next to it, each pays 1 year of its life, every year |
| Fig | strangles the oldest broadleaf or conifer tree next to it, takes 2 years of its life and scores 10 per year of its age, every 2 years |
| Yew | scores 3 per year of age for each tree in a cross, 2 cells far, every year |
| Alder | adds 1 soil under trees next to it, every 2 years |
| Elder | wakes all trees next to it, when a dead tree beside it is cleared |
| Hawthorn | scores 20 for each flowering tree next to it, when woken |
| Maple | scores 30 for one tree of each group next to it, every 2 years |
| Sequoia | scores 10 per year of its own age, every 2 years |
| Cypress | scores 3 per year of age for each tree next to it, when a tree is born beside it |
| Rowan with Linden | clears dead trees next to it and sends the seed of the longest-lived one to the store, when a tree dies beside it |

  For all 196 pairs of `childrenOf`: a sentence without `undefined`, `NaN` or `[object`.
- [x] **Step 2:** Run, see it fail. **Step 3:** Write. `where` draws a gold middle for its own cell; `whom` draws the four group colors for `per group`. **Step 4:** Run, passes. Commit.

### Task 3: Fourteen drawings

**Files:** Modify `src/pixel-trees.js`, `src/trees3d.js`. Test `words-check.mjs` (stages), snapshots.

**Interfaces:** `kinds`, `stands`, `draw` and `MODELS` have 14 entries in the order of `KINDS`. `coat(s, old)` takes one kind. `stageOf(cell)` replaces `stageOf(age)`: 3 when `lifeLeft(cell) <= Math.min(2, lifespan / 4)`, else 0 below age 1, 1 below age 2, else 2. `clusterOf(cell)`, `what` for the 3D view keeps its shape without `m`.

- [x] **Step 1: Failing test:** Birch ages 0, 1, 2, 3 give stages 0, 1, 2, 3. Sequoia age 9 gives 2, age 10 gives 3, age 7 with worn 3 gives 3. All four lists have 14 entries.
- [x] **Step 2: Colors** by group, small steps inside a group. Birch, Aspen, Walnut, Alder, Elder silver-white; Fig pink; Hawthorn green.
- [x] **Step 3: Drawings** for Walnut (index 5, broad, dark nuts), Maple, Sequoia, Cypress, flat and as 3D models. Alder gets a round crown, it looks like a conifer now.
- [x] **Step 4:** Tests pass. Snapshot of all 14 at the four stages in Flat and 3D from a scratch page, and look at it: 14 shapes told apart at board size, silver trees stand out from white frames, the four groups told apart by color. The page itself does not build again until Task 4. Commit.

### Task 4: The page plays the set

After this task the owner could play, with fewer pictures.

**Files:** Modify `src/breach.js`, `breach-page.html`, `tally.js`, `hand.js`, `scene.js`, `cards.js`, `faces.js`, `life.js` and their checks. Remove `genes-check.mjs`.

**Interfaces:** Consumes Tasks 1 to 3. `hand.open(seed, {bare})`: `bare` = no seeds. Deck cards are `{...card, id, born?, by?}`. `flow` pieces are `{i, n}`, `each` is gone. Death beats: `kill`, `toll`, `age`. `dies = {age, kill, toll}`.

- [x] **Step 1: Failing tests, rules only**
  - `hand-check`: deals from 14 kinds; `open(1)` holds Rowan with birth and Oak with waking, `by` = their parents; `open(1,{bare:true})` has an empty store; all older cases on cost, payers, pins and sleeping seeds stay; all 14 kinds and all pairs of `childrenOf` have a scene, and each hits something unless its filter finds no target among 14 kinds and stumps.
  - `tally-check`: Birch at 32 on `START`: three waves, one `times` beat for Aspen, total 2341; the strangle, last-years and Walnut cases of Task 1 as beats; 400 random boards: pieces plus handed-over points give each sum, roots pay everything, every lost tree has one cause.
- [x] **Step 2:** See them fail, then change `tally.js`, `hand.js`, `scene.js`. Pass.
- [x] **Step 3: `breach.js`.** Board and soil from `START`. Uses of `m`, `g`, `LIFE`, `ruleOf`, `doing`, `mixed`, `partner` go. `title`: `Oak`, or `Rowan × Linden` with a gift. The text for a pointed tree adds `N more years to live`. Texts for `meaning`: `strangle`: "This one loses 2 years", `clear`: "N dead trees are cleared", `hurry`: "N trees wake, each pays a year". Dirt text: `Rich dirt, +4×`.
- [x] **Step 4: `breach-page.html`:** fourteen instead of eleven kinds, tree bar scrolls or shrinks to fit 14 at 1,280 px.
- [x] **Step 5: `breach-check`** new values: `Birch planted. Aspen woke 18 trees: +2,341.`, `One year later. +586.`, 13 years and back give the first picture. Read the expected list lines from the first run, check each by hand against `story()`, then pin them.
- [x] **Step 6:** Build to `docs`. `breach-check`, then `cards-check`, then `view-check`, one at a time. Expected: OK, no page errors. Commit.

### Task 5: Years of life and soil

**Files:** Modify `src/breach.js`, `src/life.js`, `src/land.js`. Test `life-check.mjs`, `forest-check.mjs`.

**Interfaces:** `marksOf(cell) -> {full, part}` in `forest.js`: `full` whole years left, `part` 0 to 1. `strip(g, cell, x, y, lost?)` in `life.js`, at most 12 marks, 36 px wide. `squeeze(g, img, x, y, u, seed)` in `life.js`: vines climb, press, let go. `shade(soil) -> 0..6` in `land.js`: 0, 1, 2, 4, 8, 16, 32 and up; `LAND` has 7 entries. New cue `lose {i, by, years, why}`, told after the points of its wave.

- [x] **Step 1: Failing tests.** `marksOf`: life 8, worn .8, age 3 gives 4 and .2. `shade`: 0, .5, 1, 2, 3, 4, 31, 32, 500 gives 0, 0, 1, 2, 2, 3, 5, 6, 6.
- [x] **Step 2:** `life-check`, browser with motion: Fig beside Oak: during the turn cell 15 shows vines and a strip, afterwards neither. Walnut beside Sequoia: purple on the way and one mark less. A tree that pays twice in one turn shows two losses. Skip and undo in the middle: the picture equals the same state reached without motion.
- [x] **Step 3:** Write: strip on the pointed cell, on cells its rule hits, and on payers during a turn. Blue drops into the ground of every cell whose soil rose. Flowers from shade 3 up, more with each shade. `press`, `edge`, 3D tile textures take the new shades.
- [x] **Step 4:** Build, `life-check`, `view-check`, snapshots of all three views. Look at them. Commit.

### Task 6: Two abilities

**Files:** Modify `src/pixel-trees.js`, `trees3d.js`, `icons.js`, `cards.js`, `faces.js`. Test `cards-check.mjs`.

- [x] **Step 1: Failing test** in `cards-check`: for Rowan with Linden and Oak with Aspen, the three hybrid looks give three different board pictures; a child without a gift looks the same in all three and equals its body; each face shows two signs, a drawn Oak one.
- [x] **Step 2: Looks.** Mixed cluster: the body's trees, and in front at the right one tree of the gift kind, size .74, own colors. Graft: crown of `s` in its colors on low branches of `gift` in its colors, gold tape. Rule badges: when, where, one or two signs.
- [x] **Step 3: Faces.** Second sign box under the first; number beside each sign; life strip on the lower edge of the picture; arrow, green up or red down, at what `drift` names.
- [x] **Step 4: The small moving rule.** `demo` plays each ability in its turn, 850 ms more for a second one: own cell counts itself, one cell per group, squeeze and falling marks, purple run, stump sinks, seed rises from the stump.
- [x] **Step 5:** Build, `cards-check`, snapshots of 14 cards and six bred ones in the three ways. Look at them. Commit.

### Task 7: Dead trees and coming children

**Files:** Modify `src/pixel-trees.js`, `trees3d.js`, `breach.js`, `breach-page.html`. Test `life-check.mjs`, `breach-check.mjs`.

- [x] **Step 1: Failing tests.** Stumps of Oak and Cypress differ in the picture. Pointing at cell 2 of `START` names `Dead Linden, lived 6 years` and draws the ghost, leaving removes it. Pointing at 25 shows a heart between 25 and 31 and two children in the panel; at a tree that will not breed, none. A back birth: the seed starts at the stump's cell.
- [x] **Step 2:** Write. Leaves in the colors of the kind around the stumps. Ghost at 35%. The panel shows `childrenOf` as two portraits with signs under the words "One of these". `pairs` is kept until board or seed changes.
- [x] **Step 3:** Build, `life-check`, `breach-check`. Commit.

### Task 8: New game and large numbers

**Files:** Modify `src/breach.js`, `breach-page.html`. Test `breach-check.mjs`, `cards-check.mjs`.

**Interfaces:** `#new` button. `newGame(seed)`: empty board, soil all 0, `hand.open(seed,{bare:true})`, year 1, score 0. Seed of every step = game seed + step number, 0 for the first page, so its values stay.

- [x] **Step 1: Failing tests.** New game: 0 trees, three cards, no seeds, first planting free, Undo off. Two new games deal different hands. A year with 23 births tells them within 2,000 ms: gap = `Math.min(360, 1600 / n)`. A score of `4,369,884` stays clear of the buttons at 1,280 and 390 px. Page width at 390 px does not overflow.
- [x] **Step 2:** Write, build, run, commit.

### Task 9: Whole check, notes, hand over

- [x] All checks, one at a time: `forest`, `words`, `hand`, `tally`, `scoring` (rules), then `breach`, `cards`, `life`, `view`, `grove` (browser). Run `breach-check` and `life-check` again with `VIEW=3d` and `VIEW=3d-sprites`. Write down real counts. What was already failing in Task 0 is named as such.
- [ ] Self-review against the design, section 4, line by line, on snapshots. Name what a person must judge.
- [x] Notes: `memory/2026-12-25-forest-bloom-tree-groups-session.md`, art session note (files, checks), `CLAUDE.md`, playbook lesson, global pointer. Tick this plan. Check links.
- [ ] Commit. Send the owner the page file and the four questions of design section 1.
