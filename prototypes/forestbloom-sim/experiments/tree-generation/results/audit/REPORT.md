# Forest_Bloom metric audit and follow-up, 2026-12-18

Scope: `memory/2026-12-18-forest-bloom-opus-review-handoff.md`. Gameplay rules, engine source and earlier result files are unchanged. Full tables: `TABLES.md`, `horizon.csv`, `categories.csv`.

Terms: **noOpp** is the original rule (a direction is called if no run has the opposite sign). **Strict** needs all 5 runs to agree. A pair is one card on the cluster cell versus skip, in one context. Intervals are 95% whole-seed bootstrap.

## Headline conclusions

| Conclusion | Status |
|---|---|
| Codex's F2r3 counts are correct | Supported: exact match |
| "F2r3 flips most between 6 and 20 seasons" | Sensitive: depends on the rule |
| "Strict agreement shows reversals are rare" | Not supported: 1 of 25, interval 0 to 13% |
| 20-season plant-versus-skip calls are informative in the F rosters | Not supported: close to coin-flip rates |
| The 0.37 context reversal at 6 seasons sets F2r3 apart | Sensitive: 0.16 under strict, level with A, B and A16 |
| "Placement matters" from best versus worst cell | Inflated by hindsight |
| F2r3 cluster saturation removes choices | Supported |
| F2r3 spread is viable at the 0.80 line | Unresolved: 0.78 [0.65, 0.86] |
| Fig plays lose to skip on average | Supported on fresh seeds, under these bots |
| "No ordinary situation favours sacrifice" | Rejected: rare repeatable cases exist |

## 1. The discrepancy

| F2r3 | noOpp | Strict |
|---|---:|---:|
| Pairs at 6 seasons | 1,397 | 1,397 |
| Classified at 6, ties included | 763 | 283 |
| Directional at 6 and 20 | 93 | 25 |
| Flips | 24 (25.8% [15.1, 36.0]) | 1 (4.0% [0, 13.0]) |
| Flips per eligible pair | 1.72% | 0.07% |

No continuation is missing. Strict drops 480 pairs at 6 seasons, all one direction mixed with ties. All 23 dropped flips have a tie mixture at one or both ends. Their IDs are in `f2r3-repro.json`.

Examples where the readings differ (log differences, runs 1 to 5):

- Weak early call: seed 207, season 52, S365. One win and four ties at 6 seasons, then three losses and two ties at 20.
- Plausible reversal that strict discards: seed 202, season 45, S80. Three wins and two ties at 6 (0.16, 0.05, 0.09, 0.01, 0.03), then five losses at 20 (-1.89, -0.48, -0.50, -0.18, -0.62).

So noOpp admits weak calls, while strict discards some reversals that look real and keeps only pairs with strong effects. The two rates describe different populations.

## 2. Seven rosters

| Roster | noOpp flips | Strict flips |
|---|---|---|
| F2r3 | 24/93, 25.8% [15.1, 36.0] | 1/25, 4.0% [0, 13.0] |
| F4r2 | 14/74, 18.9% [10.0, 31.8] | 3/26, 11.5% [0, 25.0] |
| F2r2 | 14/79, 17.7% [7.9, 27.3] | 1/21, 4.8% [0, 16.7] |
| A | 25/192, 13.0% [7.1, 19.5] | 2/58, 3.4% [0, 8.8] |
| B | 14/215, 6.5% [2.9, 10.9] | 2/67, 3.0% [0, 8.7] |
| E | 25/428, 5.8% [3.5, 8.6] | 1/181, 0.6% [0, 1.8] |
| A16 | 7/236, 3.0% [0.8, 5.9] | 0/58, 0% |

- Each roster has 40 unique holdout seeds, 201 to 240. E's merged file and its four split files are identical; they are counted once.
- F2r3's first place does not survive strict agreement. Even under noOpp its interval overlaps F2r2, F4r2 and A. A zero-flip bootstrap interval of [0, 0] (A16) does not mean certainty.
- Per eligible pair, A (1.9%) and E (1.8%) are slightly above F2r3 (1.7%) under noOpp.
- Context reversal at 6 seasons, same card across contexts: F2r3 0.37 [0.32, 0.43] under noOpp and 0.16 [0.09, 0.21] under strict. F2r2 is higher under noOpp (0.43).

