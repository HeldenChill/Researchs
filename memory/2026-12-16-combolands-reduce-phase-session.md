# Session 2026-12-16 (latest): Combolands Pass 3 reduce phase, stage A paper, groups A1 to A3 approved

Continues [2026-12-15-combolands-pass3-full-basis-session.md](2026-12-15-combolands-pass3-full-basis-session.md) and [2026-12-16-combolands-pass3-explainer-session.md](2026-12-16-combolands-pass3-explainer-session.md). The owner's earlier work was merged into `main` and pushed; the old branch `explore/combolands-primitives` is gone.

## Branch and state
- New branch **`explore/combolands-reduce`** from `main`, owner approved. It carried the dirty tree (71 files, including the Pass 3 sim and the explainer). **Nothing committed.**
- Tests baseline **174/174** (`cd prototypes/combolands-sim && node --test`). No simulator code changed this session.

## Owner decisions this session
| ID | Decision |
|---|---|
| (gate) | Task 10 gate of the full-basis plan passed: start the reduce phase |
| (design) | Order C: paper grouping first, then code. Method 2: drop a word only if other words already say it; **base 28 (CL-5) fixed** (cutting base words = later separate pass) |
| CL-18 | A1 counters: `potions`, `blueprints`, `votes, upgrades`, `paints` dropped (counter names are instances of base `add to`, no row change); `heirloomValue + value from a counter` split, counter half dropped, value half to A3 |
| CL-19 | A2 conditions: `onlyIf` + `ifTarget` merge into one `if` (select finds at least 1 target; step form `if: {from:'targets', filter}` reads the rule's already-picked targets, no new rng pick); `minVotes` moved to A6 |
| CL-20 | A3 how much: `perEach`, `per distinctKind`, `perAround`, `boost per target to self` merge into `per {select, count:'pieces'|'kinds', each}` (`from:'target'` new select value); value-from-counter, `stored + eventAmount`, `ownMultAbove1` merge into `value {read, times}` (read = 'counter:<name>', 'store', 'event', 'ownMultAbove1'); Warehouse `reset` becomes an add of minus the store; `councilMult` moved to A6 |

Paper count: **78 → 68**. Recorded in README decision table, design record decision log, 10 (owner line per group), ledger. HTML board and playbook CL entries deferred to Task A8 (ruling).

## Files
- Spec: `.cursor/plans/design/2026-12-16-combolands-reduce-phase.md` (approved; decision log at end).
- Plan: `.cursor/plans/implement/2026-12-16-combolands-reduce-phase.md` (approved; run inline with executing-plans, owner gates per group).
- Ledger (git-ignored, resume from it): `.superpowers/sdd/2026-12-16-combolands-reduce-phase/progress.md`. Also holds `usage.mjs` (usage map script), `dump.mjs`, `forcing-rows.txt`.
- Result doc: `docs/explorations/combolands-logical-space/10-reduce-phase.md`: section 1 usage map (50 words), 2 A1, 3 A2, 4 A3. Section 0 result pending (A8).

## Next session
1. Resume plan at **Task A4: needs** (`needs.max`, `needs.global`, `needs.adjacent.orth`, `needs.range.allTerrain`; idea: needs = a select + min/max count). Then A5 modify settings (`modify reach`, `whenInRange false`, `modify guild`, `modify sign`), A6 signals + vote family (`grown`, `changed (+ transformed)`, `gained`, `vote`, `scored + amount`, `removed (self)`, plus moved `minVotes`, `councilMult`), A7 other (~20 words; split into two gates if long), A8 summary + HTML board + playbook CL entries.
2. Then stage B: B0 golden snapshot (12x12, seed 7, 20 weeks, greedy agent, hand = item + 2 seeded others; councillors seated, modifiers equipped; fixture read-only after), B1+ one approved group each, B8 close.
3. Ask owner about commit at the end (OWNER GO).

## Notes for the executor
- Usage map counts are regex-based, approximate: `ifTarget` matcher caught `onlyIfPrevious` (CL-5-era do setting, left alone); corrected in 10 section 3.
- Interpreter sites: conditions `src/week.js:52,95,98,204-206`, `src/words.js:47`; per/value `src/week.js:103-116`, `src/words.js:75-88`; counter names `src/state.js:9`, `src/cover.js:24`.
- Lessons: playbook v3.17, block "Bài học từ giai đoạn rút gọn Pass 3 Combolands".

## Update 2026-12-16 (later): stage A done

- A4 needs approved CL-21 (orth, global dropped into base reaches; max + allTerrain into one needs bound; plain geometry, no rails or circles). 68 to 65.
- A5 modify approved CL-22 (guild dropped as field name with `set`; reach pair into one reach circle `circle`/`anywhere`; sign kept). 65 to 63.
- A6 signals approved CL-23 (removed self dropped; `added {to}` and `changed {op}` merges, Brewery and Fountain get op filter; councilMult into `read`; triggered, vote, minVotes kept). 63 to 59.
- A7 other approved CL-24 (rarity, coveredBy filter dropped; bySource + byMove into `cause`; 16 kept). First shown as 55: `paints` was counted twice (already A1). Corrected to 56 after the gate and owner told.
- A8 done: 10 section 0 (78 to 56, 8 new general words, 20 kept with reasons), HTML board table + RD-1, RD-2, playbook v3.18.
- Next: stage B Task B0 golden snapshot. Nothing committed.

## Update 2026-12-16 (latest): stage B built

- B0: `src/golden.js` + `test/golden.test.js` + fixture `test/fixtures/golden-reduce.json` (sha ed993dc7..., read-only). Per item: scores, logLength, town counters; councillors vote every 4th week. Found and fixed old crash: queued run carries `kindAt`, skipped if the piece changed kind.
- B1 to B7 applied in order; golden matched after each. Registry 78 to 56; `registry.test.js` asserts 56. Tests 180/180.
- New shapes in code: `if` (rule and step, `from:'targets'`), `per {select, count, each}`, `value {read, times}` (`counter:<name>`, `store`, `event`, `ownMultAbove1`, `councilMult`), needs `{reach, r, filter, min, max}` with `'all'`, modify `{what:'reach', circle, anywhere}` and `{what:'guild', set}`, events `added {to}` and `changed {op}`, `neighbours {reach:'coveredBy'}`, `when.cause: 'source'|'move'`. Piece counter `stored` renamed `store`.
- Weak spot: 7 rows have no legal cell on snapshot island (Trawler, Irrigation, Quay, Factory, Inn, Mason, Arsenal).
- Open: owner review in browser (PENDING), commit on owner GO. Nothing committed.

## Update 2026-12-16 (final): committed and merged

- Owner GO given. Commits on `main` (pushed, in sync with `origin/main`): `2d39987 feat(combolands): reduce word set 78 to 56, behaviour unchanged`, `2d85952 docs(combolands): board status after reduce commit`. Remote branch `origin/explore/combolands-reduce` still exists.
- Reduce phase closed. Owner browser review status not recorded. No next gate set; cutting base 28 words = separate later pass.
