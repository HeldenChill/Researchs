# Forest_Bloom · Soil redesign and dead paths · 2026-12-20

**Newer work:** [tree groups, 2026-12-25](2026-12-25-forest-bloom-tree-groups-session.md). Resume there. Dead paths Pass 2 is closed. On 2026-12-20 the owner approved the [review recommendation](2026-12-20-forest-bloom-dead-paths-pass-2-review.md). Keep current mechanics, balance and 23 core words. Replanting has situational value. No further simulation or Pass 3 approved.

**Latest evidence.** Claude appended [Corrections after review](../prototypes/forestbloom-sim/experiments/dead-paths/pass-2/REPORT.md#corrections-after-review-2026-12-20). Codex verified all nine items. Use the [review](2026-12-20-forest-bloom-dead-paths-pass-2-review.md) and appendix over the original report’s headline and open question. [Short results](2026-12-20-forest-bloom-dead-paths-pass-2-results.md) · [Playbook v3.39, section 4](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md#4-bài-học-kinh-nghiệm-tích-lũy).

**Next session.** No run or correction is pending. Check for newer owner instructions and local work first. If continuing the design discussion, one open question is how a player could predict when a short-lived successor is worth the seeds. A useful pair is 2203 and 2222 below. This is a suggested discussion, with no new experiment selected. Other open work includes vocabulary coverage and the cell and regional upgrade design. The [2026-12-24 art session](2026-12-24-forest-bloom-art-concepts-session.md#true-to-rules) added one data question: should Hawthorn stay tagged conifer and Alder broadleaf? Keep the [CPU budget](2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first) in future handoffs.

Owner and Codex lead design and interpretation. Claude Opus implements and runs simulations. Codex checks the saved outputs independently. The owner has been running Claude separately. Automatic approval review previously blocked direct Claude Code dispatch because it would share private files with Anthropic. The study approval did not grant that transfer. No dispatch is pending from Codex. Keep responses brief and ask one design question at a time.

## Why the soil direction changed

The [five soil passes](2026-12-20-forest-bloom-soil-simulation-session.md) and [matched comparisons](2026-12-20-forest-bloom-soil-pass-5-results.md) supported choosing trees for the land. Planning around terrain gained a median 30.9–33.6% over terrain-blind plans in the tested settings. Earlier full games left 83–93% of Potential unused. Wider conversion improved access, with mixed score effects. On current land the mover rarely justified its slot. Both equal splits produced the same card and cell choice on 60/60 sampled boards. With strong later trees, sharing into empty cells beat trees-only in 22/24 favourable schedules but beat an immediate scorer only 14/24 times.

The owner's concern was control and at-a-glance readability. Continuous deposits, distribution, conversion and depletion made players track too many changing values. Soil had also been asked to rescue otherwise unproductive tree sentences. Separate those problems.

- **Approved direction A+B.** Keep meaningful natural terrain. Explore persistent upgrades on individual cells and geographical regions, acquired at deliberate moments. The owner's Balatro Joker reference concerns building a collection of modifiers. Keep cells readable beneath trees. A shop and special trees are candidate sources. Costs, timing, stacking, regional boundaries, examples and visual treatment remain open. Global modifiers were outside the selected scope.
- **Park continuous Potential for this research.** The proposed richness sweep from 8 to 24 is no longer the next experiment. Soil v1 remains in the simulator as historical evidence. No engine deletion, final soil economy or interface was approved.

## What the owner wants from the vocabulary

Investigate structural, situational and economic dead paths separately. Designed trees should have a meaningful use. Generated offspring can be weak or harmful in some positions. Minimize sentences with no meaningful use. Preserve rare combinations that let one tree turn another's disadvantage into an opportunity.

Start with the bounded vocabulary, then targeted combinations and existing rosters. Look for an existing use, try a complementary tree, restrict proven meaningless combinations, then consider new words for repair or discovery. **35 core words is a ceiling.** The baseline is 23. Experimental `transfer` and `convert` are separate. New event values can still cost player attention. No additions have been selected.

The [design](../docs/superpowers/specs/2026-12-20-forest-bloom-dead-paths-pass-1-design.md) evolved into 1A semantic audit, 1B causal map and 1C matched tests. Track events, state, space, timing and score returns. Separate a trigger from the targets of its effect. Classify productive, amplifying, connecting, preparing and regulating roles together where needed. Keep unsupported, inert, redundant, situational and unresolved findings distinct.

## How the evidence changed

| Stage | What survived review |
|---|---|
| [Initial source review](../prototypes/forestbloom-sim/experiments/dead-paths/pass-1/SOURCE-REVIEW.md) | Static only. The original HWMonitor requirement blocked runs. Later superseded. |
| [Report 1](../prototypes/forestbloom-sim/experiments/dead-paths/pass-1/REPORT-v1.md) and [corrections](2026-12-20-forest-bloom-dead-paths-pass-1-review.md) | Census counts held. The claim that Hawthorn's reach was useless confused hearing with targeting. A timer can also answer activation. The Willow comparison changed target tags. Nineteen cases plus a full replay consumed 38 executions against 24 allowed. CPU use was unmeasured. |
| [Report 2](../prototypes/forestbloom-sim/experiments/dead-paths/pass-1/REPORT-v2.md) and [semantics](../prototypes/forestbloom-sim/experiments/dead-paths/pass-1/SEMANTICS.md) | Membership and counts verified. Shared event types did not prove legal reachability. Backward edges all pointed to root credit. Codex reproduced a 720 ms CPU burst reported as 567 ms. |
| [Report 3](../prototypes/forestbloom-sim/experiments/dead-paths/pass-1/REPORT-v3.md) | Corrected limiter and map. Fourteen cases plus four replays. Only C1, C4, C5 gave valid paired evidence. Timer clamping, a grammar alias used directly in a genome and an empty inherited action list invalidated four comparisons. The crash depended on selecting the empty action list. |
| [Report 4](../prototypes/forestbloom-sim/experiments/dead-paths/pass-1/REPORT.md) | Both arms replaced for C2, C3, C6, C7 after field-by-field setup validation and five negative tests. Eight cases and two exact replays. Codex checked all hashes listed in the report, 35 reaction runs, 25 fires, nine return edges including two replay edges, soil and root credit. The owner approved moving to Pass 2. |

**Use the [seven paired results](2026-12-20-forest-bloom-dead-paths-pass-1-results.md) for numbers.** Same-wave callers share amplified returns. Late callers miss. Activation adds a fire without resetting a timer. A zero-base relay can amplify absorbed points. A child costs both parents lifespan and becomes available next season. C7 is the key example. Both arms scored zero. Clearing the snag enabled another placement that season for cost 1. The prepared store makes this a local proof. Pass 2 below establishes legal reachability and conditional payoff. Readability and enjoyment still need player evidence.

The census contained 52,920 distinct keys, 33,570 unsupported, 1,512 classified inert and 17,838 valid. Removing 378 valid soil writers left 17,460 sentences in 5,328 structural families. Of those families, 2,376 require tags missing from the generated broadleaf-only pool. The 28,264 recorded edges describe conditional relationships. In 324 snag-removal sentences, reading tree age adds zero, yet removal can still enable planting and trigger another tree. Matching removal-only sentences exist. Inheritance equivalence remains open.

## Completed Pass 2 pilot

At first recall only the limiter tests existed. Claude subsequently delivered the [pilot](2026-12-20-forest-bloom-dead-paths-pass-2-opus-handoff.md). Codex reviewed the saved outputs, the owner approved the recommendation, then Claude appended corrections and Codex verified them. No gameplay was run during either review.

**Availability and execution.** Both policies started empty with fixed soil, normal draws and earned seeds on seeds 2201–2224. The first eligible checkpoint appeared in 4/24 farmer histories and 19/24 deliberate histories. The [ledger](../prototypes/forestbloom-sim/experiments/dead-paths/pass-2/evidence/ledger.json) covers 48 histories, 23 decisions and 230 continuations. All 23 opened the site and placed the successor. Only 22 successors remained when placement returned. Ordinary 2224 gained 130 during Oak placement but the tree was already gone when the runner looked up its ID.

**What paid.** The trigger alone earned the entire immediate gain in all 19 deliberate decisions, median +60 Vitality versus Keep. Keep and Wait excluded unrelated Aspen activations too. Their immediate gains were zero across all 23 decisions. This limits the comparison. Replant tied Save 19/19 immediately and never beat the same spend elsewhere at that instant. Those comparisons start after setup and cannot establish the net return of preparing from an empty board.

**Why keep the interaction.** By the first season end, deliberate 2203, 2217 and 2218 beat all four rivals even though Fig killed each successor. All three gained 20 over Save. The same happened against Save on 2222, yet planting elsewhere beat replanting by 20 and Keep beat it by 50. A tree can contribute even when it dies immediately. The missing full traces leave the precise source of those 20 points unresolved.

**Horizon and uncertainty.** The primary comparison used six season ends. Replant minus Save had median 0 native and +20 with matched future hands. Only 2203 beat all four rivals in both draw conditions at six ends. At twelve ends its difference against Save was −170 native and +460 matched. The strict win check was exploratory. Newly planted Fig and an existing Fig facing its timer give different opportunities to wait. See the [paired review](2026-12-20-forest-bloom-dead-paths-pass-2-review.md) for route splits, competing deaths, reversals and audit limits.

**Closeout.** All four replay slots are spent. Replay checks covered final snapshot hashes. Production code and experimental evidence stayed unchanged during review. The main run recorded a 610 ms rolling CPU upper bound and no pauses. Missing test CPU and writes after pacing ended prevent certification of the full workflow. Do not run the old audit command as a read-only check. It replays four cases and writes files.

## Operating state

The [standing CPU budget](2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first) supersedes every old temperature check. The owner monitors heat. Use one below-normal-priority worker, target half of one logical processor, pause at 700 ms in one second and stop on a second overrun or owner warning. The corrected limiter passed 13 synthetic tests. No live temperature check required.

## Claude implementation notes from Pass 1

All under `prototypes/forestbloom-sim/experiments/dead-paths/pass-1/`, uncommitted.

| Need | Reuse | Note |
|---|---|---|
| CPU budget | `pacer.mjs` (rev 3) + `pacer.test.mjs` (13 synthetic tests) | `await tick()` in loops, `await finish()` before exit. Last-second CPU is an upper bound since the newest sample at or before now − 1 s. Overrun count never decays. Counts this process only: no child processes during measured work (`git`, `node --test` children are unmeasured). `pacer-v2.mjs` is kept only as the regression record. |
| Run tracing without engine edits | `trace-v4.mjs` | A setter on `state.stats.maxWaves` marks the end of every `runWaves` call; a wrapped `state.events.push` records event order and the emitting fire. Fire ID `case:sSeason:scope:wWave:tTree:rRule`. Records wakers, base, absorbed, own, value, targets, pending births, snapshots per run. |
| Setup checks before any slot | `setups-v4.mjs` (data) + `validate-v4.mjs` | Pure helpers only (`reach.js covers`, `vocab.js` grammar). Rejects raw `planted`, countdown outside 1..effective period, empty action lists, forced birth without exactly one partner, board-breeding readiness, bad payment, unrelated pair differences. |
| Ledgered execution | `controls-v4.mjs` | Refuses unvalidated or changed inputs; logs each slot with input hash before engine entry; replays only a valid completed case. |
| Independent checks | `verify.mjs <evidence dir>` | Waker order, value formula, equal shares, absorbed sums, root credit vs Vitality, soil, ledger hashes; writes `returns.json`. |
| Census and map | `census-direct.mjs`, `analyze.mjs` (paced, writes `evidence-v3`) | `out/` is Git-ignored and holds `rows.json` (33 MB) and the report-1 traces. |

Engine facts found by running, not reading: runtime event is `'neighbor planted'` (grammar `planted` is silent in a genome); L9 clamps any starting countdown to N; `breed.js:90` crashes if a parent has an empty `do`; `pick` means oldest only when the rule has `create child`, otherwise a random draw, so removing a birth step changes the chooser; `state.born` holds a child through both season-end runs before the store push; `node --test` and `git` CPU is not seen by `process.cpuUsage`.

Session history to keep in mind: the owner once said "ignore temperatures, run simulation". Claude ran the census and 19 fixtures twice under that override, unmeasured, which became the 38-execution overrun. Later Codex replaced the temperature gate with the CPU budget. An override of one safeguard does not lift the run cap, and a replay counts as an execution. Twice Claude was asked to check a Codex review that was not on disk yet: compare file timestamps with the last own write before answering.

Local `main` at `285e736` was two commits ahead of `origin/main` at close. Soil passes 3–5 and distribution were included in `8a3c343`, superseding the old soil snapshot. The Pass 1 design and CPU instructions have earlier commits. Later handoffs, reviews, indexes, playbook changes and Claude's dead-path experiments remained local and uncommitted. Raw `pass-1/out/` is Git-ignored. Preserve it and the versioned evidence directories. A clean checkout lacks these results.
