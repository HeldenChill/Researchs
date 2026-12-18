# Decision study on existing rosters (2026-12-18)

Handoff section 2, decisions R3, R4, R5 and Q3. F2 run 3 has priority. Claude ran the study; owner and Codex make the design decisions. No rule, roster, scoring or bot changed. The guardtrace engine is the guard game plus counters.

## Setup and splits

Seeds were fixed in `splits.json` before any result. Definitions were frozen before the holdout run (`splits.json.note`).

| Split | Seeds | Use |
|---|---|---|
| Earlier phases | 1 to 50 | not reused |
| Selection | 101 to 120 | used while choosing definitions, which led to the CRN fix below |
| Holdout | 201 to 240 | run once after the freeze; all headline numbers come from here |
| F5/F6 revalidation | 301 to 310 | old metric code, unchanged |

Rosters, per Q3: A control (11), E explosive reference (11), F2 run 2 resilient (11), **F2 run 3** (11), F4 run 2 activation relay (11), B designed mix (16), and A16 (A plus 5 Inert trees, 16) as a size control for B. The F2 and F4 rosters are rebuilt by name from `phase4-search.json`. Their held-out F1 reproduces `phase4.json` exactly (1.094, 0.548, 2.273).

## 1. Metric problem found on selection seeds, and the fix

The first selection run did one rollout per option on the game RNG. At 20 seasons it showed "placement matters" in 99 to 100% of contexts in every roster, including A. Old-style reversal rose to about 0.8 everywhere except E. That is a drift signature, not decision value. A different placement changes later RNG use: draws, breeding mutation and random picks. Any two options then diverge, whatever their merit.

The fix uses common random numbers (CRN). After the decision season, every option of a context continues with the same 5 continuation seeds (`CRN_K=5`). A decision is called only when all 5 paired continuations agree, with ties within 5%. Otherwise it is counted as **noise**. The old F6 probe and the single-rollout data are kept, labelled.

```mermaid
flowchart LR
  C[real context: dealt hand, store, legal cells] --> O[options: skip, or card x cell]
  O --> D[decision season ends]
  D --> K[same 5 continuation seeds for every option]
  K --> F[farmer plays on]
  F --> M[gain at 6, 12, 20 seasons; peak separately]
  M --> J{all 5 pairs agree}
  J -- yes --> R[robust decision: better, worse or tie]
  J -- no --> N[noise: continuation decides, not the choice]
```

## 2. How much of a decision is noise (holdout, plant vs skip at the cluster cell)

| Roster | Noise at 6 seasons | Noise at 12 | Noise at 20 | Robust plant-vs-skip comparisons at 6 |
|---|---:|---:|---:|---:|
| **F2 run 3** | 45% | **79%** | **87%** | 763 |
| F2 run 2 | 55% | 83% | 87% | 637 |
| F4 run 2 | 49% | 82% | 90% | 719 |
| A | 46% | 66% | 75% | 703 |
| B | 47% | 64% | 74% | 683 |
| A16 | 39% | 60% | 70% | 765 |
| E | 7% | 26% | 67% | 1321 |

The phase 4 rosters are the most continuation-sensitive beyond 6 seasons. In F2 run 3, 4 of 5 decisions after 12 seasons are settled by later luck, not by the choice.

## 3. Robust decisions only (holdout, 40 seeds x 10 contexts = 400 contexts per roster)

| Roster | Plant beats skip at 6 / 12 / 20 | Skip at least as good as best placement, at 6 | Card matters at 6 | Sign reversal across contexts, plant vs skip, at 6 / 20 | Cluster vs spread reversal, at 6 | Plant-vs-skip sign changes between 6 and 20 |
|---|---|---:|---:|---|---:|---:|
| **F2 run 3** | 72% / 68% / 57% | 6% | 81% | 0.37 / 0.50 | 0.44 | **24 of 93 (26%)** |
| F2 run 2 | 67% / 63% / 50% | 4% | 88% | 0.43 / 0.61 | 0.45 | 14 of 79 (18%) |
| F4 run 2 | 70% / 75% / 59% | 11% | 81% | 0.35 / 0.58 | 0.44 | 14 of 74 (19%) |
| A | 81% / 69% / 54% | 4% | 95% | 0.24 / 0.45 | 0.31 | 25 of 192 (13%) |
| B | 76% / 72% / 66% | 5% | 90% | 0.25 / 0.38 | 0.42 | 14 of 215 (7%) |
| A16 | 77% / 71% / 67% | 5% | 85% | 0.27 / 0.28 | 0.41 | 7 of 236 (3%) |
| E | 93% / 100% / 95% | 0% | 99% | 0.02 / 0.10 | 0.00 | 25 of 428 (6%) |

