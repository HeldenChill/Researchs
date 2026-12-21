# Forest_Bloom · Dead paths Pass 2 · Independent review · 2026-12-20

Reviewed the [report](../prototypes/forestbloom-sim/experiments/dead-paths/pass-2/REPORT.md) against the [approved brief](2026-12-20-forest-bloom-dead-paths-pass-2-opus-handoff.md) and saved evidence. [Standing CPU budget](2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first). No gameplay, replay or new pass run during review.

**Owner decision · 2026-12-20.** Recommendation approved. Keep current mechanics, balance and 23 core words. Pass 2 closed. No Pass 3 approved.

**Follow-up verified.** Claude appended [Corrections after review](../prototypes/forestbloom-sim/experiments/dead-paths/pass-2/REPORT.md#corrections-after-review-2026-12-20) to the original report. Read the appendix and this review first. The original headline, replay wording and binary owner question remain in the historical text.

**Review finding.** Triggering the chain pays immediately against the restricted Keep policy. Spending more to replant has situational value.

## What the comparisons establish

The scanner found a qualifying decision in 4/24 ordinary and 19/24 deliberate histories on the same seeds. All 23 first opportunities opened the cell and accepted the successor. Preparation also changes the board. These conditional comparisons do not price the preceding setup or estimate the payoff of adopting the builder from an empty board.

In deliberate play, Replant beat Keep 19/19 immediately, median +60 Vitality. [Keep](../prototypes/forestbloom-sim/experiments/dead-paths/pass-2/lib.mjs#L360) forbids planting beside **any** waker, including unrelated Aspens. Keep and Wait scored zero immediately in all 23 decisions. Save makes the identical trigger and skips the successor. It retained all of the immediate gain in 19/19 deliberate cases. On route A it saved two payment seeds after paying one to trigger. On B it saved one. Seed 2218 also planted a store card as the trigger.

| Replant minus rival, deliberate | Immediately, W/T/L | First season end, W/T/L | Six ends native, median and W/T/L | Six ends matched, median and W/T/L |
|---|---|---|---|---|
| Same successor elsewhere | 0/14/5 | 3/7/9 | 0 · 9/1/9 | +20 · 12/1/6 |
| Save payment | 0/19/0 | 4/15/0 | 0 · 9/1/9 | +20 · 11/0/8 |
| Keep | 19/0/0 | 13/4/2 | −5 · 9/0/10 | +10 · 10/0/9 |
| Wait | 19/0/0 | 13/4/2 | +42.5 · 12/0/7 | +145 · 12/0/7 |

**Exploratory finding.** In all four first-end gains over Save (2203, 2217, 2218, 2222), Fig removed the new tree by the first end and the gain was +20. In the first three, Replant beat every rival. On 2222 it lost to Elsewhere by 20 and Keep by 50. The saved summaries show association. Those seeds lack full reaction traces to assign the +20 to a particular fire.

At six ends, Replant strictly beat every rival in 2/19 native decisions and 3/19 matched. Only **2203** won under both. Its Willow died at the first end. Replant still led Save by 20 at six ends in both conditions. By twelve ends it trailed Save by 170 native and led by 460 matched. This is a concrete use for a short-lived successor. Strict wins over all rivals are a post hoc check, not the primary outcome.

Split the routes. With Fig newly planted (11 deliberate decisions), six-end site medians were +40 native and +5 matched. With Fig already present (8), they were −55 and +27.5. Native Wait recorded age deaths in 9/11 and 1/8 respectively. Only 6/19 recorded both age death and later replacement. The other Wait outcomes include competing removals or no recorded replacement within the horizon. In ordinary play the six-end site comparison won 4/4 under each draw condition. Four selected decisions are too few to generalize.

## Corrections and limits

- **Survival.** [Ordinary 2224](../prototypes/forestbloom-sim/experiments/dead-paths/pass-2/evidence/continuations/C_H_ordinary_2224_native_replant.json) paid one seed for Oak, gained 130 during placement and had no tree left there when play returned. [run.mjs line 76](../prototypes/forestbloom-sim/experiments/dead-paths/pass-2/run.mjs#L76) reads the ID after reactions. Both ID and fate are null. Count 23 accepted placements, 22 still present immediately. Of ten broadleaf successors, eight have recorded same-Fig kills by end two, one vanished during placement and one aged out. The missing event has no saved killer ID. The 13 other successors had no recorded Fig kills.
- **Ambiguous targets.** [Route A](../prototypes/forestbloom-sim/experiments/dead-paths/pass-2/lib.mjs#L201) stores earlier ambiguous sites separately when a unique candidate is found. At least 16 additional ordinary and eight deliberate checkpoints show this in their best candidate. The reported 13 and zero count flagged checkpoints only. The scan stops early. Its failure stages cannot identify every missing prerequisite.
- **Scoring.** In [2212](../prototypes/forestbloom-sim/experiments/dead-paths/pass-2/evidence/traces/C_H_deliberate_2212_native_replant.json), Aspen received 60 from Fig (40 plus Rowan's 20) and 10 from Oak. In ordinary 2210, Fig and Rowan supplied only 30 of 360. A root total includes the whole network.
- **Reversals.** Two ordinary native Keep comparisons reversed between six and twelve ends (2201 and 2216). The report says three. Excluding ties, deliberate site reversals were four native and eight matched. The analysis counts moves to or from zero as sign changes.
- **Audit scope.** [audit.mjs](../prototypes/forestbloom-sim/experiments/dead-paths/pass-2/audit.mjs#L88) compares final snapshot hashes. It does not prove byte equality of full traces. The four replays appear in the audit output without pre-entry ledger slots. [Preflight](../prototypes/forestbloom-sim/experiments/dead-paths/pass-2/preflight.test.mjs#L28) exercised study seeds before manifest lock. Its recorded TAP output predates the manifest. No evidence of outcome-based selection found. The 301 recorded slots describe the study dataset, not every engine invocation.
- **CPU.** Main run recorded 0.495 of one CPU, peak upper bound 610 ms in a rolling second, zero pauses. Test CPU was unrecorded. [Analysis](../prototypes/forestbloom-sim/experiments/dead-paths/pass-2/analyze.mjs#L94) finished pacing before writing and hashing results. Its short-run record shows 108 ms CPU in 72 ms wall. Full budget compliance cannot be certified. No further replays available under this brief.

## Independent checks

Verified 11 published hash prefixes, 19 manifest code hashes, all 301 [ledger](../prototypes/forestbloom-sim/experiments/dead-paths/pass-2/evidence/ledger.json) input and output hashes and four trace prefixes. Checked 48 histories, 23 first decisions, 230 continuations, 6,926 logged plays, payment and store accounting where balances were saved, root totals, player and automatic gains, and all 920 [paired differences](../prototypes/forestbloom-sim/experiments/dead-paths/pass-2/evidence/paired.json) plus 80 group summaries. Recomputed 1,265 matched future hand hashes from the specified streams. Native hands diverged in every group. All 94 saved trace entries satisfy the fire value formula and root totals match both saved seasons in each trace. Full branch snapshots, native card sequences and per-season soil values were not persisted for independent inspection.

Final combined evidence check was a short run with one below-normal-priority worker, 140 ms CPU over 385 ms wall, first partial second 140 ms, no pauses or accounting failures. Earlier short checks used the same limiter. One preliminary read reported 61 ms CPU over 104 ms wall. Added rest for subsequent checks. Stopped after saved-evidence review.

## Verification of Claude’s corrections

The owner asked for a second check after the appendix appeared. Codex checked all nine items against the saved evidence and source. The eleven published script and evidence hash prefixes still matched. The read-only check made 33,643 assertions with zero failures. That count includes repeated accounting checks across the same cases. The check used one below-normal-priority worker for 446 ms wall and 157 ms CPU, with a first partial second of 157 ms, no pauses and no accounting failures. No engine run or replay was added.

The corrections stand with one qualification. Keep excludes all placements beside wakers. That restriction can favour Replant in the immediate comparison. The study never measured how an alternative Keep policy that allowed unrelated activations would perform. The size and longer-term direction of that effect remain unknown.

The review resolves the interpretation of this dataset. Missing within-placement events, unlogged replay starts and unmeasured CPU time remain limitations. Preserve the original files alongside the corrections.
