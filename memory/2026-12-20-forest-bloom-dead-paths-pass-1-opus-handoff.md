# Claude Opus handoff · Forest_Bloom · Dead paths, Pass 1

**Map how the 23 core words interact. Run only the bounded structural study below.** Read the [approved design](../docs/superpowers/specs/2026-12-20-forest-bloom-dead-paths-pass-1-design.md). Owner and Codex lead design and review. Claude implements the experiment, verifies it and reports. Keep the PC cool even if the report remains partial.

## Closed after report 4

See [Codex review and results](2026-12-20-forest-bloom-dead-paths-pass-1-results.md). All allocations below are spent. Keep the standing CPU budget for future work. Continue with the [approved Pass 2 handoff](2026-12-20-forest-bloom-dead-paths-pass-2-opus-handoff.md).

## Historical scope after report 3

**Read the [current execution brief](2026-12-20-forest-bloom-dead-paths-pass-1-replacements.md) first.** It supersedes all earlier run allowances, including report 3's proposal. Validate all setups before spending any slot. Run both arms of C2, C3, C6 and C7 only, up to **8 replacement executions plus 2 exact replays**. Keep C1, C4, C5, the census and the revised map. Pass 2 and vocabulary expansion remain on hold.

## CPU protection comes first

**Standing rule for all Forest_Bloom simulation passes, tests and reruns on this PC.** The owner monitors temperature and will flag problems. Do not track temperatures or wait for HWMonitor, CSV logging or a sensor preflight. This supersedes the original thermal instructions, including the blocker in the first source review.

- Run one below-normal-priority compute worker at a time. Keep tests, analysis and replays serial. Avoid overlapping workloads, parallel search, busy waits and full historical suites. Leave system power settings and unrelated processes alone.
- Target **50% of one logical processor** for the entire experiment. Measure combined user and kernel CPU time of experiment processes against wall time, without dividing by the machine's processor count. Use a monotonic clock. Work in small slices of at most 50 ms where practical. Sleep at least as long as the slice and extend the sleep if necessary so elapsed time covers at least twice the CPU time spent. Include runtime overhead. Split long batches and bound runaway fixtures.
- Check the last second of CPU time after each slice once a full second has elapsed. At **700 ms or more of CPU time in one second**, pause dispatch, rest for at least 2 seconds and halve the slice size. Stop and report if this repeats. If accounting fails, pause until it works again. This budget applies to our work across all cores combined. Brief peaks and unrelated applications can still push a logical processor above 70%.
- Save completed batches atomically and resume by stable key. Keep runs interruptible. On an owner heat warning or stop request, halt experiment work immediately, preserve the last complete checkpoint and wait for the owner to resume. Do not restart automatically.
- Check pacing with synthetic CPU and wall times, including the 700 ms threshold, repeated overrun and missing accounting. Never stress the CPU to test the guard. Report measured peak one-second CPU usage in single-processor units, throttling pauses, checkpoint and stop reason. Mark runs shorter than one second separately.

## Workspace and inputs

Work in `G:\Projects\Researchs\prototypes\forestbloom-sim`. Record Git status, current commit, Node version and input hashes. Reference simulator snapshot was `8a3c343` on main. Preserve local edits. Put all new work under `experiments/dead-paths/pass-1/`. Preserve the initial `SOURCE-REVIEW.md` as historical evidence. Its request for a temperature feed is obsolete. No dependency installs, production changes, branch operations, commits or pushes.

- Start with [grammar](../docs/explorations/forest-bloom-word-game/12-vocabulary-grammar.md), [previous map](../prototypes/forestbloom-sim/experiments/tree-generation/README.md) and [bounded generator](../prototypes/forestbloom-sim/experiments/tree-generation/lib.mjs).
- Check `src/vocab.js`, `rules.js`, `waves.js`, `season.js`, `boardbreed.js`, `economy.js` and `presets.js` against actual behavior. Document discrepancies. Prior results predate Shape D.
- For fixtures explicitly set `chainMode: 'waves'`, `scoring: 'd'`, `soilModel: 'scalar'`. Use recorded fixed cell values. Exclude soil writers from fixtures, including legacy `add to soil`. Assert soil unchanged before and after each run. Keep excluded rows visible in the census. No Potential, transfer, conversion, death deposits, depletion or upgrade mechanics.

## 1A. Correct the semantic audit

Resume from the initial source review. Write corrections in `SEMANTICS.md` before grouping candidates. Cite source lines and separate a grammar limitation, a compiler rejection, a runtime behavior and an omitted generator case. Resolve these findings explicitly.

