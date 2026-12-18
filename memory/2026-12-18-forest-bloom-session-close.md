# Forest_Bloom — Session close, 2026-12-18

**Resume here. Owner approved R1–R5 and Q1–Q3 after review.** Pause large roster searches. First study why removing Strangler Fig helps, then improve how we measure player choices on existing rosters. Prioritize the decomposer roster F2 run 3. Owner and Codex handle design and interpretation. Claude implements and reports. Next experiments have not started. Work on main remains uncommitted.

## Approved next session

| ID | Decision and next test |
|---|---|
| R1 | Keep Greedy E unchanged as the explosive reference. Check when easy, repeatable play crowds out alternatives. No Roots nerf or depth bonus. |
| R2 | Replay A, B and D with Fig present and replaced in the same slot. Compare deaths, production lost, snag occupancy, removal rewards, blight, bot choices and guard hits. Separate completed pairs from truncated games. Test deliberate sacrifice before concluding Fig is a trap. |
| R3 | Expand independent seeds and sample at least 10 decision contexts per seed where available. Reserve untouched holdouts per run. Report eligible opportunities, exclusions, ties and uncertainty. Validate F5/F6 before optimizing them again. |
| R4 | Compare placement and timing policies, including cluster, spread, wait and sacrifice. Check resulting layouts and action histories for genuinely different play. Keep card preference as a comparison. |
| R5 | Compare outcomes after 6, 12 and 20 seasons from the same decisions. Separate whether to plant from where to plant. Record actual hand availability, legal cells, costs and delayed effects. |
| Q1 | Use forced kill, snag clearing and soil interventions only as diagnostics. Separately test choices players can make through ordinary planting. No new player verb. |
| Q2 | Keep the experimental birth guard. Investigate TG-7 separately. Compare possible fixes before adopting a permanent rule. No production cap approved. |
| Q3 | A control, B designed mix, E explosive reference, F2 run 2 resilient, **F2 run 3 first priority**, F4 run 2 activation relay. D remains in the Fig diagnostic. Compare equal roster sizes before attributing differences to design method. |

For each comparison preserve budgets, draw order and initial random state, track divergence, include losing examples and replay seeds. Keep peak and cumulative rewards separate. For long runs checkpoint results and report progress every 15 minutes. Return evidence to design review. No new roster, scoring change or production reach setting adopted.

## How the question changed

1. [Reach study](2026-12-18-forest-bloom-reach-results-session.md). Pooled reaction score is total points × (1 + total boosts). Repeating identical pulses n times gives nP(1+nB). Depth has no direct bonus. Reach configuration B won peak comparisons on 6/6 late hands, often repeating a wide pulse through stacked Elders. Search knew future draws. Whole-game advantage and ordinary accessibility remain unresolved. **Reach B and roster B are different experiments.**
2. [AG-18 / L22](2026-12-18-logical-space-emergence.md). Owner chose iterative testing for meaningful alternatives. Preserve rare surprises and explosive outcomes. Look for common easy shortcuts, difficult unrewarding builds and elements that displace alternatives. No requirement that the longest chain win. The evidence never established incomplete vocabulary.
3. [Generation direction](2026-12-18-forest-bloom-tree-generation.md) and [Claude handoff](2026-12-18-forest-bloom-claude-handoff.md). Distinguish a tree sentence from the set in which it is useful. [Value inversion catalogue](2026-12-18-forest-bloom-value-inversion.md) preserves 29 proposals and opposing incentives, including keeping deadwood versus harvesting it. These remain ideas.
4. [Implementation history](2026-12-18-forest-bloom-tree-generation-map-session.md) and [report sections 8–11](../prototypes/forestbloom-sim/experiments/tree-generation/README.md). The bounded 23-word generator produced 52,920 grammar passes, 19,350 supported and 17,838 potentially effective rules. TG-1 classification added, TG-2 expansion deferred, TG-3 activation reach and TG-5 empty-cell soil tested separately, TG-4 death and snag removal distinct. Claude fixed TG-6 snag breeding crash in src and reported 123 tests passing. TG-7 arises when a hybrid responds to birth by creating another child before lifespan deaths resolve. TG-8 Roots retained. Pending secondary work includes outlier replays, guarded TG-3/TG-5 comparisons and the deferred lab toggle.
5. [Priority search](../prototypes/forestbloom-sim/experiments/tree-generation/results/priority.json). Ten random 11-tree sets all scored below A. Nine scored below 10%. D adds five optimized trees. E replaces all eleven. E has five Roots trees. Its generated trees share broadleaf tags and lifecycle defaults. Results use the economy experiment, separate from the earlier pooled reach study.

## Evidence to carry forward

[54 removals](../prototypes/forestbloom-sim/experiments/tree-generation/results/loo.json), seeds 1–30. Use the original slot and divide by the same roster’s full score. Removing Fig yielded 5.27×, 4.32× and 5.51× in A, B and D, with 6, 6 and 7 runaway games respectively. D retained 42.9% without Yew in-slot versus 27.9% with earlier reordered padding. Rowan earned 2.8% directly in D yet removing it left 37.6%. E’s birth activator earned zero directly yet removing it left 47.7%.

[E variants](../prototypes/forestbloom-sim/experiments/tree-generation/results/phase3.json), held-out retention. Localizing Roots left 4.5%, disabling soil 10.6%, varying lifecycle 13.4%, disabling birth activation 47.2%, disabling death activation 49.3%, fixing age payouts 61.7%, varying tags 69.2%. These effects overlap. No universal balance rule follows.

[Final results](../prototypes/forestbloom-sim/experiments/tree-generation/results/phase4.json). Four references and 18 searches over six objectives. 15 of 22 passed the reported Pareto filter. That filter uses main F1/F2/F4, not exclusively fresh seeds. F2 counts effective contributors and F4 interaction diversity. Below, F1 uses held-out seeds 31–50 relative to A, F3 worst removal retention uses 31–40, F5 specialist count uses 31–35 and F6 inversion index uses 4–6.

| Roster | Size | F1 hold | F3 | F5 | F6 |
|---|---:|---:|---:|---:|---:|
| A | 11 | 1.00 | 0.23 | 1 | 0.45 |
| B | 16 | 0.60 | 0.53 | 6 | 0.33 |
| D | 16 | 2.19 | 0.36 | 0 | 0.26 |
| E | 11 | 156.67 | 0.50 | 1 | 0.00 |
| F2 run 2 | 11 | 0.55 | 0.75 | 0 | 0.44 |
| F2 run 3 | 11 | 1.09 | 0.66 | 0 | 0.68 |
| F4 run 2 | 11 | 2.27 | 0.25 | 0 | 0.65 |

**Interpretation limits supersede earlier shorthand.** B’s six specialists prioritize Aspen, Linden, Yew, Alder, Elder or G3. F5 compares card priority with fixed farmer placement. Zero qualifying bots does not establish zero strategies. Selection counts 6/3/2 fell to 2/1/0. F6 selections 0.66 and 0.61 fell to 0.45 and 0.26. F2 run 3 combines births and snag harvesting with frequent reversals. Check whether this reflects different strategies or tactical variation within one strategy.

[Metric code](../prototypes/forestbloom-sim/experiments/tree-generation/metrics.mjs) injects each candidate into the hand for up to 12 contexts, compares clustered planting with skipping or distant planting, then follows farmer for six seasons. F6 averages twice the smaller positive/negative share with a 5% tolerance. Zero means no measured sign reversal. It cannot establish that every placement helped, that players had no choices, or how often the card was available. Distinguish opportunity, consequence and context. P7 player evidence still pending.
