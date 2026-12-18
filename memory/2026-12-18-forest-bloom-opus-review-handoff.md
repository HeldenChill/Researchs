# Forest_Bloom — Opus review and follow-up experiments

Start with the decision metric audit. Implement, test and run the analyses below. Owner and Codex retain design decisions. These are follow-up research proposals. Preserve the original reports, raw files and current gameplay. Write corrections and new results separately.

Read [approved decisions](2026-12-18-forest-bloom-session-close.md), [Claude's session notes](2026-12-18-forest-bloom-fig-and-decisions-session.md), [decision report](../prototypes/forestbloom-sim/experiments/tree-generation/results/decisions/REPORT.md) and [Fig report](../prototypes/forestbloom-sim/experiments/tree-generation/results/fig/REPORT.md). The corrections below supersede conflicting shorthand in those notes.

Work from `prototypes/forestbloom-sim/experiments/tree-generation/`. Inspect existing changes first. Keep baseline outputs intact, including summaries overwritten by existing analysis scripts. Use a separate analysis entry point and output directory.

## 1. Reproduce the discrepancy before interpreting it

Read `decisions.mjs`, `decisions-analyze.mjs` (especially cmpV and horizon counts), `results/decisions/splits.json` and its note. Start with `results/decisions/F2r3-crn-hold.jsonl`, seeds 201–240. Use existing paired continuations. No new simulation needed for this check.

Compare each card's cluster option against skip in the same context, pairing runs by index. Use at[h] for h = 6, 12, 20. A tie satisfies abs(a-b) <= 0.05 * max(abs(a), abs(b), 1). Exclude missing continuations for that horizon and report them. Count a horizon flip only among comparisons directional at both endpoints.

| F2 run 3 audit target | Existing no-opposite-sign rule | Strict five-way agreement |
|---|---:|---:|
| Cluster vs skip comparisons at 6 | 1,397 | 1,397 |
| Classified at 6 including unanimous ties | 763 | 283 |
| Directional at both 6 and 20 | 93 | 25 |
| Opposite directions at 6 and 20 | 24 | 1 |
| Conditional reversal rate | 25.8% | 4.0% |

Existing code treats one win plus four ties as positive. Strict agreement requires five wins, five losses or five ties. Both are legitimate questions. Neither is approved as the permanent metric. Explain denominator changes and identify which original flips drop out. Reconcile any discrepancy before extending the analysis.

## 2. Assess sensitivity across all seven rosters

- Recompute A, A16, B, E, F2r2, F2r3 and F4r2 under both definitions. Verify each roster has 40 unique holdout seeds, handling E's split files without duplicates. Keep selection separate. These holdouts have now been inspected. Use fresh reserved seeds for any new confirmatory test.
- Report five categories separately: unanimous win, unanimous loss, unanimous tie, one direction mixed with ties, and both directions observed. Split one-direction mixtures by sign and number of ties. Describe disagreement as observed variation. It may reflect genuine dependence on future events.
- Report paired effect magnitudes, coverage, conditional flips and flips divided by all eligible comparisons. Include seed-level uncertainty by resampling whole seeds. Separate within-card context reversal from horizon reversal. Show whether roster rankings and the original 0.37 claim survive. Include examples where interpretations differ.
- Audit placement and card comparisons for selecting and evaluating best/worst options on the same rollouts. Distinguish fixed cluster versus spread from hindsight comparisons. Check how quickly initially matched RNG streams diverge. Shared seeds alone cannot establish matched future draws.

## 3. Check whether saturation removes choices

Use `policies.mjs`, `policies-analyze.mjs` and `results/decisions/policies-hold.jsonl`. fullAt is a zero-based first-full index. The summary averages it among games reaching full. F2r3 cluster first filled in seasons 56–65, 13/40 by season 58 and 40/40 eventually. Check whether cells reopen.

Compare cluster and spread over time. Measure living trees, snags, legal cells, affordable actions, turns with no placement and recovery after filling. If histories lack these fields, instrument isolated deterministic replays and verify baseline outcomes. Distinguish board occupancy from actual decision availability. Explain that summing year-end Vitality snapshots weights early gains repeatedly. Preserve separate final, peak and cumulative measures. Recheck spread's 0.78 relative to the best policy and report uncertainty around the exploratory 0.80 threshold.

## 4. Revisit Fig only after the metric audit

Raw A/B/D removal ratios reproduced at 5.27×, 4.32× and 5.51×. Completed pairs yielded 5.75×, 4.58× and 6.06×. Reuse this evidence. Look for ordinary legal situations where deliberate sacrifice helps. Compare sacrifice, avoid and skip from the same actual hand and budget. Separate forced diagnostics from legal play. Include losing examples and distinguish bot limitations from player-facing conclusions.

## Delivery

Add regression tests for tie mixtures, opposite signs, all ties, missing runs, changing horizon denominators and season indexing. Run `npm test` from the simulator root and `node --test check.mjs fig-check.mjs decisions-check.mjs` plus new tests from the experiment directory. Prior baseline was 123 simulator and 22 experiment tests passing.

Return a corrected report, machine-readable tables, replay seeds, commands, changed files, test results and unresolved questions. Mark each headline conclusion supported, sensitive or unresolved. Checkpoint long runs and report progress every 15 minutes. Keep scoring, Roots, reach, Greedy E, snag rules and the experimental guard unchanged. No roster search or permanent TG-7 fix. P7 still requires player evidence.
