# Gemini handoff · Forest_Bloom Soil v1 · Pass 4

**Execute this simulation pass only.** Implement the experiment, run it, verify it and report. The owner and Codex decide gameplay changes. Read the [short design brief](../design/2026-12-19-forest-bloom-soil-pass-4.md) first, including its three linked sources. Work in the existing local checkout at `G:\Projects\Researchs`. Several required files exist only in the working tree.

## Global constraints

- Implement tasks in order. Never skip an expected failure. Never change expected values to make a test pass. If an exact source anchor is missing, stop and report the difference. Tick a step only after observing its result. Mark anything unobserved PENDING with a reason.
- Create files only in `prototypes/forestbloom-sim/experiments/soil-v1/pass-4/`. Preserve all existing edits, earlier outputs, art and memory. No engine, production roster, UI, config or earlier experiment edits. No commits, push, merge, checkout, reset, clean, deletions, dependency installation, elevation, external services or changes to processes, ports or security settings. Stop on unexpected destructive steps or conflicting files.
- Node ES modules, existing dependencies only. Use the actual simulator, no formula substitutes. Keep `soilChargeCaptured: true` explicit. The historical helpers in `../lib.mjs` use older timing unless overridden. Do not run earlier scripts that overwrite saved results.

## Task 0 · Verify checkout

**Interfaces** — PowerShell from repository root, then simulator root.

1. Run `git status --short --branch`, `git log -1 --oneline` and `node --version`. Expected branch `feat/forestbloom-soil-v1`, reference commit `40dce3d` plus local changes. Node 24.12.0 was used previously. Do not switch branches. Check that pass 3 and the captured-timing changes are present. If only the old commit is available, stop.
2. From `prototypes/forestbloom-sim`, run `npm.cmd test` and `node experiments/soil-v1/pass-3/check.mjs`. Expected baseline 177 passing and the pass 3 comparison passing. Report any baseline failure. Inspect `src/soil.js`, `src/waves.js`, `src/soil-examples.js`, `src/reach.js`, and pass 3's `supply.mjs`, `run.mjs`, `summarize.mjs`. Check `../pass-2/games.mjs` for the planner implementation.

**Review focus** — baseline gates and working-tree inputs. Preserve the actual revision and commands in the report.

## Task 1 · Verify where P goes

**Interfaces** — new `transport.mjs` exports `setDirection(genome, mode)` returning a cloned mover genome, with mode one of `idle`, `pull`, `push`. New `transport.test.mjs` uses `node:test`. Work from pass-4 for remaining commands.

1. Test first. Use an identity stub returning a clone and run `node --test transport.test.mjs`. Expect idle and push tests to fail because the stub leaves the inward transfer active. A missing import is not evidence.
2. Implement the three variants on the example mover from pass 3. Keep the name, tags, trigger, target kind, reach, lifespan and card slot identical. Replace only its first rule's single transfer step. Idle uses `{ verb: 'transfer', dir: 'in', amount: 0 }`, pull uses `dir: 'in', amount: 2`, push uses `dir: 'out', amount: 2`. Throw on unknown modes or an unexpected rule. Check the original card is unchanged.
3. Use `state({ boardSize: 7, soilChargeCaptured: true })` from `../lib.mjs` on flat land. Mover at (3,3), converter at (3,2), both every season, `kind: 'cells'`. Converter targets self and range-1 cross, converts 1 each. Use real `runSeason(s, null)`. Seed exactly 2 P at one of the two cells.

**Expected-value reasoning.** With P on the converter, pull moves both units into the mover, then conversion spends 1 there. The mover ends with 1 P and 0.25 Mc, the converter with zero of each. Idle leaves 1 P and 0.25 Mc on the converter. With P on the mover, push sends 2 to the north cell first, leaving 1 P and 0.25 Mc on the converter. One unit times k = 0.25 gives 0.25 Mc. Neither tree scores. Verify both cell ledgers, transfer totals and no extra P. Rotate the converter south and explain the changed outcome from actual traces.