### Coin-flip check

Keep each pair's tie count and make every other run a fair coin. This gives the calls expected with no effect.

| Directional calls, observed / expected by chance | noOpp, 6 | noOpp, 20 | Strict, 6 | Strict, 20 |
|---|---|---|---|---|
| F2r3 | 50.8 / 26.3% | 11.7 / 10.1% | 16.5 / 2.0% | 4.9 / 3.8% |
| A | 49.9 / 15.3% | 19.6 / 11.6% | 28.4 / 3.3% | 8.4 / 4.0% |
| E | 87.6 / 16.0% | 32.6 / 11.3% | 58.4 / 3.7% | 16.0 / 3.5% |

In F2r3 the choice repeats across runs for 54% of single-run variance at 6 seasons and 6% at 20. Changing the agreement rule does not fix that: five runs are too few at 20 seasons.

A threshold-free estimate of how well repeatable effects at 6 and 20 agree gives 0.49 [0.34, 0.79] in F2r3. Below 1, so horizon does change effects, but the intervals do not support a roster ranking. Values: `null-reliability.json`.

### Shared seeds do not mean shared draws

Cluster versus skip, seeds 241 to 244. F2r3's random streams differ in 55% of runs by continuation season 3 and 91% by season 6. Dealt hands differ in 81% by season 6. Breeding, pick rules and hand deals all use one stream. E stays matched through season 3. "Both signs observed" therefore mixes real dependence on the future with unmatched draws.

### Hindsight

Best and worst cells were chosen and judged on the same runs. Choosing on runs 1 to 3 and judging on runs 4 and 5 gives, for F2r3 at 20 seasons, 30% confirmed and 29% reversed (noOpp). At 6 seasons it is 53% and 15%. The fixed cluster-versus-spread comparison calls a direction in 48% at 6 seasons and 11% at 20. The original card comparison has the same selection problem; it was not recomputed. Two-run and five-run rates are not directly comparable.

## 3. Saturation

All 560 cluster and spread replays match the stored outcomes.

| F2r3 | Cluster | Spread |
|---|---:|---:|
| Games that fill | 40/40 | 26/40 |
| First full season, one-based | 56 to 65, median 59 | 74 to 80, median 78 |
| Full by season 58 | 13/40 | 0/40 |
| Games where a cell reopens | 19 | 3 |
| Season starts with no legal action, mean | 19.5 of 80 | 1.3 of 80 |
| Gain in the last 20 seasons, share of final | 5% | 52% |

- Availability falls long before the board is full. Cluster averages 105 legal cells at season index 20, 51 at 40 and 2 at 60.
- Recovery is marginal: 83 placements after filling, across 40 games.
- Living trees stay near 20 until about index 55. Snags take the space.
- Other rosters: E cluster fills in 40/40 at season 68, F2r2 cluster in 13/40. A, B, A16 and F4r2 never fill.
- The stored `cumulative` value sums year-end totals, so a first-year gain is counted 20 times and a last-year gain once. It rewards early scoring and should not be read as total production.

Spread against the best policy in F2r3: final 0.78 [0.65, 0.86], peak 0.92 [0.69, 1.00], cumulative 0.39 [0.33, 0.43]. It beats cluster in 13 of 40 seeds.

Diagnostic on fresh seeds 401 to 430: spread is 0.79 of sacrifice (the best of the three policies run) at 80 seasons and 0.84 at 120. Extra time explains a small part of the gap. Specialists were not run there.

## 4. Fig

The original replay used one rollout per branch on the game's own random stream. This one uses 5 common-seed runs, a low-harm branch, and a second follower. **Safe** places Fig only where every adjacent broadleaf has 3 seasons or less to live. **Aware** is farmer, but never plants broadleaf next to a living Fig. All plays are legal and start from the same hand and store.

Ratio to skip at 12 seasons, fresh seeds 451 to 480:

| Play, follower | A | B | D |
|---|---|---|---|
| sacrifice, farmer | 0.51 [0.46, 0.54] | 0.50 [0.44, 0.56] | 0.40 [0.34, 0.45] |
| safe, farmer | 0.71 [0.62, 0.79] | 0.66 [0.59, 0.73] | 0.57 [0.52, 0.64] |
| avoid, farmer | 0.68 [0.63, 0.73] | 0.64 [0.59, 0.70] | 0.57 [0.51, 0.64] |
| safe, aware | 0.75 [0.68, 0.83] | 0.78 [0.73, 0.83] | 0.66 [0.60, 0.72] |
| avoid, aware | 0.83 [0.77, 0.89] | 0.82 [0.77, 0.86] | 0.77 [0.72, 0.83] |

