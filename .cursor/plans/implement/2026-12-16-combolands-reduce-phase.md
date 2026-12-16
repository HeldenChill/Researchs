# Combolands Pass 3 Reduce Phase Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task (inline, per project rule). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give each of the 50 non-base registry words a verdict (drop, merge or keep) on paper, then remove the approved ones from the simulator with behaviour unchanged.

**Architecture:** Stage A writes `10-reduce-phase.md`, one owner gate per group. Stage B first freezes a golden behaviour snapshot, then applies each approved group to interpreter + rows + registry, gated by tests, coverage and the golden snapshot.

**Tech Stack:** Node (ESM, `node --test`), existing `prototypes/combolands-sim`.

**Spec:** `.cursor/plans/design/2026-12-16-combolands-reduce-phase.md`

## Global Constraints

- Base 28 words (CL-5) are not changed or removed.
- A word is dropped only when other words already express it; folding into a parent as a new field is not a drop.
- A merge replaces two or more added words with one general word; net registry count must fall.
- No item's behaviour changes to fit a rewrite. Golden snapshot must match exactly; never regenerate it to make a task pass.
- Out of scope stays out (draws, shop, consumable slots, milestones, "Up to N per placement", Hazards, untexted items).
- New decision IDs start at CL-18, one per approved group; record each in README decision table, design record, 10, HTML board, playbook.
- No commits unless the owner asks. Ledger: `.superpowers/sdd/2026-12-16-combolands-reduce/progress.md`.
- Test command: `cd prototypes/combolands-sim && node --test`.

## Review Focus

1. A word used by several rows: rewrite must hold for every user, not only the forcing item. Each verdict row lists all users (grep), Task B per group runs golden over all.
2. Event order and rng draws: a rewrite that changes the order of rule runs or rng calls shifts scores even when "the same". Golden snapshot catches it (Task B0 test `golden matches`).
3. Off-board pieces (councillors, equipped modifiers) have no tile; golden must include them or a merge breaks them silently. Task B0 includes seat/equip scenarios.
4. Signals with filters (`scored + amount`, `gained + counter filter`): merged signal must keep filtering at delivery, not at emit. Task B per signals group: sample tests stay green unchanged.
5. `onlyIf` semantics (failing = no run, no log, timer still resets) must survive a condition merge. Existing sample `onlyIf` test kept unchanged.

---

## Stage A: paper

### Task A0: baseline and usage map

**Files:**
- Create: `docs/explorations/combolands-logical-space/10-reduce-phase.md`
- Create: ledger file above

- [ ] **Step 1:** Run tests. Expected: 174 pass, 0 fail. Record count + `git status --short` count in ledger.
- [ ] **Step 2:** For each of the 50 non-CL-5 entries in `src/registry.js`, grep `src/rows/` and `src/week.js`/`src/words.js` for its key; record users (row names) and interpreter sites (file:line). Write section 1 "Usage map" table in 10: Word | Kind | Approval | Users count | Users | Interpreter sites.
- [ ] **Step 3:** Check: table has 50 rows (`WORD_REGISTRY.length - 28`).

### Task A1 to A6: one verdict group each (OWNER GATE each)

Groups, in order (starting hypotheses from spec; a word may move group):
A1 counters, A2 conditions, A3 per-sources, A4 needs, A5 modify settings, A6 signals. Task A7 = "other" (every word not in A1 to A6: e.g. `connects`, `chance`, `bySource`, `rarity`, `connected`, `stacksOnSelf`, `pattern`, `direction random`, `off-board pieces`, `councilMult`, `byMove`, `coveredBy`, filters, `shore`, `terrain (alone)`, `notKind`, `excludeEvent`, `create kind target`, `Ghost Paint swap`).

Per group, section N in 10:

