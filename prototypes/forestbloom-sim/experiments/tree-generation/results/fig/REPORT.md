# Strangler Fig study (2026-12-18)

Handoff section 1, decisions R2 and Q1. Claude ran the study; owner and Codex make the design decisions. No rule, roster or scoring changed.

## Setup

| Item | Value |
|---|---|
| Engine | `guardtrace` = the `guard` engine used for `loo.json` (stop a chain when births pass 5000) plus counters only. `make-variant.mjs guardtrace`. Vitality matches `loo.json` exactly (test). |
| Arms | `fig` = roster as is. `inert` = Strangler Fig replaced by Inert in slot 6, same size and order (`withoutIndex`). |
| Pairing | Same seed, roster order, budget (20 years x 4 seasons, hand 3), initial RNG state and bot. Fig and Inert share a slot index, so draws match until play differs. |
| Rosters, seeds, bots | A, B, D; seeds 1 to 30; network, farmer, saver, spreader. 720 games, 360 pairs. |
| Truncation | 30 s wall clock (as `loo.json`) and the birth guard, logged separately. No timeout occurred. |

## 1. Reproduction and truncation audit

| Roster | Historical ratio | Reproduced | Guard hits, fig arm | Guard hits, inert arm | Timeouts |
|---|---:|---:|---:|---:|---:|
| A | 5.268 | 5.268 | 2 | 6 | 0 |
| B | 4.324 | 4.324 | 1 | 6 | 0 |
| D | 5.511 | 5.511 | 4 | 7 | 0 |

How truncated games entered the old estimates: a guard-hit game was counted at the Vitality it had when the guard stopped it, as if it were a full game. Those games are network and saver games (bots that plant store hybrids) that end after 10 to 60 seasons with low Vitality. Removing them does not shrink the effect. It grows:

| Roster | All pairs | Completed pairs only (n) | Pairs with any truncation (n) |
|---|---|---|---|
| A | 5.27 [4.30, 6.54] | 5.75 [4.78, 6.95] (113) | 1.29 [0.44, 5.42] (7) |
| B | 4.32 [3.49, 5.37] | 4.58 [3.58, 5.93] (113) | 1.73 [0.28, 8.01] (7) |
| D | 5.51 [4.29, 7.05] | 6.06 [4.65, 7.85] (112) | 1.46 [0.77, 3.01] (8) |

The ratio is the paired geometric mean of (1 + V_inert) / (1 + V_fig). The brackets show a 95% seed bootstrap (2000 resamples of whole seeds, all four bots kept). The "runaway games" named in the session close are guard hits. They do not drive the Fig result.

## 2. Paired effects by measure and by bot

| Roster | Final | Same horizon | Cumulative (yearly sum) | Best single season |
|---|---|---|---|---|
| A | 5.27 | 5.30 | 4.72 [4.02, 5.55] | 5.45 |
| B | 4.32 | 4.49 | 3.36 [2.77, 4.10] | 4.75 |
| D | 5.51 | 5.54 | 4.30 [3.45, 5.38] | 5.28 |

| Roster | farmer | spreader | saver | network | Inert better / Fig better (of 120) |
|---|---:|---:|---:|---:|---|
| A | 24.6 | 10.0 | 1.9 | 1.6 | 104 / 14 |
| B | 24.6 | 6.5 | 1.7 | 1.3 | 99 / 18 |
| D | 31.2 | 6.8 | 2.3 | 1.9 | 100 / 17 |

Most of the effect is farmer, the bot that plants next to the most trees. The first divergence comes at median season 10 (A), 16 (B) and 18 (D). In 312 of 360 pairs the first difference is on the board or in Vitality. 39 pairs diverge first in play. Exactly 1 pair (A) diverges first in RNG state. 8 pairs never diverge, because Fig was never planted or never acted.

## 3. Mechanism: measured counts per game (mean)

