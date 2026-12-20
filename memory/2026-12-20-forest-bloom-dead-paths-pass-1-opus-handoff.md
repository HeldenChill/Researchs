# Claude Opus handoff · Forest_Bloom · Dead paths, Pass 1

**Map how the 23 core words interact. Run only the bounded structural study below.** Read the [approved design](../docs/superpowers/specs/2026-12-20-forest-bloom-dead-paths-pass-1-design.md). Owner and Codex lead design and review. Claude implements the experiment, verifies it and reports. Keep the PC cool even if the report remains partial.

## CPU protection comes first

Use the owner's **CPUID HWMonitor**. These conservative thresholds are project choices for this run. [Intel lists 100 °C Tjunction for this i7-14700KF](https://www.intel.com/content/www/us/en/products/sku/236789/intel-core-i7-processor-14700kf-33m-cache-up-to-5-60-ghz/specifications.html). Never aim for that temperature or test the limits by heating the CPU.

1. Check for live readings before enumeration, engine fixtures, tests or verification. HWMonitor 1.68 was installed at `C:\Program Files\CPUID\HWMonitor\HWMonitor.exe`. [CPUID documents CSV logging](https://www.cpuid.com/softwares/hwmonitor.html). Prefer a live local CSV. Inspect the actual header, units, update interval and advancing sample times. Cross-check against the CPU's current **Value** column in HWMonitor. Read CPU Package in °C and use the hottest of package and any available current core temperatures. Exclude historical Min/Max columns, GPU and motherboard readings. Never infer temperature from CPU usage.
2. Require an independent, lightweight monitor while work runs. Poll every second, check every new sample and check before dispatching work. Require fresh samples at least every 5 seconds. If no validated feed is available, continue source review, experiment authoring and documentation only. Report what is needed to enable live HWMonitor logging. Never run unattended from a screenshot or old export.
3. Use one below-normal-priority compute worker, serial tests and short resumable batches. No parallel searches, overlapping runs, spin waits or full historical suites. Limit active work to 1 second per batch followed by at least 1 second of sleep. Enforce a worker timeout for runaway fixtures. Keep the monitor responsive even during synchronous work. Save completed batches atomically, discard interrupted batches and resume by stable key. Only stop processes you launched for this experiment.

Apply the most restrictive matching rule first. Evaluate the peak of all new samples since the last check. Issue permission for one short batch at a time. The worker must exit on loss of the monitor heartbeat. A normal rest between batches does not require a new startup period.

| Observation | Action |
|---|---|
| Missing, ambiguous, invalid or stale feed, monitor failure, or thermal throttling reported | Stop the worker immediately. Preserve the last complete checkpoint. Require a new validated preflight. |
| Any reading ≥85 °C | Stop the run immediately. Report the peak and last completed batch. No automatic restart. |
| Running at 75 °C or above but below 85 °C | Interrupt compute immediately. Keep monitoring while idle. Count one pause per transition from running to paused. End the run on a second pause. |
| Starting or resuming after a pause | Require 30 continuous seconds of fresh readings below 65 °C. Reset the cooldown at 65 °C or above. End the attempt after 5 minutes without qualifying. After a heat pause double the rest interval. |
| Already running below 75 °C | Continue within the batch limits. |

Test the monitor logic first with a tiny synthetic stream and a mock worker only. Cover 65 °C resetting cooldown, 75 °C pausing, recovery, a direct jump to 85 °C, stale timestamps, malformed rows, monitor loss and a second pause. Verify a failed monitor cannot leave compute running. Never substitute mock readings for the live preflight. Do not install drivers, change system power or cooling settings, disable protections or alter unrelated processes.

## Workspace and inputs

Work in `G:\Projects\Researchs\prototypes\forestbloom-sim`. Record Git status, current commit, Node version and input hashes. Reference simulator snapshot was `8a3c343` on main. Preserve local edits. Put all new work under `experiments/dead-paths/pass-1/`. Keep raw hardware logs local and outside deliverables. No dependency installs, production changes, branch operations, commits or pushes.

- Start with [grammar](../docs/explorations/forest-bloom-word-game/12-vocabulary-grammar.md), [previous map](../prototypes/forestbloom-sim/experiments/tree-generation/README.md) and [bounded generator](../prototypes/forestbloom-sim/experiments/tree-generation/lib.mjs).
- Check `src/vocab.js`, `rules.js`, `waves.js`, `season.js`, `boardbreed.js`, `economy.js` and `presets.js` against actual behavior. Document discrepancies. Prior results predate Shape D.
- For fixtures explicitly set `chainMode: 'waves'`, `scoring: 'd'`, `soilModel: 'scalar'`. Use recorded fixed cell values. Exclude soil writers from fixtures, including legacy `add to soil`. Assert soil unchanged before and after each run. Keep excluded rows visible in the census. No Potential, transfer, conversion, death deposits, depletion or upgrade mechanics.

## 1. Audit coverage without a pairwise search

Inventory all 23 `WORDS` by actor, slot, inputs, effects and constraints. Distinguish `SOIL_WORDS`, event values, tags and counters. Include world and player consumers even where their rules are hardcoded. List legal constructs the generator omits.

Stream `enumerate()` through `classify()` once in batches. Reconcile the historical 52,920 raw candidates with current bounds, duplicate keys and counts of invalid, unsupported, inert and valid rows. Preserve the original status and record study exclusions separately. Check inert reasons against current engine semantics. A compiler limitation proves nothing about gameplay value.

Group sentences by trigger, conditions, target kind, selection, effect sequence and relevant reach or filter differences. Explain any collapsed parameters. Index producers and consumers by event or state field. Join compatible families instead of comparing every pair of candidates. Retain member keys and rule references.

## 2. Map and challenge the connections

For each family record incoming requirements, outgoing consumers, number of distinct connected families, blocking conditions and reachability from legal starting actions. Separate immediate reactions, delayed consequences, enabled actions and direct scoring. Trace aura effects and Shape D score flow even when no new event fires. Flag cycles that lack an entry point. Record possible duplicates and the precise conditions under which their effects match.

For each link mark engine-witnessed, inferred from a rule, impossible within specified bounds, or unresolved. Give a reason or trace ID. A hand-built board demonstrates local behavior. Claim reachability from play only with a legal setup sequence or proof. A missing partner in the preset roster can still exist in the grammar.

Use tiny deterministic boards with one positive case and one control per interaction below. Reuse fixtures across families. Cap the initial study at 24 fixture runs, at most 5×5 cells and 6 seasons each. Record seed, board, actions, fired rules, state deltas and returned points. Bound births and waves, flag truncated cases as unresolved.

| Interaction | Check |
|---|---|
| Tree removal and snag clearance | Distinguish `death` from `remove`. Check listener timing and when planting becomes legal again. |
| Activation and relays | Test eligible target versus an ineligible one. Check multiple wakers, one fire per run and returned points. |
| Timer modification | Compare a timer that can be shortened with one already at its minimum. Trace the next fire. |
| Boost and direct scoring | Compare matched positions in and out of aura. A terminal scorer can contribute Vitality. |
| Birth | Check store outcome, event and any parent costs with and without an eligible partner. |
| Spatial constraints | Demonstrate a blocked connection becoming legal by changing only reach, placement or a filter. |

## 3. Return evidence and stop

Save scripts, focused tests, coverage counts, family membership, edge table, small traces, manifest and `REPORT.md`. Include exact commands, completed and skipped work, input versions, last checkpoint, monitor source, peak observed °C, pause count and stop reason. Verify counts and unique keys independently from saved rows, validate edge references, replay a small sample within the fixture budget and check static soil. Report any failed checks.

Summarize proven structural dead ends, meaningful terminal effects, situational blockers and unresolved economic questions separately. Suggest complementary combinations using current words. List gaps worth investigating for repair and opportunities for discovery within the future 35-word ceiling. Give one concrete owner decision. No new mechanics, roster tuning, large simulations or Pass 2 work.