- The pre-stated question, whether sacrifice or safe beats skip on average in any roster, is answered no. Seeds 1 to 30 agree.
- Part of the harm is a bot limitation. Avoiding later broadleaf beside Fig moves avoid from 0.57 to 0.68 up to 0.77 to 0.83.
- Skip leaves the rest of the hand cheaper to play. That is a real cost of playing Fig, not only a confound.

**Useful sacrifices exist.** Across both seed sets (1,669 contexts), 100 branch results had no losing run against skip. Each was re-judged on 20 new continuations: 72 stayed above 1, and 41, in 30 distinct contexts, were clearly above 1 (t > 2.09). About 2 or 3 would be expected by chance. This screen can miss others, so 30 is not a rate estimate.

| Roster, seed, season index | Hand | Play, follower | Ratio to skip on new runs |
|---|---|---|---:|
| B 455, 51 | G1 Mourner, Fig, Aspen | safe, farmer | 6.61 |
| B 454, 59 | Fig, Oak, G4 Welcome | safe, farmer | 2.05 |
| D 473, 43 | Birch, C4310, Fig | sacrifice, farmer | 1.37 |

Losing examples, sacrifice with farmer in D: seed 474 season 9, seed 464 season 22, seed 460 season 4. In seed 464, sacrifice earned 3,235 to 7,045 and skip 84,400 to 731,819.

What the winning boards share was not analysed. Whether a player could recognise them needs P7.

## Where this differs from Codex

1. The counts and the sensitivity are right. The 4% should not replace the 25.8%; it rests on one flip in 25.
2. The larger problem is the 20-season signal, not the agreement rule.
3. "Fig is a trap card" should become "Fig is usually bad under these bots, with rare good uses".

Suggestion, not a decision: report the categories and effect sizes, show the chance rate beside any agreement rate, and do not rank rosters on 20-season calls at K=5. Separate random streams for hands, breeding and picks would make paired runs better matched; that is an experiment-engine change.

## Limits

- Holdout seeds 201 to 240 had already been inspected, so sections 2 and 3 are re-analysis.
- Runs of one context share a skip branch, so pairs are not independent. Intervals resample seeds for this reason.
- The coin-flip null treats ties as fixed.
- A first null (rotating skip runs against themselves) was invalid and was discarded.
- Removal counts in the Fig files cover every tree on the board, not Fig alone.

## Open questions for owner and Codex

1. Which question should the metric answer: "never worse" (noOpp), "always better" (strict), or average effect size?
2. Is a 20-season horizon worth more runs, or should decisions be judged at 6 to 12?
3. Is it intended that F2r3 cluster has no choices for about a quarter of the game?
4. Should 0.80 stay a hard line when the interval spans it?
5. TG-7 was not touched.

## Reproduce

Run from `experiments/tree-generation`. Seeds used are listed in `splits-audit.json`.

```
node audit/f2r3-repro.mjs ; node audit/sensitivity.mjs ; node audit/null-and-reliability.mjs ; node audit/tables.mjs
node audit/selection.mjs 6 ; node audit/selection.mjs 20
ENGINE=guardtrace node audit/rng-divergence.mjs F2r3,F2r2,F4r2,A,B,A16,E 241-244
ENGINE=guardtrace node audit/saturation.mjs F2r3 201-240 ; ENGINE=guardtrace node audit/saturation.mjs F2r2,F4r2,A,B,A16,E 201-240
node audit/policy-uncertainty.mjs ; ENGINE=guardtrace node audit/long-horizon.mjs F2r3 401-430
OUT=fig-crn-confirm-A ENGINE=guardtrace node audit/fig-crn.mjs A 451-480    # also B, D; explore uses 1-30
node audit/fig-crn-analyze.mjs ; ENGINE=guardtrace node audit/fig-winners.mjs
node --test check.mjs fig-check.mjs decisions-check.mjs audit/audit-check.mjs
```

Tests: simulator 123/123, experiment checks 31/31 (22 earlier, 9 new).
