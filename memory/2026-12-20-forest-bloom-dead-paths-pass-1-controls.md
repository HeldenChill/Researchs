# Forest_Bloom · Pass 1 · Approved follow-up to report 2

**Closed after report 3.** All 18 slots were spent. Use the [replacement brief](2026-12-20-forest-bloom-dead-paths-pass-1-replacements.md) for current authorization.

Claude implements and runs this follow-up. Owner and Codex review the evidence. Follow the [standing CPU budget](2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first) and [design](../docs/superpowers/specs/2026-12-20-forest-bloom-dead-paths-pass-1-design.md). The owner tracks temperature. Leave HWMonitor alone.

Work only under `prototypes/forestbloom-sim/experiments/dead-paths/pass-1/`. Preserve report 2 and its evidence before producing the revision. Use a new output directory outside ignored `out/`. Keep the existing census, engine, roster and gameplay rules unchanged. No installs, commits, pushes, Pass 2 work or vocabulary expansion.

## 1. CPU limiter must pass before new fixtures

Use injected clocks and mock sleeps. Record the regression before the fix and after it. No stress testing.

1. Start at wall 0 and CPU 0. Advance both 50 ms, tick and let the limiter sleep 50 ms. Advance wall alone 500 ms. Advance wall and CPU together 720 ms and tick. At wall 1,320 ms the last second contains **720 ms CPU**. The old limiter reported 567 ms and missed the pause.
2. The corrected limiter must pause before dispatching more work, rest at least two seconds and halve its slice. Do not dilute a one-second burst by dividing by a longer interval. When samples straddle the boundary, conservatively include uncertain CPU time and label the estimate as an upper bound. Sample after sleeps and before finishing. Bound synchronous sections and pace reads, analysis, verification and writes.
3. Test exact 700 ms, a known below-limit case, the first partial second, irregular sampling, missing accounting, final partial slice and a second overrun more than 10 seconds later. The second overrun in the same run must stop it. Never reset the overrun count on elapsed time alone. Missing accounting pauses work. Include child CPU or avoid child processes during measured work.
4. Save the focused test results and a run record for the limiter. If any guard test fails, correct it before starting fixtures. A short run has no full-second peak. Report its duration and CPU time separately.

## 2. Correct the map using saved data

- Keep the verified 17,460 included rows, 5,328 structural families and 324 redundant-step pairs as reference checks. Distinguish a possible trigger path, a legal sequence reaching a trigger, and a legal sequence producing the intended effect. A preset board demonstrates local behavior only. Record the starting roster, tag availability, timing, selection and board constraints for claims about play. Unresolved cases stay open.
- Revisit the 2,376 families requiring conifer or flowering targets. For example, F957 can hear planting while finding no conifer on a board restricted to generated broadleaf trees. A different roster can change this. Separate generated-only, roster and breeding assumptions. Label connectivity counts as candidate links unless compatibility is checked. Withdraw universal reachability and cycle-entry claims without corresponding evidence.
- Distinguish the static score rule from actual return paths. All 5,280 old backward entries point to `V:root`. They cannot identify who received a share. Keep static links conditional on the listener and caller relationship. Use the new traces to construct a separate directed graph from each fired listener to its actual in-run wakers. Root credit applies only when no in-run waker exists. Keep the 19 old traces labelled as lacking waker IDs.

## 3. Seven pairs, at most 14 fresh executions

Use waves, Shape D, fixed scalar soil, no soil writers and deterministic seeds. At most 5×5 cells and six seasons per execution. Keep positions, tags, ages, bodies, draws and rules matched except for the stated intervention. Label synthetic setups explicitly. Record differences between predictions and observations.

| Pair | Only change | Check |
|---|---|---|
| C1 · Hawthorn | Change the activated listener's range-1 square to cross. | Same listener ID and activation. Two orthogonal and one diagonal living neighbours give 15 versus 10 base. |
| C2 · Waker timing | Change only the initial countdown of activator B. A is due and targets both B and scorer S. B targets only S. S is eligible but not due. | When B is due, A and B wake S together. Otherwise A wakes B and S together and B's later call to S is ignored. Verify S fires once with two versus one distinct wakers. Use unit multipliers and S base 10. Check all returned shares. |
| C3 · Early timer | Enable or disable the activation step on the same caller during a multi-mode placement. | Before season end, the timer fires on activation only. Capture its countdown before and after placement, then through the next natural tick. |
| C4 · Relay boost | Enable or disable the aura on the same tree beside a zero-base relay. | Keep the downstream scorer outside the aura. With 10 absorbed and no other boosts expect 15 versus 10 root credit. |
| C5 · Matched timer | Enable or disable Willow's shortening aura while preserving its broadleaf body. | Keep Willow alive for the full comparison. Record initial countdown, effective period, target list, fires and productive fires separately. |
| C6 · Store | Enable or disable the forced birth step, preserving both parents and preventing unrelated board breeding. | In multi mode check both lifespan changes, birth event, settlement into store and earliest usable season. Distinguish pending child from usable seed. |
| C7 · Replant | Enable or disable the snag clearing step, preserving its tree. | Trigger removal from the first placement. Attempt a second legal-cost planting on the same cell before season end. Provide identical valid payment and card access. Record occupancy, acceptance or rejection and resource changes. |

Before running, persist a ledger with one unique slot per case and **up to four additional exact replays**. Reserve replay slots for both C2 arms, boosted C4 and successful C7. Log each start before engine entry, including interrupted or failed attempts. Never silently retry, reuse a spent slot, rerun the old suite or count a replay as a fresh case. Stop at the relevant cap. The earlier 38 reported executions remain historical and separate.

## 4. Evidence for review

Give each fire a unique ID scoped by case, season, placement or end-season run, wave, tree and rule. Store actual waker fire IDs, base, absorbed value, own multiplier, returned value, shares, root credit, target IDs, state deltas and relevant event order. Use experiment-local tracing. Preserve attribution uncertainty where simultaneous actions prevent an exact per-fire delta.

Independently check each waker reference points to an earlier wave in the same run. Recalculate value as (base + absorbed) × own × max(1, distinct in-run wakers). Check equal shares, incoming sums at each caller, root credit against the Vitality change, unchanged soil and deterministic replay equality excluding timing metadata.

Return a corrected report, scripts, tests, revised map, matched comparisons, observed return edges, execution ledger, input and output hashes, CPU records, exact commands and unresolved findings. Report skipped controls honestly. Stop for review before Pass 2.