- [ ] **Step 1:** Verdict table: Word | Verdict (drop / merge / keep) | Rewrite (words used) | Sample before | Sample after | Users touched | Risk. Sample = the forcing item's row as JS object literal.
- [ ] **Step 2:** For each drop or merge, prove the rewrite on paper: walk the forcing item's sample test through the after-form; state the expected value is unchanged. If any user cannot be rewritten, verdict = keep or split.
- [ ] **Step 3:** For merges, give the new word: name, kind, exact shape (keys and allowed values).
- [ ] **Step 4:** Count line: registry before, after this group.
- [ ] **Step 5: OWNER GATE.** Present group table. On approval assign CL-18+ ID, record per Global Constraints. Rejected words = keep.

### Task A8: paper summary

- [ ] **Step 1:** Section 0 in 10: total before 78, after, per group counts, list of kept words with reason.
- [ ] **Step 2:** HTML board section for reduce phase (open items with IDs).

---

## Stage B: code

### Task B0: golden behaviour snapshot

**Files:**
- Create: `prototypes/combolands-sim/src/golden.js`
- Create: `prototypes/combolands-sim/test/golden.test.js`
- Create: `prototypes/combolands-sim/test/fixtures/golden-reduce.json` (generated once, here only)

**Interfaces:**
- Produces: `goldenRuns(): Array<{ item: string, scores: number[], logLength: number }>` in `src/golden.js`. One entry per item in `itemRows` (buildings, created kinds, councillors, modifiers), sorted by item name.

- [ ] **Step 1:** Implement `goldenRuns`. Per item: `makeIsland({ w: 12, h: 12, seed: 7, variant: 'dense' })`, register all Pass 3 rows (same list as `test/samples/_setup.js` `pass3`), for a building/created kind play 20 weeks with `greedyAgent` and a draw that always holds that kind plus 2 seeded others; for a councillor `seat` it then same run; for a modifier `equip` it then same run. Record `result.score` per week and final `s.log.length`.
- [ ] **Step 2:** Generate fixture: `node -e "import('./src/golden.js').then(m=>require('fs').writeFileSync('test/fixtures/golden-reduce.json', JSON.stringify(m.goldenRuns(),null,1)))"` (adapt for ESM). Check: entries = itemRows count; no entry with all-zero scores AND logLength 0 except rows with no rule (Inn, Canal, Portal) — list such items in ledger.
- [ ] **Step 3:** Test `golden matches`: `assert.deepStrictEqual(goldenRuns(), JSON.parse(fixture))`.
- [ ] **Step 4:** Test determinism: two calls of `goldenRuns()` deep-equal.
- [ ] **Step 5:** Run all tests: 176 pass. Record fixture sha256 in ledger. From here on the fixture is read-only.

### Task B1 to B7: apply approved group (one per approved CL-18+ group)

**Files (per group, list exact ones in ledger before starting):** `src/words.js` (key lists), `src/week.js` (interpreter), rows using the words, `src/registry.js`, `test/samples/*`.

- [ ] **Step 1:** Write or update sample test for each merged word (new name, after-form row from 10). Run. Expected: FAIL (word unknown).
- [ ] **Step 2:** Implement new word in interpreter; keep old keys working.
- [ ] **Step 3:** Rewrite every user row to the after-form from 10.
- [ ] **Step 4:** Remove old keys from interpreter, `words.js` lists and registry (dropped entries removed; merged entries replaced by one entry with approval CL-18+ and its sample).
- [ ] **Step 5:** Run all tests. Expected: all pass, `golden matches` pass, `cover.test` `all 132 buildings present` pass. Old sample tests of dropped words are moved to the new form, their expected values unchanged (grep check: values in diff unchanged).
- [ ] **Step 6:** If golden fails: STOP, report item and first differing week to owner. Do not edit fixture or expected values.
- [ ] **Step 7:** Ledger line: group, registry count, test count.

### Task B8: close

- [ ] **Step 1:** `registry.test.js`: assert `WORD_REGISTRY.length` equals final count from 10 section 0.
- [ ] **Step 2:** Update 10 section 0 with code result; 09 cross-link; memory note; playbook lessons.
- [ ] **Step 3 (runtime, cannot be ticked by tests):** owner reads 10 and HTML board in browser; PENDING until observed.
- [ ] **Step 4:** Ask owner about commit (OWNER GO).
