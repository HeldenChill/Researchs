# Combolands Pass 3 reduce phase (design)

Date: 2026-12-16. Branch `explore/combolands-reduce` (from main). Follows the full-basis cover (`2026-12-15-combolands-full-basis.md`, CL-12 to CL-17).

## Intent
The cover found 78 registry words that build all 175 items (132 buildings, 12 created kinds, 15 councillors, 16 modifiers). Many of the 50 added words were one-off patches. Goal: find the words that are really needed. A word is dropped only when other words already say the same thing.

## Goals
- Every one of the 50 non-base words gets a verdict: **drop** (rewritten by other words), **merge** (two or more added words become one general word), or **keep** (no rewrite exists).
- Stage A (paper): verdict table, approved by the owner group by group.
- Stage B (code): approved drops and merges done in the simulator; every item still runs (CL-13).

## Non-goals
- The base 28 words (CL-5) stay as they are. Removing a base word is a later, separate pass.
- No new game content, no sweeps, no depth or I6 work (CL-11 holds).
- Out of scope items stay out (draws, shop, consumable slots, milestones, "Up to N per placement", Hazards, untexted paints/perks/heirlooms/potions).

## Anti-goals
- Folding a word into a parent as a new field and calling it removed. A merge must make one general word replace several. Renaming is not reduction.
- A drop the simulator cannot run. Paper approval without stage B proof does not count as final.
- Changing what an item does to make a rewrite fit.

## Approaches considered
| Way | Summary | Verdict |
|---|---|---|
| 1. Fold under parent | Added words become fields of existing words | Rejected: hides words, does not prove they are unneeded |
| **2. Rewrite with other words, base 28 fixed** | Drop a word only if a sample row can be rewritten without it | **Picked by owner** |
| 3. Way 2 plus base 28 | Also try to cut CL-5 words | Deferred: reopens CL-5 and the Do-is-core question |

## Stage A: paper verdict table
File: `docs/explorations/combolands-logical-space/10-reduce-phase.md`.

One row per non-base word:

| Column | Content |
|---|---|
| Word | registry name |
| Group | candidate family (counters, conditions, per-sources, needs, modify params, when signals, filters, other) |
| Verdict | drop / merge / keep |
| Rewrite | the words that replace it |
| Sample before / after | forcing item's row, both forms |
| Items touched | every row that uses the word (grep count) |
| Risk | behaviour that could change |

Candidate groups (from the cover session, starting hypotheses only):
- Counters: `potions`, `blueprints`, `votes, upgrades`, `paints`, `heirloomValue + value from a counter` → one counter word with a name.
- Conditions: `onlyIf`, `ifTarget`, `minVotes`, `ownMultAbove1` → one condition word.
- Per-sources: `perEach`, `perAround`, `per distinctKind`, `boost per target to self`, `stored + eventAmount` → one general per source.
- Needs: `needs.max`, `needs.global`, `needs.adjacent.orth`, `needs.range.allTerrain` → needs with a reach.
- Modify params: `modify reach`, `modify reach whenInRange false`, `modify guild`, `modify sign` → modify with a field naming what changes.
- Signals: `grown`, `changed (+ transformed)`, `gained`, `vote`, `scored + amount`, `removed (self)` → signal with a type and filter.

Owner gate per group, as with CL-12 to CL-17. Each approved group gets an ID starting CL-18.

## Stage B: code
- Do the approved groups one by one in `prototypes/combolands-sim`: change the interpreter and the rows, update `WORD_REGISTRY` (dropped words removed; merged words replaced), and update sample tests.
- Gate per group: `node --test` all green, `coverageReport` unchanged (132 buildings, all created kinds, councillors, modifiers run), and a fixed-seed run of the full rows giving the same scores before and after (behaviour unchanged proof).
- If a rewrite changes a score, stop and report. Do not change the expected value.

## Decided
- C order: paper first, then code (owner).
- Way 2, base 28 fixed (owner).

## Builder calls (Claude, correctable)
- Behaviour-unchanged proof = same seeded scores before and after, not just tests passing. Reason: tests cover samples, not every row.
- Count target is not fixed. The result is whatever survives the rewrite check.
- Recording: each CL-n goes into README decision table, design record, 10, HTML board, playbook (decision recording rule).
- Nothing committed unless owner asks.

## Left to the plan
Exact order of groups, the scoring-equality harness, test file names.

## Decision log
| ID | Decision |
|---|---|
| CL-18 | A1 counters: 4 drop, heirloomValue split (value-from-counter to A3) |
| CL-19 | A2 conditions: onlyIf + ifTarget merge into `if`; minVotes to A6 |
| CL-20 | A3: 4 count words into `per`, 3 value words into `read`; councilMult to A6 |
| CL-21 | A4: needs orth, global dropped into base reaches; max + allTerrain merged into needs bound; 68 to 65 |
| CL-22 | A5: modify guild dropped, reach pair merged into reach circle, sign kept; 65 to 63 |
| CL-23 | A6: removed self dropped, added and changed merges, councilMult into read, triggered vote minVotes kept; 63 to 59 |
| CL-24 | A7: rarity, coveredBy filter dropped; bySource + byMove into cause; 16 kept; 59 to 56 |
