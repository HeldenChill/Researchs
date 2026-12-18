# Opus handoff — When can players recognize a good Strangler Fig play?

Start here after the [metric audit](2026-12-18-forest-bloom-metric-audit-session.md). Read the [audit report](../prototypes/forestbloom-sim/experiments/tree-generation/results/audit/REPORT.md) and [approved decisions](2026-12-18-forest-bloom-session-close.md). Work in `prototypes/forestbloom-sim/experiments/tree-generation/`. Implement, run and report this follow-up. Owner and Codex decide gameplay changes.

## Primary question

Can a simple rule using information available before planting identify when playing Fig beats skipping it AND placing it away from broadleaf? Can it improve ordinary play on unseen games? An advantage over skip alone does not establish that sacrificing a tree caused the gain.

The audit found 41 promising branch results across 30 distinct contexts after screening 100 branches and replaying each on 20 fresh continuations. Both safe and sacrifice branches contributed. The 30 are leads, not a prevalence estimate or independent confirmation. Inspect `audit/fig-crn.mjs`, `audit/fig-crn-analyze.mjs`, `audit/fig-winners.mjs`, `results/audit/fig-winners.json` and the six fig-crn JSONL files. Preserve all previous outputs. Use a separate experiment and result directory.

## 1. Reconstruct decisions and controls

- Replay all 1,669 historical contexts from A, B and D. Check seed, zero-based season, hand, board and branch outcomes against stored fields where available. Start with B 455/51, B 454/59 and D 473/43. Include losing and ambiguous examples. Group duplicates by roster, seed and season across branches and followers.
- Compare winners with eligible nonwinners from the same roster, stage and follower. Avoid training on the screened winners alone. Distinguish missing branches, identical placements, ties, truncation and actual losses.
- Before planting, record candidate cell, neighboring broadleaf age and remaining life, expected production at risk, snag and blight exposure, nearby death or removal triggers, soil, available space, hand, seed costs and alternatives. Check what the current player interface actually exposes. Separate observable cues from simulator-only features. Never use future draws, future events or replay outcomes as predictors.
- Trace what happened after planting separately. Check whether a tree died, whether the same tree would have died soon anyway, what triggered, what production was lost and when a cell reopened. Treat mechanisms as hypotheses unless isolated. No forced intervention counts as player play.

## 2. Freeze a rule, then test it on fresh seeds

- Use historical data for exploration only. Find one readable decision rule or conclude no reliable cue emerged. Compare against always skip Fig, ordinary farmer, avoid, safe and sacrifice where legal. Define fallback for unavailable actions. Keep farmer and Fig-aware followers separate. Check whether safe and sacrifice choose the same cell.
- Before confirmation, save the rule, eligibility, endpoints, tie handling, seed ranges, sample size, continuation count, stopping criteria and analysis script version. Check prior manifests for overlap. Already used at least 1–50, 101–120, 201–244, 301–310, 401–430 and 451–480. Keep entire game seeds together across rosters and reserve untouched confirmation seeds. Do not tune on confirmation results.
- Use 12-season gain relative to skip as the primary replication of the Fig study. Report six-season effects for shorter-term decisions and 20-season results as diagnostics. Preserve immediate costs, legal hand, store, budget and initial RNG. Run enough paired continuations to show uncertainty. Shared seeds can still produce different draws. Track divergence and compare a matched-draw diagnostic separately if feasible.
- Report effect magnitudes, win/tie/loss counts, eligible opportunities, rule coverage, missed opportunities, false positives and seed-level uncertainty. Include all eligible contexts in policy comparisons, including fallback. Separate choosing to plant from choosing where. Compare full-game outcomes on identical starting seeds to check whether local gains survive repeated use.

## 3. Future opportunities and player evidence

Track legal cells, affordable actions, seasons without placement, reopening and delayed rewards after each branch. Check whether board crowding changes Fig's value. In F2 run 3, cluster averaged 19.5/80 seasons without legal placement versus 1.3 for spread. That result motivates this question but does not establish the mechanism in A, B or D.

Prepare a small blind exercise with reproducible winning, losing and ambiguous boards. Show only information available before choosing. Put outcomes and explanations in a separate answer key. Leave P7 open until actual player evidence exists.

## Delivery and limits

Add tests for replay fidelity, observation timing, seed separation, duplicate cells, missing actions, fallback, tie mixtures and paired outcomes. Run `npm test` from the simulator root and `node --test check.mjs fig-check.mjs decisions-check.mjs audit/audit-check.mjs` plus new tests from the experiment directory. Previous baseline was 123 + 31 passing.

Return report, raw tables, seed manifest, replay commands, blind exercise, answer key, changed files, test results and limitations. State which cues generalized, whether sacrifice beat avoidance and whether the rule improved whole games. A negative result is useful. Checkpoint long runs and report every 15 minutes. Preserve scoring, Roots, reach, snag rules, guard and production bots. No roster search, TG-7 fix or gameplay changes.