| Count per game | A fig | A inert | B fig | B inert | D fig | D inert |
|---|---:|---:|---:|---:|---:|---:|
| Fig removals | 8.0 | 0 | 6.9 | 0 | 10.7 | 0 |
| Young removals (each makes a blight snag) | 8.7 | 1.5 | 10.0 | 6.3 | 11.1 | 2.6 |
| Blight spread (a tree turned into a blight snag) | 36.2 | 5.2 | 36.0 | 8.5 | 28.1 | 9.0 |
| Age deaths | 56 | 129 | 50 | 105 | 62 | 110 |
| Tree-seasons (sum of living trees per season) | 445 | 845 | 450 | 799 | 519 | 837 |
| Blight-snag-seasons | 933 | 129 | 798 | 249 | 586 | 182 |
| Births | 203 | 622 | 90 | 545 | 331 | 563 |
| Soil at end | 111 | 983 | 74 | 546 | 719 | 4072 |
| Fig's own Vitality | 174 | 0 | 224 | 0 | 2848 | 0 |
| Rowan Vitality (clearing deadwood) | 2071 | 7549 | 1288 | 4236 | 7983 | 27091 |
| Fig in hand / planted | 22 / 8.3 | | 16 / 5.8 | | 15 / 5.8 | |

```mermaid
flowchart LR
  F[Fig timer every 2 seasons] --> R[removes one broadleaf in range 1]
  R --> Y{target young}
  Y -- yes --> B[blight snag]
  B --> S[each season blight turns touching broadleaf into blight snags]
  S --> L[fewer living trees and fewer breeding pairs]
  L --> V[less soil, fewer births, less Rowan clearing pay]
  R --> P[Fig pays target age times 10, small for young targets]
```

Measured: Fig removes mostly young broadleaf, so most removals make a blight snag. Blight spread is 3 to 7 times higher in the fig arm. Living tree-seasons are about halved. Births fall by 2 to 6 times. Fig's own payout is 0.5% (A) to 6% (D) of the Vitality that its arm loses.

Suspected, supported by the diagnostics in section 4 but not proven: blight cascades through farmer's broadleaf clusters, and the main loss is the lost trees and breeding. Fig's direct effect is small by comparison.

### Replay that shows a gain: A, farmer, seed 18 (a median farmer pair)

The full table is in `replay-A-farmer-18.txt`. Fig is planted at season 3 and removes a young neighbour, so the arms diverge. By season 9 Fig has made 6 removals. Blight snags rise from 1 to 11 by season 18, and the board holds 2 to 4 trees. The inert arm holds 15 to 22 trees, 0 blight and 34 births by season 18, against 3 in the fig arm. Final Vitality: fig 28,099, inert 695,408.

### Counterexample: B, network, seed 13 (Fig arm better, 14,279 vs 2,500)

The full table is in `replay-B-network-13.txt`. Fig makes only 2 removals, both by season 12. In the inert arm, a removal by another tree (G5 Culler or a hybrid, both of which remove trees) makes blight around season 24. That blight spreads to 15 snags and 0 trees by season 36. Here blight is again what kills the board, but its source is different. The trajectories diverged at season 11. The gain is path dependence, not Fig protecting the board.

## 4. Decision replay: sacrifice versus avoid (ordinary play) and diagnostics

These are real farmer games on A, B and D, seeds 1 to 30. In each season where Fig is in the dealt hand, up to 10 contexts per seed are taken, evenly spaced over those seasons; seasons 0 to 59 are eligible. Each context branches from one cloned state with the same RNG state. After the branch, farmer plays on. Vitality gained is measured after 6, 12 and 20 seasons.

| Branch | Definition |
|---|---|
| sacrifice | Fig played first, on the legal cell with the most living broadleaf trees in range 1 |
| avoid | Fig played first, on a legal cell with no broadleaf tree in range 1 |
| skip | Fig taken out of the hand; farmer plays the other cards |
| actual | farmer unchanged |
| diagForcedKill (diagnostic) | skip, plus removal of the youngest broadleaf next to the farmer cell |
| diagClearBlight (diagnostic) | skip, plus deletion of every blight snag on the board |

Contexts: A 299, B 277, D 253. Seeds with fewer than 10 contexts: A 1, B 11, D 12, because Fig was in hand in fewer seasons. A sacrifice cell was missing in 101, 67 and 36 contexts; those contexts are excluded only from the sacrifice comparisons. An avoid cell was always available. No branch hit the guard.

Each cell shows the ratio of geometric means, its seed bootstrap 95% interval, then counts: first branch better / tie within 5% / second branch better.

