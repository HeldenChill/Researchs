# Forest_Bloom · Dead paths Pass 1 · Return to Claude

**Historical review of report 1.** See the [report 2 follow-up](2026-12-20-forest-bloom-dead-paths-pass-1-controls.md) for previous work and the [replacement brief](2026-12-20-forest-bloom-dead-paths-pass-1-replacements.md) for current authorization.

Owner approved revision before Pass 2. Use the [current handoff](2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md) including its [CPU budget](2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first). The first report cites the older brief at `3675da5`. The revised scope arrived in `285e736`. Both have the same simulator source.

## Evidence to preserve

Work inside `prototypes/forestbloom-sim/experiments/dead-paths/pass-1/`. Keep the initial source review and raw evidence intact. Preserve the first report as a separate snapshot before revising `REPORT.md`. The local `out/` is Git-ignored. Include compact evidence, input hashes and reproduction instructions outside that folder. Do not commit or push.

Codex checked 12 source hash prefixes, all 52,920 unique saved keys against their sentences, the status totals and the root-credit sums for all 19 traces. All traces record unchanged soil. The first report claims a full replay. If all 19 ran twice, that is 38 executions against a total cap of 24. There is no separate replay ledger. Do not assume five runs remain. **No new enumeration, game simulation or replay.** A paced read of saved data is allowed. Distinguish historical unmeasured CPU use from the new analysis. BelowNormal alone cannot document compliance.

## 1A and 1C corrections

Write `SEMANTICS.md` and update the report. Retain the initial review as history. Address each audit item in the handoff and these trace findings.

| Evidence | Required interpretation |
|---|---|
| F2d, F1c, F2a | Activation selects the listener by ID. The listener then uses its own reach to choose effect targets. Hawthorn scores 10 base for two targets in F1c and 15 base for three in F2a. The boards differ. Keep reach variants distinct. |
| F1a, F1b, F1c | F1c totals 30 from Rowan 20 and Hawthorn 10. F1a tests cell availability after the season, with no in-season replant. F1b logs three Remover firings and zero Vitality. |
| F2b, F3b | An aura cannot respond to activation. A negative timer adjustment at the minimum can be ineffective. Classify the pairing and conditions rather than rejecting the word. |
| F2c, F4c | A scorer with two wakers returns 20, split 10 each. For fixed inputs, value scales linearly with distinct in-run waker count. F4c's zero-base relay returns 15 from 10 absorbed × 1.5. No matched relay-off control was saved. |
| F3a, F3c | Four timer fires, three scoring, versus two fires, neither scoring. Willow's replacement is a conifer outside Oak's broadleaf filter. Do not attribute the score difference solely to cadence. |
| F5a–c | Single-season mode with hand settlement. No multi-placement store outcome was established. |
| F7 | Direct genome bypasses the sentence compiler. Distinguish validator, compiler and engine handling of a destination. |

List the missing matched Hawthorn shape pair, late versus simultaneous wakers, aura-off relay, matched timer control and multi-mode store checks. Do not invent missing waker IDs, state deltas or replay evidence. No gameplay decision about wider activation follows from F2d.

## 1B required deliverables

Use the saved `out/census/rows.json`. Reconcile 33,570 unsupported, 1,512 classified inert and 17,838 valid. Exclude 378 valid soil writers from the static-soil map, leaving **17,460**. Preserve all classifications and exclusion reasons. Never treat the entire unsupported set as meaningless.

### Independent checks against saved sentences

Codex grouped the included rows by `when` form and target kind, keeping each sentence key once. These counts check coverage. They do not imply that two members of a group behave identically.

| Trigger | Tree targets | Snag targets | Total |
|---|---:|---:|---:|
| Every N | 6,720 | 1,008 | 7,728 |
| On planted | 1,680 | 252 | 1,932 |
| On death | 1,680 | 252 | 1,932 |
| On remove | 1,680 | 252 | 1,932 |
| On activate | 1,680 | 252 | 1,932 |
| On birth | 1,680 | 252 | 1,932 |
| Always | 72 | 0 | 72 |
| Total | 15,192 | 2,268 | 17,460 |

Two cases deserve explicit handling.

1. The 1,932 `on activate` sentences include 984 add, 408 remove + add, 204 remove, 168 activate and 168 create child. All five effect groups need target selection after the listener wakes. Collapsing their reach at the listener stage would discard the information needed to compare them.
2. Among 648 valid snag-targeted remove + add sentences, 324 read target age and 324 add a fixed amount. The age read uses `cell.tree?.age ?? 0` in `waves.js`. A snag has no living tree. The zero-valued add leaves a working remove step that can emit an event, reopen a cell and return downstream points. Compare against the 324 snag-only removal sentences before proposing grammar restrictions. Distinguish a redundant step from an inert sentence.

Dropping only the age-based add from each of those 324 sentences and comparing all remaining sentence fields produced 324 unique matches against the removal-only group, with zero unmatched keys. This is a structural comparison. It does not establish identical behavior after breeding or mutation.

The independent saved-data checks used one below-normal priority process at a time, peaked at 25% of one logical processor over a sampled second and required zero pauses. This measurement applies only to the review.

Produce a reproducible family index, membership for all 17,460 included keys, and directed edges with the five connection types in the handoff. Use compact grouped joins with explicit conditions. Preserve distinctions needed to reconstruct the effect of reach, timing, tags, selection and step order. Mark rule inference separately from observed edges. Include world and player entry points, return scoring, blockers and unresolved cycles. Verify membership uniqueness, coverage, edge references and counts. Save the paced analysis script, checks, manifest and summary. Name any missing evidence. Stop after Pass 1 review material.