Brackets and per-card tables are in `summary-crn-hold.json`; 95% seed-bootstrap intervals are about ±4 to 10 points. Reversal is 2 × min(share better, share worse) per card, averaged over cards with at least 5 robust observations; it uses only robust decisions. Peak and cumulative results are stored separately (`plantBeatsSkip_peak`). Peak-based plant-vs-skip runs 8 to 23 points lower than cumulative at 6 seasons in every roster, E included.

- **E**: planting almost always wins and almost never reverses (0.02). This holds on fresh seeds with the improved metric. It confirms E as the L22 shortcut reference: high payoff, decision rarely in doubt.
- **F2 run 3**: robust decisions reverse more than in A, B and A16 at every horizon. It has the highest timing sensitivity: 26% of robust plant-vs-skip calls flip between 6 and 20 seasons. Whether to plant now depends on context and on horizon. Where to plant reverses at a similar rate to the other 11-tree phase 4 rosters (0.44).
- **Size control**: B and A16 are close on every column. B shows more horizon flips (7% vs 3%) and slightly more card-matters. B's extra trees do not create more measured decision reversal than five Inert trees do. Design-method effects of B are not separable from size here.

## 4. Strategies or tactics: whole-game policies (holdout 201 to 240)

All four base policies take cards in hand order. They differ only in placement and timing (`policies.mjs`). Specialists favour one tree and use the cluster cell. Thresholds were fixed before the holdout run: viable means at least 0.8 of the roster's best geometric-mean final Vitality, and distinct means a centroid distance of at least 1.0 pooled SD. The distance is computed over action features plus the season-40 layout. Final boards are not used, because they saturate with snags: snagRot is off, so in F2 run 3 cluster fills the board by season 58 in 40 of 40 games.

| Roster | cluster | spread | wait | sacrifice | Seed winners (base policies) | Distinct viable base policies |
|---|---|---|---|---|---|---|
| **F2 run 3** | 0.95 | **0.78** (sel 0.90), d 1.46 | 0.29 | 0.98, d 0.28 | sacrifice 18, cluster 15, spread 7 | 1 (holdout); 2 on selection (spread passed) |
| F2 run 2 | 0.80 | 0.50 | 0.31 | 1.00 | sacrifice 32, cluster 7, spread 1 | 1 |
| F4 run 2 | 0.93 | 0.05 | 0.05 | 0.77 | cluster 28, sacrifice 12 | 1 |
| A | 0.48 | 0.14 | 0.14 | 0.24 | cluster 22, sacrifice 11, spread 6, wait 1 | 0 (best policy is a specialist) |
| B | 0.40 | 0.12 | 0.16 | 0.23 | cluster 23, sacrifice 8, spread 5, wait 4 | 0 |
| A16 | 0.47 | 0.14 | 0.20 | 0.26 | cluster 22, sacrifice 7, wait 6, spread 5 | 0 |
| E | 0.92 | 0.37 | 0.03 | 0.92 (identical, E has no removers) | cluster 39, spread 1 | 1 |

Each policy entry gives its final Vitality relative to the roster's best policy, specialists included. "d" is the distance from cluster.

F2 run 3, cluster against spread on holdout:

| | Final (gm) | Cumulative yearly (gm) | Peak season (gm) | Trees at season 40 | Snags at season 40 | Board full |
|---|---:|---:|---:|---:|---:|---|
| cluster | 33,432 | 369,968 | 5,333 | 19.3 | 74 | 40 of 40, at season 58 |
| spread | 27,549 | 150,397 | 6,496 | 11.7 | 33 | 26 of 40, at season 77 |

- F2 run 3 is the only roster where a spread layout is near viable. Its play is clearly different: it touches fewer neighbours (2.5 vs 3.5), holds fewer trees, leaves fewer snags at season 40 and fills the board about 20 seasons later. It wins on peak season but loses about 60% of cumulative Vitality. That makes it a candidate second strategy, with a peak-versus-cumulative trade-off. It missed the viability bar on holdout (0.78 vs 0.80), so it is not established.
- Sacrifice is not a separate strategy anywhere: its distance from cluster is 0.26 to 0.40. In F2 run 3 and F2 run 2 it is the best base policy, which makes it a tactic inside clustering. It places removers and harvesters where they reach most.
- Card priority is tactics too. No specialist is both viable and distinct from cluster in any roster on holdout. In F2 run 3 all 11 specialists were viable on selection (0.82 to 1.00), yet none built differently.

