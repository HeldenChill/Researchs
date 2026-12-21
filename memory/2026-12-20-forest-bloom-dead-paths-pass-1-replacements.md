# Forest_Bloom · Pass 1 · Approved replacements after report 3

**Closed after report 4.** Eight case slots and both replay slots were spent. See [verified results](2026-12-20-forest-bloom-dead-paths-pass-1-results.md).

Claude implements and runs the four replacements. Owner and Codex review. Use the [standing CPU budget](2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first) throughout. The owner monitors temperature. Work only in `prototypes/forestbloom-sim/experiments/dead-paths/pass-1/`. Preserve report 3, its scripts and `evidence-v3/`. Save the new ledger, inputs and results under `evidence-v4/`. No production edits, new mechanics, installs, commits, pushes or Pass 2 work.

**New budget only: eight case executions and up to two exact replays.** All prior slots are closed. Retain C1, C4 and C5 without rerunning them. Use new results on both sides of each replacement. Report 3's proposed list omits the matching C2 and C6 controls.

## Before spending any slot

1. Run the 13 synthetic limiter tests serially with the current limiter. Confirm the 720 ms regression pauses, a second overrun stops, and missing accounting pauses work. Run one below-normal-priority worker. Target 50% of one logical processor, pause at 700 ms per second, stop on a repeated overrun or owner heat warning.
2. Build all eight setups as data. Validate the exact runtime genomes, countdowns, tags, reach, occupancy, payment and action schedules **without executing the engine**. Save the validated inputs and a field-by-field diff for each pair. Require matching seeds, tree IDs and order, initial state, draw sequence inputs and actions except the single intervention listed below. Use those validated inputs for execution.
3. Check runtime names against the emitter and listener. Reject raw `on: 'planted'` in a runtime genome. Reject countdowns outside 1 through the effective period. Reject empty action lists on any potential breeding parent and check that forced breeding has exactly one eligible living partner. Prove these checks reject the old C2, C3, C6 and C7 setup mistakes using data-only negative tests. Reject unrelated pair differences too.
4. Fix any validation failures before engine entry. No trial games, warm-up fixtures or hidden runs. Keep multi mode, waves, Shape D, fixed scalar soil, no soil writers, mutation disabled, 5×5 board and at most six seasons.

## Cases and expected observations

| Slots | Matched setup and single intervention | Evidence to record |
|---|---|---|
| C2-due, C2-late | Give B `every: 3` in **both** arms. Only B's starting countdown differs, 1 versus 3. A is due and targets B and S. B targets only S. S is eligible but not due. Keep all multipliers at 1. | Due arm predicts S fires once with A and B as wakers, 20 split equally. Late arm predicts S fires once with A as sole waker, 10. Record the later B → S event and whether it adds a waker or triggers another fire. |
| C3-on, C3-off | Caller uses runtime `on: 'neighbor planted'` in both arms. Toggle only its activation step. Keep timer T at period and countdown 3. Place next to Caller before season end. | Require Caller to wake in both arms. Compare T's placement fire, countdown before and immediately after placement, then each natural tick through its next scheduled fire. |
| C6-on, C6-off | Use the same valid partner with a nonempty harmless rule in both arms. Give Linden a common valid step in both arms and toggle only the extra forced birth step. Keep exactly one partner, disable unrelated board breeding and avoid a chooser that changes when breeding is disabled. | Check the actual partner, both lifespan deltas, birth event, pending child, store settlement, seed ID and first usable season via `availableSeeds`. Record any common scoring separately. |
| C7-on, C7-off | K uses runtime `on: 'neighbor planted'` in both arms. Toggle only the clearer's snag removal. Use identical available cards and payment for a second placement through `play` in the same season. | Require K to remove the victim in both arms. Verify death and snag before comparing clearance. Check a free cell versus a surviving snag, successful payment of cost 1 versus rejection with unchanged resources. A living victim invalidates the comparison. |

Treat these as predictions. Check observations independently. Separate a mistaken setup from an unexpected engine result. Keep any diagnostic-only disabled steps clearly identified.

## Ledger and review

Reserve R1 for C2-late and R2 for C6-on to check late attribution and deterministic breeding. Replay only a completed, correctly configured case. Leave a replay unused if its case is invalid. Persist a unique slot and input hash before each execution. Count every started slot, including crashes and interruptions. Never recycle slots or use replay slots for repairs. Resume only unused slots after checking the existing ledger.

Record case and arm in fire IDs, actual waker IDs, target IDs, event order, before/after state, root credit, returned shares and soil snapshots. Recompute each share and root total from saved traces. Check wakers belong to earlier waves of the same run and replays match originals after excluding timing and ledger metadata. Preserve the distinction between synthetic board observations and legal reachability from game start.

Return report 4, scripts, validation results and pair diffs, ledger, traces, return graph, hashes, focused checks, measured CPU statistics and missing evidence. Carry forward the three accepted pairs and label the four replacement outcomes individually. Stop for review.