| Comparison, 12 seasons | A | B | D |
|---|---|---|---|
| sacrifice vs avoid | 0.74 [0.64, 0.86] 65/16/117 | 0.89 [0.77, 1.05] 72/26/112 | 0.62 [0.52, 0.75] 60/11/146 |
| sacrifice vs skip | 0.50 [0.42, 0.58] | 0.55 [0.48, 0.63] | 0.32 [0.27, 0.38] |
| avoid vs skip | 0.69 [0.62, 0.77] | 0.60 [0.50, 0.70] | 0.52 [0.44, 0.60] |
| actual vs skip | 0.74 [0.69, 0.79] | 0.70 [0.63, 0.76] | 0.62 [0.56, 0.68] |
| diagnostic forced kill vs skip | 0.55 [0.47, 0.65] | 0.61 [0.51, 0.73] | 0.40 [0.31, 0.50] |
| diagnostic clear blight vs skip | 2.27 [1.80, 2.97] | 1.97 [1.50, 2.60] | 1.96 [1.50, 2.58] |

The 6- and 20-season results point the same way (`sacrifice-summary.json`). B at 6 seasons is the one exception: sacrifice vs avoid is 1.04 [0.91, 1.20], so no difference is detected there.

- Deliberate sacrifice is worse than avoiding sacrifice in A and D at every horizon, and in B at 20 seasons. It beats skipping Fig in only 10 to 25% of contexts. No evidence was found that ordinary planting can exploit Fig.
- Placing Fig away from broadleaf also loses to skipping it. A likely reason: farmer later plants broadleaf next to it. This is a suspected cause, not measured. The skip branch also saves one placement cost, so part of the gap is cost. Confound noted.
- One forced young removal does about as much harm as a sacrifice play. That points to the removal and the blight it makes, not to anything else Fig does (diagnostic only).
- Deleting blight roughly doubles the next 12 to 20 seasons. That points to blight burden as the cause (diagnostic only; it is not a player action, Q1).

## 5. Answer to R2

- Measured: replacing Fig raises Vitality 4.3 to 5.5 times. The effect holds on completed pairs alone, so it is not created by truncation.
- Measured: the effect is concentrated in clustering play (farmer 25 to 31 times, spreader 7 to 10 times).
- Measured: Fig's removals are mostly young, each makes blight, blight spreads 3 to 7 times more, and living trees and births collapse.
- No ordinary-play use of Fig beat avoiding it on average. Fig behaves as a trap card under these bots, with exceptions in 10 to 25% of contexts.
- Not shown: whether a human who understands blight could profit from Fig. The P7 player test is still pending.
- Not shown: whether any other young-removal tree (G5 Culler, removing hybrids) does the same harm. The counterexample suggests it does.

## Replay commands

```
cd prototypes/forestbloom-sim/experiments/tree-generation
node make-variant.mjs guardtrace
ENGINE=guardtrace node --max-old-space-size=8192 fig-study.mjs A,B,D 1-30       # results/fig/games.jsonl (resumes)
ENGINE=guardtrace node fig-analyze.mjs                                          # results/fig/summary.json
ENGINE=guardtrace node fig-replay.mjs A farmer 18 32
ENGINE=guardtrace node fig-replay.mjs B network 13 40
ENGINE=guardtrace node fig-sacrifice.mjs A,B,D 1-30                             # results/fig/sacrifice.jsonl
node fig-sacrifice-analyze.mjs                                                  # results/fig/sacrifice-summary.json
node --test fig-check.mjs
```

## Limitations

- Bots only. Farmer always plays hand order, so "bot choices" are card order, not decisions.
- No bot chooses cards for Fig: farmer, spreader and saver mostly take the hand in order, and network prefers reactive store seeds.
- The 30 s wall-clock cap does not make runs reproducible in principle. It did not fire here; the guard did.
- The sacrifice and avoid cell rules are simple heuristics. Other legal cells were not enumerated.
- No production cap, rule change or Fig change was tested. Those are design decisions.

## Open design questions for owner and Codex

1. Is a young removal that seeds a spreading, never-rotting blight intended? (snagRot is off by default.)
2. Should Fig's harm be judged together with blight rules rather than as a tree? Clearing blight doubled outcomes.
3. Does a trap card that farmer cannot avoid (it plays hand order) count as a meaningful choice, or as a bot limitation?
