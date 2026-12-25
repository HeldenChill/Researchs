# Explainer shows today's set Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans, inline, no subagents. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every statement of the word explainer page holds for today's group set.

**Architecture:** One plain JS module runs fixed example boards through the unchanged simulator. The page script and the scenes read trees, words and example numbers from the simulator, and the fixed text in `page.html` is rewritten.

**Tech Stack:** Node, `node:test`, esbuild, Motion Canvas 3.17.2.

**Spec:** `.cursor/plans/design/2026-12-25-forest-bloom-explainer-group-set.md`.

## Global Constraints

- Paths are in `prototypes/forestbloom-explainer/`. No file in `prototypes/forestbloom-sim/` or `prototypes/keycap-flat/` changes.
- CPU: every node run through `prototypes/keycap-flat/capped.ps1`, one at a time, only while no other node process runs.
- Example config: `presetSet: 'groups'`, `chainMode: 'waves'`, `scoring: 'd'`, `snagRot: 2`, `seasonMode: 'multi'`, `mutationChance: 0`.
- A turn is a "year".
- No commit.

## Review Focus

- A word with no sentence in today's set must still show an example, marked as older sets.
- The word `season` must not stay on the page where it means a turn.
- A scene must not type a score the simulator does not give.
- The page must still build when the simulator adds a word or a tree.
- Scenes must run to their end without a console error.

---

### Task 1: Example boards from the simulator

**Files:** Create `src/today.mjs`, `test/today.test.mjs`.

**Interfaces, produced:**

- `CFG`, `TREES` (name to genome of `GROUP_PRESETS`), `GROUPS_OF` (`[group, name[]][]` in `GROUPS` order).
- `chain(at = [2, 1])`: hero board, plants an Oak at `at`. Returns `{ board: {name,x,y,age}[], planted, acts: {name,x,y,wave,base,own,value,targets}[], vitality }`.
- `strangle()`: Fig beside an old Oak and a young Sequoia, four year ends. Returns `{ acts: {year, age, points, lifeLeft, died}[], soil }`.
- `onePerGroup()`: returns `{ board, picked: name[], each, total }`.
- `children(a, b)`: the two merged bodies, `{ body, other, when, reach, steps: string[], group, life }[]`.
- `births()`: `{ grown: {born, paid: [name, years, lifeLeft][]}, tooOld: {born, age}, forced: {born, paid} }`.

- [x] **Step 1: Tests**, with hand-computed values.

| Test | Assert |
|---|---|
| hero chain | vitality 555. Aspen is wave 1, `own` 1.5. Fig value 180. 3 waves. Rowan and Cypress in wave 3 |
| plant far away, `chain([5, 5])` | vitality 0 |
| strangle | points 70 then 90, second act `died`, soil 9 |
| one per group | picked Hawthorn, Yew, Rowan, Aspen. Total 120 |
| children Oak and Aspen | Oak body: every 2, add 20, activate, −1 life, broadleaf, life 12. Aspen body: on planted, activate, add 10, pioneer, life 8 |
| births | grown pays 1.2 and 0.8. Old Oak at 11: born 0. Forced: Linden 0.8, Birch 0.4 |

Expected-value reasoning, hero: planted Oak 20 + old Oak 20 + Fig (10 years × 10 = 100, + Rowan's 20, × its own 1.5 from a Birch = 180) + Linden 27 (Cypress: (5 + 4) × 3) + Maple 90 + Yew 33 (5×3 + 2×3 + 4×3) = 370, × Aspen's 1.5 = 555.

- [x] **Step 2: Run, see them fail** (`today.mjs` not found).
- [x] **Step 3: Write `today.mjs`, run, all pass.** A wrong number is traced in the chain log before any value changes.

### Task 2: Trees, words, laws and the cell table

**Files:** Modify `src/vocab-page.ts`, `test/vocab-page.test.mjs`.

**Interfaces, consumes:** `TREES`, `GROUPS_OF`, `chain` from Task 1.

- [x] **Step 1: Tests**

| Test | Assert |
|---|---|
| every tree is listed once, under its group | `tree-list` holds 14 tree rows and 4 group heads |
| new trees | Maple, Sequoia, Cypress, Walnut marked new |
| unused words | 3 entries marked, `modify`, `timer`, `tags (modify)`, each with an example |
| laws | 21 items, L10 and L15 marked older sets, L20 marked off |
| cell table | last row shows 555 |

- [x] **Step 2: See them fail. Step 3: write, see them pass.**

### Task 3: Page text

**Files:** Modify `page.html`.

- [x] Title and hero say 24 words. Rail and headings say fourteen trees.
- [x] Rewrite: a year, life and death, breeding, waves (points flow back, once per chain, newborns go to the store), bots (measured 2026-12-25), open questions, footer.
- [x] Add `--pioneer: #66808E`, group heading and tree note styles.

### Task 4: Scenes

**Files:** Modify `src/theme.ts`, `src/scenes/season.tsx`, `kill.tsx`, `child.tsx`, `board.tsx`, `words.tsx`.

- [x] `TREE` comes from `GROUP_PRESETS`, plus Willow for the older-set example. `TAG.pioneer`.
- [x] Hero: `chain()` wave by wave, then points flow back to Aspen.
- [x] Kill: `strangle()`. Child: `children('Oak', 'Aspen')`. Board: `births()`.
- [x] Words: `every` 20, `reaches` age against life, `activate` 20 twice, `remove` by Rowan, `read` by Sequoia, `to` on a tree's cell, new `onePer`. `modify timer` and `modify tags` say "older sets".

### Task 5: Build and look

**Files:** Modify `shot.mjs` (env `SEEK`, fractions of each scrubber), `docs/explorations/forest-bloom-word-game/README.md` (explainer row). Output `docs/explorations/forest-bloom-word-game/ForestBloom-Word-Game-Explainer.html`.

- [x] Build under the cap. Expected: `wrote ... KB`.
- [x] Both test files pass under the cap.
- [x] `shot.mjs` with `SEEK` and `FULL` in hidden Chrome under the cap: `no console errors`. Read the images, fix what is wrong, build again.

## Done 2026-12-25

Deviations: `today.mjs`, not `.js` (the package is CommonJS). Far cell is `chain([5, 3])`, the board is 6 by 4. Pioneer colour `#5C7482`, darker so white names read. `season.tsx` became `hero.tsx`. Added after reading the screenshots: note on law L5, law list without its second numbering, "snag" explained, `shot.mjs` skips sections when seeking.

Evidence: 15 of 15 tests, build written, no console errors, node peaks at or under 69%. Not committed.