### Losing replays (worst holdout seed per policy, F2 run 3)

- cluster, seed 208, 15,210: dense centre start (6,6), (5,5), (6,5)...
- spread, seed 231, 10,025: corners first, (0,0), (6,0), (0,6), (11,0). By the end, rows 0 to 8 are snags and the trees sit in the bottom rows.
- sacrifice, seed 212, 18,550. wait, seed 207, 4,625.

The full histories and grids are in `policies-summary-hold.json` (`losing`).

## 5. F5/F6 on fresh seeds (old metric code, seeds 301 to 310 and 301 to 306)

| Roster | F5 phase 4 | F5 fresh | F6 phase 4 | F6 fresh |
|---|---:|---:|---:|---:|
| A | 1 | 2 | 0.45 | 0.37 |
| B | 6 | **1** | 0.33 | 0.51 |
| D | 0 | **4** | 0.26 | **0.61** |
| E | 1 | 1 | 0.00 | 0.00 |
| F2 run 2 | 0 | 0 | 0.44 | 0.71 |
| F2 run 3 | 0 | 0 | 0.68 | 0.57 |
| F4 run 2 | 0 | 0 | 0.65 | 0.54 |

F5 and F6 are not stable across seed sets: B goes from 6 to 1 and D from 0 to 4. Old F6 mixes real reversal with continuation drift (section 1). Do not optimise them further. The robust-decision measures in section 3 are the proposed replacement and are subject to review. E's zero F6 holds: no sign reversal was observed under either metric.

## What this does and does not show

- Shown, bots only, holdout: in F2 run 3, plant-or-wait decisions are context- and horizon-dependent more often than in A, B or A16. But most of its apparent reversal in the old F6 was continuation noise.
- Shown: placement differs mainly as tactics within clustering (sacrifice). F2 run 3 alone has a near-viable distinct layout, spread, which trades cumulative value for peak.
- Not shown: that players perceive or use these differences. Bot evidence cannot settle P7.
- Not shown: design-method effects of B beyond size.

## Limitations

- The continuation policy is always farmer. Values are "this decision, then farmer", not optimal play.
- Cells sampled per card: cluster, spread and up to 4 random cells. The best-versus-worst "placement matters" column is selection-biased toward yes, so the tables use cluster-vs-spread reversal instead.
- Contexts come from the farmer base game, seasons 0 to 59, 10 per seed, evenly spaced. Every seed reached 10 contexts, with no exclusions, no truncated rollouts and no guard hits in rollouts.
- With K = 5 the robust rule is strict, so noise shares are upper bounds of "luck decides". More continuations could resolve some of them.
- The game RNG is shared by draws, breeding and random picks. CRN aligns them only from the season after the decision.

## Replay commands

```
cd prototypes/forestbloom-sim/experiments/tree-generation
node make-variant.mjs guardtrace
CRN_K=5 ENGINE=guardtrace node --max-old-space-size=4096 decisions.mjs F2r3 201-240 crn-hold   # per roster, resumes
node decisions-analyze.mjs crn-hold                                                            # summary-crn-hold.json
ENGINE=guardtrace node --max-old-space-size=8192 policies.mjs F2r3,A,F2r2,F4r2,B,A16,E 201-240 hold
node policies-analyze.mjs hold                                                                 # policies-summary-hold.json
ENGINE=guard node --max-old-space-size=8192 validate-f5f6.mjs                                  # f5f6-holdout.json
node --test decisions-check.mjs
```

E holdout ran in 4 chunks (`E-crn-hold-201-210.jsonl` and so on), which were concatenated into `E-crn-hold.jsonl`.

## Open design questions for owner and Codex

1. Adopt the CRN robust-decision rate and the noise share as the decision metric in place of F6? Should K stay at 5?
2. Is F2 run 3's high noise beyond 12 seasons desirable (an unpredictable ecosystem) or a legibility problem for players?
3. Does a peak-versus-cumulative trade-off (spread vs cluster in F2 run 3) count as a distinct strategy for L22?
4. Snag saturation ends planting by about season 58 under clustering. Is that intended with snagRot off?
