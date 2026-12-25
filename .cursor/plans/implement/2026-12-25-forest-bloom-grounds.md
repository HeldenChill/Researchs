# Grounds Implementation Plan

> **For agentic workers:** carried out inline with superpowers:executing-plans, task by task (project rule: no subagents). Steps use checkbox (`- [ ]`) syntax.

**Goal:** cells of the pixel board can hold one of 15 grounds that change the tree on them, laid out at the start of a run and sold in the shop.

**Architecture:** the simulator gets three empty-by-default fields per cell and one small file that answers questions about ground, called from the existing rules. The page bridge `forest.js` passes grounds in and out as one optional argument, so everything without grounds stays the same. Names, sentences and signs live in one data file, drawing in one art file.

**Tech Stack:** plain ES modules, `node --test` for the simulator, Node `assert` checks and puppeteer-core with the installed Chrome for the page, esbuild through `build.mjs`.

**Spec:** [design](../design/2026-12-25-forest-bloom-grounds.md). The table "Exact rules" there is binding.

## Global Constraints

- One ground per cell, a new one replaces the old. The soil number is separate and can lie under any ground.
- Group dirts +1×. Clay 3 years. Sunny 1 year, clock never under 1. Rich ground stays 4 soil, once per cell.
- Prices in seeds: plain 2, Rich ground 3, special 3. One plain and one special offer per shop.
- Start of a run: 3 patches of 3 touching cells, each another plain dirt. No special ground. Free play has no grounds.
- Without grounds every game is exactly as before.
- One Node process at a time through `capped.ps1`: 30%, Chrome 25%, builds with `GOMAXPROCS=1`. Stop on an owner heat warning.
- No commit until the owner asks. Rule texts: short sentences, words the player already knows.

## Review Focus

1. **Undo after a tree died on a Memory cell:** its years go away again, and the score is the same when the move is repeated. (Task 4)
2. **Burrow on one cell twice, on two touching cells, or over an old Burrow:** the first two are refused with a sentence, the last also ends the other old end. (Task 6)
3. **Clay bought under a standing tree:** more white bars at once, and no "lost years" line. (Task 4)
4. **A Twin tree acts twice in one wave:** the score on the page equals the score of the simulator, step by step. (Task 3)
5. **New game or Free play after a run:** no ground of the run is left on the board. (Task 4)

## Files

| File | Job |
|---|---|
| `prototypes/keycap-flat/src/grounds.js` | new: the 15 grounds as data: name, kind, color, sentence, sign |
| `prototypes/keycap-flat/src/ground-art.js` | new: draws a ground tile in a look |
| `prototypes/keycap-flat/src/ground-study.js`, `src/grounds-page.html` | new: study page, built to `docs/explorations/forest-bloom-word-game/ground-styles.html` |
| `prototypes/keycap-flat/ground-study-check.mjs` | new: study page in hidden Chrome |
| `prototypes/forestbloom-sim/src/ground.js`, `test/ground.test.js` | new: questions about ground, and one test per ground |
| `prototypes/keycap-flat/src/forest.js`, `src/run.js`, `src/breach.js`, `src/land.js`, `src/board3d.js`, `src/glossary.js` | changed |
| `prototypes/keycap-flat/ground-check.mjs` | new: bridge and shop rules without a browser |

---

### Task 1: study page of looks

**Interfaces, produces:**
- `grounds.js`: `GROUNDS` = `{[key]:{name,kind:'plain'|'special',color,dark,text,rows}}`, keys `loam sand meadow ash clay sunny frost memory seedbed twin warm wild burrow echo well`. `rows` = sign of 9 by 9 in the format of `ICON`. `text` = the sentence of the spec.
- `ground-art.js`: `looks` = `[{key,title,say}]`, `groundTile(g,key,look,i,x0,y0,soil=0)`, same place and size as `tile` in `land.js`.