**Review focus** — tests for direction, original-card isolation, no double spending and rotation. Run the tests again and save at least one actual trace per direction.

## Task 2 · Run matched games

**Interfaces** — new `simulate.mjs`, `run.mjs`, `games.jsonl`. Export `simulate(seed, bot, delta, reach, mode)` returning a pass 3 row plus reach, mode and transfer diagnostics. Use `cross` and `square` for converter reach. Reuse the pass 3 planner and setup.

1. In the new simulator file copy the complete `simulate` function from `../pass-3/supply.mjs` with its required imports. Import `setup` from that module. Replace the exact signature `export function simulate(seed, bot, delta, arm) {` with the new signature above. Immediately before `const s = setup(seed, bot, delta, arm);` define `const arm = reach === 'cross' ? 'baseline' : 'convertOnly';`. Validate inputs. Immediately after setup replace the sole `Ex Transfer` pool entry with the clone returned by `setDirection`. Only converter reach changes across the two reach groups.
2. Test that pull reproduces pass 3 for farmer seed 1201 at δ = 0.75, both baseline and convertOnly. Compare actual V, initial P, converted P, P moved, Mc depleted, hands and boards against the corresponding saved rows in `../pass-3/games.jsonl`. Idle must move zero P. Expect failure with the previous unmodified loop before wiring the selected direction.
3. Run fresh seeds 1301–1330 for farmer (80 seasons) and 1301–1312 for plan8 (40 seasons). Cross both converter reaches with all three mover modes and δ values 0.5 and 0.75. Keep k = 0.25, ordinary legacy 4, the scarce roster and captured timing. Run `node run.mjs` from pass-4. Use deterministic row order and bounded workers as in pass 3. Never overwrite pass 3.
4. Include seed, bot, δ, reach, mode, seasons, V, initial P, deposited and death P, converted, transferred, depleted, unused P, unused P on untargeted cells, peak Mc, both ledger residuals and both history hashes. Count positive transfers, empty attempts and games without transfers separately. Label zero-amount idle actions as disabled. Preserve per-operation source and destination in selected traces.

**Expected-value reasoning.** Two rates × two reaches × three modes × (30 + 12) seeds gives 504 distinct games. Pull repeats the previous rules. Idle preserves the card but requests zero P. A positive amount transferred in idle indicates a broken control. A repeated seed across treatments is one paired observation.

**Review focus** — test saved pull rows, zero movement in idle, unique case coverage, initial state equality, finite scores and absolute P and Mc ledger residuals below 1e-6. Verify farmer hand and board hashes. Flag differences and diagnose before claiming fixed placements. Planner histories may diverge.

## Task 3 · Runtime evidence and handback

**Interfaces** — new `summarize.mjs`, `results.md`, `traces.jsonl`, `REPORT.md` and a run manifest with revision, changed inputs, Node version, parameters, seeds, commands and artifact hashes.

- Test summary pairing on a small hand-checked sample. Reject missing or duplicate pairs. Run `node summarize.mjs` against actual output. Compare pull and push against idle and each other within each bot, rate and converter reach. Give paired median changes, wins/ties/losses, ranges, unchanged histories, and number of games where a mover actually fired. Keep all games in the main comparison.
- Replay one helpful and one harmful transfer case if present. Trace the affected cells through conversion and a productive fire or end of play. A transfer count alone cannot prove that the same P produced a score. Report orientation bias and missing opportunities. Do not claim an optimal direction or a player preference.
- Run `node --test transport.test.mjs`, rerun `npm.cmd test` from the simulator root and inspect `git status --short`. Verify output files on disk and read the generated tables. Count the games independently. Report exact failures or skipped items.
- Return report path, changed files, test counts, reproduced controls, findings, limitations and one recommended next decision. Stop after this pass. Leave all balance decisions to the owner.