| Initial claim | Correction to check |
|---|---|
| FBW-6, timers fire only at season end | A mature, awake timer rule can also answer an explicit activation. Check `waves.js` listeners and `season.js` countdown separately. |
| D4, Hawthorn reach is redundant | Activation identifies the listener by target ID. After activation, `selectTargets` still uses the rule's reach to choose who contributes 5 base points each. Keep effect ranges distinct. |
| D7 and D14, conditional aura status | `compileTree` rejects both conditional boost and conditional timer modification before `inertReason`. Distinguish unsupported from inert. |
| D9, later callers become wakers | Additional callers count only while the listener is due in the same wave. A previously fired timer seed cannot gain a later waker. Track the lifetime of `answered` and `waveDue`, including the shared season-end scope in `economy.js`. |
| Multiplier affects direct adds only | In Shape D, a relay with zero base can amplify absorbed points. Trace the reverse pass in `scoreRun`. |
| Blight always spreads next season | Check removal before versus after `ageAndBlight`. Trace whether the snag survives until spread, and whether eligible kin remain. |

For each family separate trigger, eligibility, effect reach, selection, operations, state changes, events and scoring. Keep the actual engine and the intended rule in separate columns where they differ.

Inventory all 23 `WORDS` by actor, slot, inputs, effects and constraints. Distinguish `SOIL_WORDS`, event values, tags and counters. Include world and player consumers even where their rules are hardcoded. List legal constructs the generator omits.

Reuse the saved 52,920 rows and their classifications. Preserve the original status and record study exclusions separately. Check inert reasons against current engine semantics. A compiler limitation proves nothing about gameplay value.

## 1B. Map causal connections

Group sentences by trigger, conditions, target kind, selection, effect sequence and relevant reach or filter differences. Explain any collapsed parameters. Index producers and consumers by event or state field. Join compatible families instead of comparing every pair of candidates. Retain member keys and rule references.

Label connections as **event**, **state**, **spatial**, **temporal** or **scoring**. Multiple labels may apply. Map forward activation and backward scoring separately. For each firing log base, absorbed, own multiplier, distinct in-run wakers, returned value and final root credit. Check that each actual waker receives an equal share of the value defined by Shape D. Count root credit only once.

For each family record incoming requirements, outgoing consumers, number of distinct connected families, blocking conditions and reachability from legal starting actions. Separate immediate reactions, delayed consequences, enabled actions and direct scoring. Trace aura effects and Shape D score flow even when no new event fires. Flag cycles that lack an entry point. Record possible duplicates and the precise conditions under which their effects match.

For each link mark engine-witnessed, inferred from a rule, impossible within specified bounds, or unresolved. Give a reason or trace ID. A hand-built board demonstrates local behavior. Claim reachability from play only with a legal setup sequence or proof. A missing partner in the preset roster can still exist in the grammar.

## 1C. Challenge the map with counterfactuals

Use matched deterministic boards with one positive case and one control per interaction below. Change one factor per pair. Hold body, tags, cell, seed and other rules fixed unless that field is the intervention. To isolate a sentence, disable only its effect on a clone and preserve the tree. Log divergent draws or later actions. Compare immediate results and delayed consequences. Keep hypothetical controls separate from legal play.

All earlier allocations are closed. Use only the four pairs and two replays in the [current execution brief](2026-12-20-forest-bloom-dead-paths-pass-1-replacements.md). The table below describes the original study. Keep at most 5×5 cells and 6 seasons per case. Record season mode, seed, board, actions, fired rules, state deltas and returned points. Use multi mode for store tests. Bound births and waves, flag truncated cases as unresolved.

| Interaction | Check |
|---|---|
| Tree removal and snag clearance | Distinguish `death` from `remove`. Check listener timing and when planting becomes legal again. |
| Activation and relays | Test eligible versus ineligible listeners, simultaneous versus later callers, and activation of a timer before its countdown expires. Check actual waker IDs and returned points. |
| Timer modification | Compare a timer that can be shortened with one already at its minimum. Trace the next fire. |
| Boost and direct scoring | Toggle a boost reaching a zero-base relay with positive absorbed points. Keep the downstream scorer outside the aura. Verify the change in root credit. |
| Birth | Check store outcome, event and any parent costs with and without an eligible partner. |
| Spatial constraints | Activate the same Hawthorn with two orthogonal and one diagonal living neighbours. Change only range-1 square to range-1 cross. Expect identical listeners and 15 versus 10 base points before multipliers. |

## Return evidence and stop

Save scripts, focused tests, corrected audit, coverage counts, family membership, edge table, small traces, manifest and `REPORT.md`. Include exact commands, completed and skipped work, input versions, CPU budget results and stop reason. Verify counts and unique keys independently from saved rows, validate edge references, replay a small sample within the fixture budget and check static soil. Report any failed checks.

Allow multiple roles per family, including productive, amplifying, connecting, preparing and regulating. Flag situational uses and redundancy separately. Reserve inert for a proof within the declared bounds. A failed search remains unresolved.

Summarize proven structural dead ends, meaningful terminal effects, situational blockers and unresolved economic questions separately. Suggest complementary combinations using current words. List gaps worth investigating for repair and opportunities for discovery within the future 35-word ceiling. Give one concrete owner decision. No new mechanics, roster tuning, large simulations or Pass 2 work.
