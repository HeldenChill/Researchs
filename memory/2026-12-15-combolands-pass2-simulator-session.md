# Session 2026-12-15 (later): Combolands Pass 2 simulator, built and tested, sweep NOT finished

Continues [2026-12-14-combolands-logical-space-session.md](2026-12-14-combolands-logical-space-session.md). Branch `explore/combolands-primitives`. **Nothing committed in this session** (project rule: commit only when the owner asks). Untracked: design, plan, source excerpt, `prototypes/combolands-sim/`.

## Decisions (owner picks, in order)
- Scope **A**: chain slice, Industrial plus Neutral, 27 buildings (Claude recommended; owner accepted by choosing approach 1).
- Approach **1**: buildings as data rows over the CL-5 words, one interpreter (not hand-written functions, not toy pieces).
- Chain share bar **30%**, kept after owner asked what it means (twice). **Split added**: every run is `base`, `activate` or `signal`. "Depth sits in chains" is claimed only if the **activate** share alone has median at least 30% (weeks 25 to 48). If only the total passes: "mostly signal reactions".
- Design approved, plan approved, execution inline (`superpowers:executing-plans`, no subagents by project rule).
- Sample size: Claude proposed 10 seeds first, then 25 for a stability check, instead of the registered 200 (200 was Claude's own default, not calculated). Owner agreed to "run 10 first". Not yet recorded as a CL decision.

## Files
- Design (approved): `.cursor/plans/design/2026-12-15-combolands-sim.md`
- Plan: `.cursor/plans/implement/2026-12-15-combolands-sim.md` (Tasks 0 to 9 done, Task 10 partly)
- Ledger with 20 rulings: `.superpowers/sdd/2026-12-15-combolands-sim/progress.md` (git-ignored; copy the rulings below if it is lost)
- Source excerpt (27 buildings and common rules, deilru guide, downloaded 2026-12-15): `docs/explorations/combolands-logical-space/source/buildings-guide-industrial-neutral.txt`
- Code: `prototypes/combolands-sim/` (Node 24, no dependencies, about 1160 lines in `src/`). **83 tests, 83 pass** (`npm test` in that folder, about 9 s). `out/` is git-ignored.

## Built (all tests green)
`rng`, `geometry` (range rule below), `state`, `island`, `words` (select, derived values, placement, validator), `week` (interpreter), `rows/industrial` (15), `rows/neutral` (12), `rows/custom` (1 entry), `agents` (random, greedy), `measures`, `run` (sweep, report, CLI `node src/run.js --seeds N --out DIR [--weeks 80] [--threads N]`, parallel by worker threads).

## Findings so far (real, from building it)
- **Range rule probed from the guide's tile counts:** tile in range r when `dx*dx + dy*dy < r*(r+1)`. Matches 4, 20, 36, 60, 96, 136, 176, 220 for r = 1 to 8. Rounding the distance matched only 5 of 7.
- **Word set closed on 26 of 27 rows.** One row, **Slums** (acts once per connected group of its own kind, with 30% chance), needed code in `custom.js`. Parameter kinds in use: 16 (activatable, alsoOnPlaceWeek, custom, direction, doSelect, excludeSource, growsWith, guild, layer, onlyIfPrevious, per, pick, preferEmpty, takesMult, terrainOverride, tier).
- **The "no new word" paper claim needed new shapes:** a Do may carry its own `select` (Depot removes here, creates there); a signal has its own `reach`; select reach `event`, `enclosed`, `here`, `direction`; filter `notTags`, `building`, `guild`, array `kind`, `tileOrOverwritable`; `add.to` (gold, packs); modify `timer`. Words did not grow; shapes did.
- **Source facts missing from file 01 (to add as CM-73 to CM-76):** many timed buildings also fire at the end of the week they are placed (Sawmill, Ballista, Nomad's Wagon, Vault, Sunflower Field do not); a triggered building runs its effect once; "creates on a random tile" prefers an empty tile, else overwrites (Rocks cannot be overwritten); a building never counts itself, and a target with two matching categories counts once.
- **New open question CQ-11:** Post Office "when the tile below triggers": assumed any run of the building below.
- **Limits stated:** "up to N per placement" (Wall 6, Plateau 5, Railway 4, Slums 2) not modelled; Well is inert (no Crops in slice); Factory packs are counted only; hand uniform over 27; island 16 by 16 invented (dense 10% Forest and 10% Rocks, sparse 5% and 5%).
- **Pre-registered bound corrected before any run:** gate 04 says branching ratio m between 0.7 and 1.2. Under the implemented definition (runs with a cause divided by all runs) m cannot exceed 1, so only the lower bound 0.7 applies. Not yet written into file 04.

## Rulings made during execution (condensed)
Do uses rule select unless it has its own; `s.rev` cache for passives and enclosure; Wall enclosure counts once per Wall kind (else 8 Walls give +24); Railway connect = tag, orthogonal components, applies to every `adjacent`; activation runs every non-passive rule once; a building ignores events it caused itself; `pushAll` and `resolveEach` are one stack with children pushed in different order; `RunEntry.counted`; `select.growsWith`; greedy evaluates candidates on a clone with a **fresh** random stream (else it foresees the real in-tier shuffle); `capSaturation` reads weekly records because caps reset at week end; clones drop the log; `allPieces` cached per revision; parallel sweep added.

## Performance trouble, NOT resolved (owner: "something wrong")
- First 1-seed sweep ran over 10 minutes. Fixes: `structuredClone` copied the whole run log (clone 0.42 ms to 0.013 ms), `allPieces` re-sorted on every call, parallel worker threads (identical results, tested).
- Measured: one random-grown week costs 1 to 2 ms (173 pieces at week 80, 58 runs); one greedy move about 120 ms at week 40 (about 400 candidates).
- Sequential estimate was about 190 to 225 s CPU per seed (2-seed run took over 7 min wall). The **parallel 10-seed run used 17,000 s CPU in 29 minutes and had not finished**; it was killed by hand (PID started by Claude). Expected CPU was about 2,000 s. **Cause unknown.**
- Hypotheses, none tested: (1) greedy-grown layouts have far more runs per week than random-grown ones (the probe above was random-grown), so each simulated week costs much more; (2) a switch combination (`atWeekEnd`, `resolveEach`) is much slower; (3) 12 logical cores are 6 physical, plus GC contention across worker threads; (4) Slums or resource creation inflates piece counts under greedy play.
- **No progress output existed** during the long run; a progress line per finished group was added to `run.js` afterwards (tests still pass).

## Next session
1. **Diagnose before any big run:** play one greedy-grown run (seed 1, dense, default switches) sequentially with per-week timing, pieces and runs; repeat for each of the 4 switch combos; only then time one group in a worker. Set a wall-clock budget and a kill rule first.
2. If greedy is the cost: cap candidates per move (for example a random sample of 40 legal moves) and say so in the report; or lower weeks for the cascade measure.
3. Run 3 seeds, then 10, then 25 only if a median sits near its threshold. Read `out/<dir>/report.md`.
4. Task 10 checklist still open: check no NaN and no 100,000-run guard, hand spot-check 3 logged weeks (activate chain, signal chain, cap refusal), write `09-pass2-chain-slice-results.md` with verdicts exactly as the report says (do not soften a FAIL), add CM-73 to CM-76 to `01`, update `04` P5 and P6 for "slice only", add CQ-11 to `03`, add CL-6 (scope A, data rows, 30% bar with activate split) and the sample-size decision to the discussion board `#discuss` in the overview HTML.
5. Final whole-branch review (self-review, no subagent by project rule) and `finishing-a-development-branch`. Commit only if the owner asks.
6. Still open from before: owner review of files `00` and `05`; Forest_Bloom mapping (own gate).

## Lessons (also in playbook v3.12 section 4)
See playbook section "Bài học từ Pass 2 Combolands, 2026-12-15". Short form: number the bar with a worked example before asking approval; check a prediction cannot make the measure pass by construction; check every pre-registered bound can be violated under the implemented definition; time one unit before launching a sweep and print progress; state status with times and what is unknown.

## Update 2026-12-15 (review and fixes)
- Root cause of slow sweep: zero-score runs did not count toward the cap, so two Depots (plus Workshop) ping-ponged a Resource 100000 times (seed 2 dense greedy week 64), and every greedy look-ahead copy repeated it.
- Owner pick 1: every run that is not refused counts toward the cap (`countsWhenZero` now has no effect; key still accepted).
- Also fixed: `modify` bumps `s.rev` (stale passive targets), log `targets` sums over rules, effects skip pieces removed earlier in the same rule, `createPiece` removes an occupied layer with an event, sweep workers that exit without a message now fail the sweep instead of hanging.
- Tests 88/88. Greedy seed 8 to 25 s for 80 weeks. 2-seed parallel sweep 67 s; all guards 0. 50-seed sweep later done (27 min); results and Pass 3 in [2026-12-15-combolands-pass3-full-basis-session.md](2026-12-15-combolands-pass3-full-basis-session.md). **This file's 'Next session' list is superseded by that file.** Not committed.
- Open questions: activated `every` rule does not reset its wait; `enchant` is a dead stub; enclosure flood counts diagonal gaps as open.
