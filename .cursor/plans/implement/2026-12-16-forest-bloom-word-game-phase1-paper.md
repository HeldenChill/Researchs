# Forest_Bloom Word Game Phase 1 (Paper) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task (project rule: no subagent-driven-development). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** On paper, earn the smallest basis word set that writes 6 preset trees, fix the tree slot schema and the season operators (breeding, mutation, lifespan, keep picks), and hand-play 3 seasons that show a readable combo, a birth and a death.

**Architecture:** Markdown documents in a new exploration folder. Tree intents come first (plain play language), words are derived from them, presets are written in the words, operators are specified, then a hand-play checks everything. Owner gates after intents, after the word set, and at close.

**Tech Stack:** Markdown + Mermaid. No code.

**Spec:** `.cursor/plans/design/2026-12-16-forest-bloom-word-game.md` (approved 2026-12-16, FBG-1 to FBG-7).

## Global Constraints

- Verbs: exactly `add`, `boost`, `change`, `activate`, `modify` (FBG-1). No sixth verb.
- Rule shape: when + select (reach, filter) + do.
- A word enters only if a preset tree or an operator cannot be written without it, and it passes Needed, Not composite, Visible. Each gets ID `FBW-n` and the tree that forced it.
- Combolands words are a reference column, never a source list. Record "Combolands has it" only as comparison.
- Breeding, inheritance, mutation, ageing, trigger queue are **operators**, not words (rule: basis-operator separation).
- Starting values from the spec are values to test, not fixed: hand 3, board about 10 x 10, 4 seasons per year, lifespan 4 to 12, seedling cap N, keep picks K.
- Forest_Bloom repo is not touched. Combolands files are not touched.
- Mermaid labels: no `()`, `#`, `->`, `=>`, `==`, `<>`.
- Docs in English, short sentences.

## Review Focus

1. Pollinate with no partner in reach: expected nothing happens, no clone. Pinned in Task 4 operator table and hand-play Task 5.
2. Mutation pushes a value out of range (range above max, lifespan below 4): expected clamp to the slot's allowed list. Pinned in Task 4 mutation table.
3. Seedlings over the cap N in one season: expected order rule decides which are kept (first born first). Pinned in Task 4.
4. Self-activating loop (A activates B activates A): expected per-tree cap per season stops it. Pinned in Task 4 and shown in Task 5.
5. Placing on a snag cell: expected illegal until a decompose word frees it. Pinned in Task 4 and Task 5.

---

### Task 0: Branch and folder

**Files:**
- Create: `docs/explorations/forest-bloom-word-game/README.md`

- [x] **Step 1:** `git switch -c explore/forest-bloom-word-game` from `main`. Expected: new branch; untracked plan and design files come along.
- [x] **Step 2:** Write `README.md`: one-paragraph intent (from spec section 1), file table (rows for 01 to 05, status "planned"), decision table FBG-1 to FBG-7 copied from the spec, empty FBW table header `| ID | Word | Kind | Forced by | Approval |`.
- [x] **Step 3: Check.** README decision table has 7 rows, wording equal to spec section 3.

### Task 1: Tree intents (owner gate G1)

**Files:**
- Create: `docs/explorations/forest-bloom-word-game/01-tree-intents.md`

**Produces:** tree names T1 to T6 used by every later task.