- [x] **Step 1:** write `grounds.js` and `ground-art.js` with three looks: **Painted** (whole tile in the ground's own color and pattern), **Rim** (grass and dirt stay, a wide patterned border), **Things** (light tint, small objects on the corners). Special ground has a bright rim in every look. Soil shows as blue flowers in every look.
- [x] **Step 2:** write the page. Two boards: **All grounds** (each once, Burrow twice) and **Like a run** (3 patches of plain dirt, 3 special). Switches: look `1` `2` `3`, board `B`, trees `T`, soil `S`. The list at the side has all 15 with sign and sentence. Pointing at a list row lights its cell, pointing at a cell lights its row. A click on a cell or row shows "it works now": the rim flashes once and the sign pops in place, 0.4 seconds. Reduced motion: the rim is lit without moving.
- [x] **Step 3:** write `ground-study-check.mjs`: 15 rows, each look and each board without page errors, no two grounds with the same picture in a look, every ground differs from dry ground on at least 40 pixels that stay visible under its tree, nothing cut off at 1280×760 and 390×844. Pass a folder for pictures.
- [x] **Step 4:** build, run the check, expect `ground study OK`. Look at the pictures, repair what cannot be read.
Added while building: a fourth look, **Painted + sign**. The check runs in parts, `PART=wide|phone|works`.

- [x] **Step 5:** **owner picked Painted + sign**, and then: a ground must be a **whole cell**. It stays level with the dirt around it, and where the board ends, the camera sees its depth: the wall there is its own material (ice, brick over water, lava, bark). Not raised (a first try with raised blocks was wrong). `ground-art.js` now has `block(key,things,soil,turn)`, a picture of W by HEAD+FOOT+CLIFF, drawn from back to front. Look 1 **Level** goes into the game, look 2 adds things standing on it.
- [x] **Step 6 (added 2026-12-25):** the owner found these cells too noisy and not in the theme. Redrawn with the brush of the plain dirt, look **Calm**, approved on the study page, then put into the game, flat and 3D. The other looks are removed. `ground-art.js` now gives `sign`, `drawn`, `cellTile`, `cellSides`, `cellWall`.

### Task 2: simulator, plain dirt and five small special grounds

**Files:** create `src/ground.js`, `test/ground.test.js`; modify `src/board.js` (`makeState`, `placeTree`), `src/rules.js` (`effectiveN`, `multiplier`), `src/waves.js` (`listenersOf`, `runWaves`), `src/season.js` (`ageAndBlight`).

**Interfaces, produces:**
- Cells have `ground:null`, `link:null`, `past:0`.
- `groundAt(state,x,y): string|null`, `groundBoost(state,tree): number` (group dirts and Wells), `giveYears(tree)` (Clay: `worn-3`), `CLAY_YEARS=3`.
- `placeTree` gives Clay years only to a tree without a given `age`.

Done 2026-12-25: 9 ground tests fail on the untouched engine and pass now, core suite 298 of 298. The experiment tests give 140 of 142 with and without grounds, the same two old failures (`transport.test.mjs`). Cells keep their old shape: `ground` and `past` are missing until set, an old test pins that.

- [x] **Step 1: failing tests.** Test board: Aspen aged 2 at (2,2), Oak 2 at (2,1), Maple 2 at (3,2), Sequoia 5 at (2,3), Birch planted at (1,2), config as `CFG` in `forest.js`.

| Test | Expect |
|---|---|
| no ground | 337.5 |
| `twin` under Aspen, under Maple, under Birch | 675, 472.5, 540 |
| `ash` under Aspen, `loam` under Maple, `sand` under Sequoia | 562.5, 472.5, 412.5 |
| `loam` under Aspen | 337.5 |
| 4 soil under Aspen, then with `well` there | 562.5, 1012.5 |
| `meadow` under Rowan with a dead tree beside it, one tree dies | twice the points without |
| Clay: Birch planted | lives 7 years. Its genome still says 4 |
| Sunny: Oak | acts every year. Walnut on Sunny: still every year |
| Frost: Birch after 20 years | alive, age 0. Oak on Frost beside a Fig dies |
| Warm: Hawthorn planted beside a Linden | 20 points at once. Birch planted: nothing. The clock of a planted Maple is as without |
| Echo: tree dies there, Rowan 4 cells away | Rowan acts. Without Echo it does not |
| Echo: planting there, Aspen 4 cells away | Aspen wakes its roots |
| Echo: birth of two trees, either parent there, Cypress far away | Cypress scores |
| Twin under a tree Walnut wakes | acts twice, pays one year |

*Expected-value reasoning:* the numbers of the first five rows were measured on 2026-12-25 with a patched copy of the simulator. Aspen's multiplier is 1.5 through Birch, so 225 points come back; +1× makes 2.5 × 225 = 562.5.

- [x] **Step 2:** `node --test test/ground.test.js`, expect FAIL.
- [x] **Step 3:** implement. Twin: the fire is entered twice in the same wave, the second without `toll`; an always-boost from a Twin cell counts twice. Warm: after `neighbor planted`, emit `activate` for the tree itself with no waker.
- [x] **Step 4:** `ground.test.js` passes. Then the whole simulator suite once, because shared rules changed. Expect the same number of passes as before the change.

### Task 3: bridge and shop rules

**Files:** modify `src/forest.js`, `src/run.js`, `run-bot.mjs` (only the call of `buy`), `run-check.mjs`; create `ground-check.mjs`.

**Interfaces, produces:**
- `land = {ground:(null|{kind,link?})[36], past:number[36]}`, `noLand()`.
- `plant(board,soil,i,card,seed,land?)`, `year(board,soil,seed,land?)`, `pairs(board,soil,seed,land?)`, `reachOf(board,i,land?)`. Each step then also carries `past`.
- `run.js`: `start(seed)` gives `{run,deck,land}`. `offers` = `{trees,plain,special,rule}` with a ground key or null, `plain` can be `'rich'`. `PRICE={tree:2,plain:2,rich:3,special:3,rule:5,remove:2,reroll:1}`. `buy(run,deck,'plain'|'special',{cell,to?,soil,land,board})` gives `{run,deck,soil?,land?,board?}` or null. `board` comes back when Clay gives years to a standing tree.
- `startLand(seed)`.

Done 2026-12-25: `ground-check`, `run-check` and `forest-check` pass. Every fire carries `ground` parts from the moment it fires, a Well can grow later in the same chain. `SOLD` in `run.js` lists the special grounds whose rules are built, the shop offers only those.

- [x] **Step 1: failing checks** in `ground-check.mjs`: with `noLand()` and without the argument, 200 random boards give the same JSON; the Twin board of Task 2 gives 675 and `parts` of every fire add up to `own-1`; `past` of a cell grows by the years a tree lived; `startLand` over 200 seeds has 9 cells, 3 kinds, each patch joined, same seed same land; no special ground at the start; prices; one buy per offer; a new ground replaces the old; Rich ground keeps the ground on its cell and is refused twice; Clay gives a standing tree 3 years; `reroll` changes both ground offers.
- [x] **Step 2:** run, expect FAIL. Implement. Run `ground-check.mjs`, `run-check.mjs`, `forest-check.mjs`, expect OK.

### Task 4: the game page

**Files:** modify `src/breach.js`, `src/breach-page.html`, `src/land.js`, `src/board3d.js`, `src/glossary.js`, `run-page-check.mjs`.

- [x] Draw grounds in the picked look on the flat and the 3D board and on loose tiles. `land` joins `soil` in Undo, Replay, New game.
- [x] Shop: five offers. Ground offers show the tile, the name and the sentence. While aiming: cells that gain nothing are darker, Memory shows the years of each cell, Escape goes back.
- [x] Panel of a cell: name and sentence of its ground, before the dirt line. A tree on Sunny shows its real clock.
- [x] 15 words in the glossary under "Grounds".
- [x] A special ground that breaks its rule flashes its rim once in the step where it does.
- [x] `run-page-check.mjs`: a bought ground lies on the cell; Review Focus 1, 3 and 5; five offers fit at 1280×760 and 390×800; pictures. Build, run, look.
- [x] **Playable. The owner can try a run.**

Done 2026-12-25. `run-page-check.mjs` has the parts `grounds`, `clay`, `burrow`, `memory`. Free play is the same picture, pixel for pixel, as the page before the grounds (`view-check`, part `flat`, `BASE` = the old page). In 3D the top of a ground is painted as seen from the nearest quarter turn, so its sign stands upright from every side, and all four outer sides show the ground's own material. On a phone the offers are rows, so all five are seen at once.

Red before the grounds too, checked on the old page: `breach-check` parts `moving` and `births` (they measure time, the CPU cap makes them late) and `cards-check` parts `pay`, `moving`, `shown`, `two` and `hand` at one size.

### Task 5: Memory, Seedbed, Wild

**Files:** `src/waves.js` (`rawAmount`, `runWaves`), `src/season.js` (`killTree`, `ageAndBlight`), `src/rules.js` (`selectTargets`, `auras`), `forest.js` (`births`, `points`, `touches`), tests in `ground.test.js` and `ground-check.mjs`.

- [x] Failing tests: Sequoia aged 2 on Memory with `past` 9 scores 110; a Yew that counts it also adds its 9 years; Fig picks the oldest without them and leaves soil without them. A Birch that dies of age on a Seedbed gives one exact copy, and a Cypress beside it scores; the same for a Fig kill and a Walnut price. Oak counts a Sequoia on Wild; Maple with Oak, Birch and a Wild Oak beside it counts 3; Maple with one tree of each group and a Wild Oak still counts 4; Fig takes a Rowan on Wild.
- [x] Implement, run both files, build, play one run by clicks in the check.

Done 2026-12-25. Seedbed sits in `emit`, like Warm: whatever death is told there also gives the seed and the birth. A seed from a Seedbed comes up after the tree has fallen. `groupsOf` in `ground.js` is the only place that knows Wild, except for Maple's one of each group.

### Task 6: Burrow

**Files:** `src/ground.js` (`linked(state,x,y)`), every place that asks for neighbors: `inRange` at distance 1 in `rootsOf` and `boardBreed`, `reachCells`, `hears`, `auras`; `forest.js` (`near`, `touches`, `reachOf`, `laterMates`); `breach.js` (picking two cells).

- [x] Failing tests: Birch boosts, Aspen's roots cross, two grown trees breed, Rowan hears and clears across; a tree beside one end does not reach the other; Sequoia (only itself) is unchanged; a cell is never counted twice; Review Focus 2.
- [x] Implement, run, build, pictures: both ends show that they belong together.

Done 2026-12-25. `linkOf` in `ground.js`, used by `inRange`, `reachCells` and `reaches`. Two taps in the shop: the first end can be taken back, touching cells are refused with a sentence. Pointing at one end draws a line to the other. Core simulator tests 302 of 302.

### Task 7: measure, new targets

- [x] `run-bot.mjs`: buys a ground for the cell with the most points one year ahead, of at most 6 cells. New rows get `reward` plus `grounds:1`, old rows stay.
- [x] One ground at a time, given free after round 1, seeds 201 to 240, both bots, same games without it. Under 1.05× or over 3× the middle score: change number or price, measure that one once more. Also count fires per chain.
- [x] Targets as in the [core run plan](2026-12-25-forest-bloom-core-run-and-shop.md): fit on seeds 1 to 60, judge on 61 to 160. Write both tables into the design.
- [x] Note in `memory/`, line in `CLAUDE.md` and `AGENTS.md`, lessons in the playbook.

Result: 20 seeds instead of 40, because the cell is now found by playing up to 8 places. Five grounds under 1.05×, so plain dirt costs 1 and Warm and Memory 2. Old targets kept, 50 and 57 of 100 fresh runs win. Tables in the [design](../design/2026-12-25-forest-bloom-grounds.md#measured-with-bots-2026-12-25).