- [x] **Step 0: Forest_Bloom inheritance.** Read `G:/Unity/Project/Forest_Bloom/docs/ForestBloom-System-Spaces-And-Operators.md` sections 12, 14, 16, 17 (read-only). Table `| FB source | What it does today | Becomes: tree intent / word candidate / dropped | Reason |` covering the 8 action genes (water, heat, toxin, detox, support, growth, spore, transport), the 6 founders (Green, Blue, Yellow, Red, Purple, Grass), the 4 neighbour operators and lifespan/phase. Tree intents in Step 1 draw on rows marked "tree intent" first.
- [x] **Step 1:** Write 6 tree intents, each in play language only (no words yet): name, role in a combo, what the player would plan around it, lifespan feel (short or long). Roles to cover, one each: Vitality feeder, multiplier (boosts neighbours), relay (activates others), pollinator (breeds), decomposer (uses snags), shaper (modifies another tree's rule).
- [x] **Step 2: Check.** Each of the 5 verbs is the main act of at least one tree; breeding and snag use appear in at least one tree each; no Combolands building name used.
- [x] **Step 3:** Draw one Mermaid `flowchart LR` showing which tree feeds which (the intended combo web).
- [x] **Step 4: Owner gate G1.** Ask owner to approve or change the six trees. Record answer as FBG-8 in README. Do not start Task 2 before approval.

### Task 2: Basis word set (owner gate G2)

**Files:**
- Create: `docs/explorations/forest-bloom-word-game/02-word-set.md`
- Modify: `docs/explorations/forest-bloom-word-game/README.md` (FBW table)

**Consumes:** T1 to T6 from Task 1.
**Produces:** word list FBW-1 to FBW-n with kind in {verb, when, reach, filter, amount, slot}.

- [x] **Step 1:** For each tree, write its rule in plain sentence, then underline each word it needs. List candidate words.
- [x] **Step 2:** Table per candidate: `| FBW | Word | Kind | Forced by | Needed | Not composite | Visible | Combolands reference |`. A word failing any test is listed under "Rejected" with the reason.
- [x] **Step 3:** Fix the tree slot schema: slot names `tags`, `lifespan`, `rules` (1 or 2), each rule `{ when, reach, filter, do }`; list allowed values per slot (the mutation neighbour order comes in Task 4).
- [x] **Step 4: Check.** Every accepted word is used by at least one tree; every tree sentence uses only accepted words; verb count is 5; total word count written at the top.
- [x] **Step 5: Owner gate G2.** Owner approves word set. Record as FBG-9 with the count.

### Task 3: Preset trees as slot fills

**Files:**
- Create: `docs/explorations/forest-bloom-word-game/03-presets.md`

**Consumes:** FBW words and slot schema from Task 2.
**Produces:** presets P1 to P6 in this exact block form (the simulator in phase 2 reads this shape):

```js
{ name: 'Alder', tags: ['broadleaf'], lifespan: 8,
  rules: [{ when: { every: 2 }, reach: { adjacent: true }, filter: { tags: ['broadleaf'] }, do: { verb: 'add', to: 'vitality', amount: 10, per: 'target' } }] }
```

- [x] **Step 1:** Write P1 to P6 in that form, one per tree intent.
- [x] **Step 2: Check.** Cross table `| Preset | Words used (FBW ids) |`; no word outside FBW; each FBW word appears in at least one preset or in an operator of Task 4.

### Task 4: Season operators

**Files:**
- Create: `docs/explorations/forest-bloom-word-game/04-operators.md`

**Consumes:** slot schema (Task 2), presets (Task 3).
**Produces:** season order, breeding, mutation, ageing, keep picks, caps.

- [x] **Step 1:** Season order as `flowchart TD`: draw to 3, place 1, chain (trigger queue, per-tree cap per season), age +1, deaths become snags (died signal), seedlings over cap N dropped (first born kept), keep pick offer, year end target check every 4th season.
- [x] **Step 2:** Breeding table: trigger = `change: create` with kind child; partner = a tree the rule selected; no partner means nothing happens; child slots each from one parent by seeded rng; child goes to hand.
- [x] **Step 3:** Mutation table per slot: allowed values in order, mutation moves one step to a neighbour, clamps at the ends; chance per birth as a start value.
- [x] **Step 4:** Snag and keep-pick rules: snag blocks placement until removed by a word; keep pick adds the type to the draw pool for the run, K per year.
- [x] **Step 5: Check.** Each Review Focus line 1 to 5 has a row or sentence that decides it; every operator names no new word.

### Task 5: Hand-play 3 seasons

**Files:**
- Create: `docs/explorations/forest-bloom-word-game/05-hand-play.md`

**Consumes:** presets (Task 3), operators (Task 4).

- [x] **Step 1:** Fixed 6 x 6 board start, fixed hands (written out, no rng except stated coin results). Play 3 seasons; per season a board sketch (text grid) and a log table `| Step | Tree | Rule | Targets | Effect | Vitality |`.
- [x] **Step 2: Must show:** one chain of at least 3 trees the player could predict before placing; one birth with child genome written slot by slot and which parent each slot came from; one death to snag; one cap stop of a loop; one illegal placement on a snag.
- [x] **Step 3:** One `sequenceDiagram` of the best chain.
- [x] **Step 4: Check.** If any step needed a word not in FBW, stop: write it in a "Missing" list, go back to Task 2 gate. Else write "No missing words".

### Task 6: Close (owner gate G3)

**Files:**
- Modify: `docs/explorations/forest-bloom-word-game/README.md`
- Create: `memory/2026-12-16-forest-bloom-word-game-session.md`, line in `CLAUDE.md` memory list
- Modify: `.cursor/playbooks/playbook-decompose-game-to-logical-space.md` (lessons block, only if a real lesson)

- [x] **Step 1:** README result section: word count, 6 presets, what hand-play showed, open numbers (N, K, targets) for phase 2.
- [x] **Step 2:** Memory note and pointer; global pointer line updated.
- [x] **Step 3: Owner gate G3.** Owner reviews; on GO commit:

```bash
git add docs/explorations/forest-bloom-word-game .cursor/plans/design/2026-12-16-forest-bloom-word-game.md .cursor/plans/implement/2026-12-16-forest-bloom-word-game-phase1-paper.md memory CLAUDE.md
git commit -m "docs(forest-bloom): phase 1 paper word set, presets, operators, hand-play"
```

- [ ] **Step 4:** Next step named: phase 2 simulator plan (writing-plans), not started without owner GO.
