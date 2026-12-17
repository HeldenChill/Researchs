# Aspen and Elder reach: results (2026-12-18)

Four approved configurations, pooled scoring unchanged, nothing adopted. **B is the only configuration that meets the goal (chains on top at high investment, wide clusters still useful), with two reservations: stacked Elders and remote listening.**

| | Aspen | Elder |
|---|---|---|
| Baseline | roots | range 1 |
| A | range 1 | range 1 |
| B | roots | roots |
| C | range 1 | roots |

## Definitions

- **Vitality**: sum of base points x (1 + sum of boosts) per reaction. One planting = one reaction.
- **Wide**: at most 2 steps. **Deep**: 5 or more steps, and steps 3+ carry at least half of the value, so a long tail on a big cluster does not count.
- Yew range 2 cross, soil +0.25, lifeScale 2, snagRot off, 12 x 12 board.

## 1. Legal games: strongest single planting

Median over 6 hand seeds; mean over 8 engine seeds not used in the search. Every build found by any of the three searches counts in its class. "Found" = hand seeds with a deep build (0 counts in the median).

| Budget: seasons / max placements / max seeds | Config | Wide | Deep | Found | Deep beats wide |
|---|---|---:|---:|---:|---:|
| 8 / 8 / 0 | Baseline | 1,793 | 0 | 1/6 | 1/6 |
| | A | 1,144 | 0 | 1/6 | 1/6 |
| | B | 1,793 | 0 | 1/6 | 1/6 |
| | C | 1,144 | 0 | 2/6 | 1/6 |
| 16 / 20 / 6 | Baseline | 684K | 34K | 3/6 | 1/6 |
| | A | 15K | 8K | 4/6 | 2/6 |
| | B | 790K | 590K | 5/6 | 4/6 |
| | C | 16K | 138K | 5/6 | 5/6 |
| 24 / 34 / 16 | Baseline | 4.98M | 124K | 5/6 | 0/6 |
| | A | 29K | 22K | 5/6 | 4/6 |
| | B | 5.03M | 8.81M | 6/6 | 4/6 |
| | C | 26K | 629K | 5/6 | 5/6 |
| 32 / 48 / 30 | Baseline | 6.09M | 681K | 6/6 | 0/6 |
| | A | 28K | 32K | 6/6 | 3/6 |
| | B | 7.65M | **24.47M** | 6/6 | **6/6** (1.8x to 7.8x) |
| | C | 32K | 3.19M | 6/6 | 6/6 |

Actual cost, causal detail and next plantings of each representative build: `reach-results/an-extras.txt`, `reach-results/an-legal.txt`, `reach-results/an-pooled.txt`.

## 2. Hand-built boards: median deep / wide ratio

All trees free, age 4, no soil. This isolates layout from growth.

| Trees | Baseline | A | B | C | B, max one Elder | B, local listening |
|---:|---:|---:|---:|---:|---:|---:|
| 6 | 0.33 | 0.53 | 0.45 | 0.67 | 0.41 | 0.37 |
| 10 | 0.55 | 0.61 | 0.77 | 3.18 | 1.09 | 0.61 |
| 16 | 0.71 | 0.51 | 1.12 | 7.61 | 0.94 | 0.83 |
| 24 | 0.68 | 0.80 | 1.72 | 33.9 | 1.22 | 1.36 |
| 36 | 0.93 | 1.01 | 3.37 | 199 | 1.32 | 1.91 |

The last two columns are diagnostics, not candidates.

## 3. What each change does

- **Local Aspen** (A, C): wide falls to about 1% of Baseline at 36 trees and in the largest legal budget. It removes the reward for a connected forest.
- **Rooted Elder** (B): wide is untouched by design. Deep rises 3.6x at 36 hand-built trees.
- **Interaction**: rooted Elder rescues chains that local Aspen breaks (54x beyond the product of both effects at 36 trees), but C deep still stays below B deep, and C wide stays tiny.

## 4. Reservations about B

1. **Stacked Elders.** The best B chain is one Aspen pulse, then one cut, then many Elders repeating that pulse (14 Elder fires in the representative). With one Elder the 36-tree median drops from 10.6M to 3.9M and the advantage over wide from 3.4x to 1.3x. Depth stays at 5: investment buys more Elders, not a longer chain.
2. **Remote listening.** A rooted listener hears events beside any connected tree. Replaying the six 32-season B deep builds with local listening keeps 0% to 1%; wide B builds keep 0% to 7%. Boards searched again under local listening still favour chains (1.4x at 24 trees, 1.9x at 36) and reach about 8 steps, with lower values (36 trees: 1.57M instead of 10.6M).
3. **Peak, not whole game.** Searches optimized the peak only. Cumulative Vitality at 32 seasons depends on which builds are compared: the builds behind the section 1 table give B deep 61.5M against B wide 52.0M, while winners of the deep search alone give 40.8M (one engine seed). No clear winner on whole-game Vitality.

C's shortcut: the best 10-tree board holds 4 or 5 Elders; with one Elder allowed, the 36-tree C median falls from 6.47M to 150K.

## 5. Construction difficulty, legal builds

Share of single changes that cost more than half of the Vitality.

| Seasons | Build | Move one tree | Substitute | Delay one season |
|---|---|---:|---:|---:|
| 16 | B wide | 18% | 16% | 35% |
| 16 | B deep | 27% | 25% | 38% |
| 24 | B wide | 20% | 19% | 24% |
| 24 | B deep | 34% | 25% | 24% |
| 32 | B wide | 13% | 15% | 11% |
| 32 | B deep | 20% | 18% | 8% |

Chains are somewhat harder to place, not harder to time. All configurations: `reach-results/an-perturb-legal.txt` (16 seasons; its 8-season rows use a fuller sample) and `reach-results/an-difficulty.txt` (24 and 32 seasons, smaller sample: 2 moves, 2 substitutions, 1 delay per placement, 3 engine seeds).

## 6. Normal play

480 bot games (4 bots, seeds 1 to 10, lifeScale 1 to 3), 0 failures, 0 wave-cap hits. Farmer, lifeScale 2, median total: Baseline 17.0M, A 81K, B 56.3M, C 3.2M. Started by planting: Baseline 98%, B 66%, A 13%, C 7%, so C's chains mostly run on timers. Farmer B ranges from 73K to 297M between seeds. Full table: `reach-results/bots.txt`.

## 7. Recommendation (owner decides)

1. Drop A and C. Keep B as the candidate; do not adopt it yet.
2. B with adjacent-only listening was tested next: see section 8. It does not make chains win reliably.
3. Suggested next step: the owner plays B (remote listening) in the combo lab, because search cannot tell how hard a person finds these chains.
4. Not run: one Elder only, in legal games.

## 8. Follow-up: B with adjacent-only listening (2026-12-18)

Rooted Aspen and Elder hear only the eight cells around them, but still wake their whole root network. Same budgets, hands and search effort as section 1, all four configurations searched (Aspen and Elder both follow the rule wherever they have roots).

| Seasons | Config | Wide | Deep | Found | Deep beats wide | Deep / wide per hand seed |
|---:|---|---:|---:|---:|---:|---|
| 8 | B | 1,351 | 0 | 1/6 | 0/6 | 0.92 in the one found |
| 16 | B | 180K | 80K | 4/6 | 3/6 | 1.25, 4.06, 1.56, 0.63 |
| 24 | B | 506K | 303K | 3/6 | 3/6 | 2.35, 1.78, 2.24 |
| 32 | B | 592K | 1.09M | 6/6 | **2/6** | 6.44, 0.71, 0.67, 5.84, 0.90, 0.82 |
| 32 | Baseline | 691K | 66K | 5/6 | 1/6 | |

- At 32 seasons the medians say 1.8x, but four of six hand seeds favour wide by a little (0.67 to 0.90). Read it as near parity, not a win.
- Chains are longer (median 6.3 steps, best 8, against 5.0) and use fewer Elders in the peak (3.9 distinct against 7.0). Elder-caused fires still carry 85% of the deep value.
- Values shrink: B wide 13x, B deep 22x at 32 seasons.
- Difficulty at 32 seasons, changes that halve Vitality, deep against wide: move 21% / 14%, substitute 23% / 16%, delay 11% / 6%. The same modest gap as with remote listening.
- Bots, farmer, lifeScale 2, median total: B 505K, Baseline 283K. Plantings start 32% of B's Vitality.
- Deep builds were missed on 3 of 6 hand seeds at 24 seasons although a smaller budget found 4, so the search underrates deep builds here. The result is inconclusive rather than negative.

Data: `reach-results/an-pooled-local.txt`, `an-difficulty-local.txt`, `bots-local.txt`, `legal-local.json`. Replayable builds: `an-replay-local.txt`.

## Limits

- Search knows future hands and optimizes the peak: values are ceilings, not typical play. Equal iterations per configuration, not equal run time.
- Hand cards only; bred seeds were used as payment, never planted.
- Only 6 hand seeds. B wide and Baseline wide should be nearly equal but differ 1.3x to 1.4x at 32 seasons: that is the noise level.
- Deep "not found" at 8 seasons is a search failure or true scarcity; this run cannot tell.
- Difficulty measures sensitivity of finished builds, not how hard a person finds them.
- One Elder was searched on hand-built boards only.

## Reproduce

After the README setup, also `patch -p1 -d srcx < reach.patch`. Then:

```
node reach-check.mjs                         # lab checks: 1,235 and 60
node reach-bots.mjs                          # about 20 s
node reach-search.mjs static 3000 static     # about 20 min on 24 workers
node reach-search.mjs legal 2500 legal       # about 50 min
node reach-search.mjs static 3000 static-elder1
node reach-search.mjs static 3000 static-local
node reach-analyze.mjs static legal extras
node reach-pooled.mjs legal                  # section 1 table
node reach-search.mjs legal 2500 legal-local # section 8, about 25 min
node reach-pooled.mjs legal-local
node reach-bots.mjs local
node reach-difficulty.mjs 32 B deep          # add 'local' for section 8
node reach-replay.mjs 32 B deep
```

Search budget: annealing, 2 phases, 3 training engine seeds, 6 restarts or hand seeds per cell; 3,000 iterations per phase hand-built, 2,500 legal. Phase 2 starts each configuration from the best phase 1 build of all four. Raw data: `reach-results/*.json`.

Lab example under A and C gives 90 (local Aspen misses the Fig), under B 1,235.

## Replayable builds

Cells are x,y from 0. `(n)` = seeds paid. The third build is the competitive wide cluster; the last shows the Elder stack in C.

### B, deep, 16 seasons (hand seed 6, engine seed 101)

Peak in season 15: 2,555 points x 846.25 = 2,162,169. 5 steps, 86 fires, 20 distinct trees, 7 remote hearings. Without Elder-caused fires: 1,161,806.

Fires per step: 1: Aspen 5 / 2: Alder 20, Oak 20, Hawthorn 5, Yew 5, Strangler Fig 5 / 3: Rowan 2 / 4: Elder 4 / 5: Alder 6, Oak 8, Hawthorn 2, Yew 2, Strangler Fig 2

Placements, `season: tree x,y` (seeds paid): 1: Oak 6,5; 2: Oak 5,5; 3: Aspen 4,6; 4: Aspen 3,6; 5: Yew 7,7; 6: Alder 5,4; 7: Oak 4,5; 8: Alder 7,6; 9: Rowan 8,6; 9: Alder 5,6 (1); 10: Rowan 7,9; 11: Elder 7,5; 11: Aspen 7,4 (1); 12: Oak 6,6; 12: Aspen 6,9 (1); 13: Aspen 7,8; 13: Alder 6,7 (1); 14: Elder 5,3; 14: Hawthorn 5,7 (1); 15: Strangler Fig 8,7

### B, deep, 32 seasons (hand seed 5, engine seed 101)

Peak in season 26: 7,735 points x 4166.50 = 32,227,878. 5 steps, 203 fires, 28 distinct trees, 22 remote hearings. Without Elder-caused fires: 9,546,600.

Fires per step: 1: Aspen 8 / 2: Oak 32, Yew 32, Alder 24, Strangler Fig 8 / 3: Rowan 1 / 4: Elder 14 / 5: Oak 28, Yew 28, Alder 21, Strangler Fig 7

Placements, `season: tree x,y` (seeds paid): 2: Oak 5,8; 3: Oak 6,4; 4: Yew 6,8; 5: Elder 2,4; 6: Linden 2,5; 7: Alder 7,9; 8: Yew 4,4; 9: Elder 4,8; 9: Oak 8,4 (1); 10: Willow 7,1; 11: Aspen 3,8; 12: Elder 5,7; 12: Elder 4,6 (1); 13: Elder 5,5; 13: Yew 4,7 (1); 14: Aspen 4,3; 14: Alder 5,4 (1); 15: Alder 4,5; 15: Willow 3,2 (1); 17: Oak 7,7; 17: Aspen 2,3 (1); 18: Elder 2,6; 18: Yew 3,4 (1); 18: Willow 5,2 (2); 19: Elder 8,3; 19: Aspen 2,9 (1); 20: Elder 8,1; 20: Linden 8,7 (1); 21: Rowan 6,7; 21: Rowan 5,6 (1); 21: Rowan 6,6 (2); 22: Alder 3,5; 22: Aspen 7,4 (1); 23: Oak 7,3; 23: Aspen 7,2 (1); 23: Birch 3,3 (2); 24: Rowan 6,10; 24: Strangler Fig 5,9 (1); 24: Oak 6,3 (2); 25: Aspen 9,3; 25: Aspen 3,6 (1); 26: Birch 6,5; 26: Willow 6,9 (1)

### B, wide, 32 seasons (hand seed 6, engine seed 101)

Peak in season 26: 5,705 points x 2152.50 = 12,280,013. 2 steps, 168 fires, 30 distinct trees, 7 remote hearings. Without Elder-caused fires: 12,280,013.

Fires per step: 1: Aspen 7 / 2: Yew 49, Hawthorn 35, Oak 35, Alder 28, Strangler Fig 7, Linden 7

Placements, `season: tree x,y` (seeds paid): 1: Oak 10,7; 2: Oak 6,8; 3: Linden 9,6; 4: Yew 6,3; 5: Elder 8,5; 5: Yew 5,7 (1); 6: Alder 2,5; 7: Oak 8,9; 7: Oak 6,9 (1); 8: Alder 3,2; 9: Yew 2,7; 9: Alder 5,8 (1); 10: Rowan 9,5; 11: Aspen 7,9; 12: Aspen 7,6; 12: Oak 6,7 (1); 13: Alder 4,5; 13: Aspen 9,9 (1); 14: Hawthorn 4,4; 14: Linden 2,9 (1); 15: Yew 4,3; 15: Yew 3,4 (1); 16: Hawthorn 4,6; 17: Hawthorn 9,8; 17: Alder 5,5 (1); 18: Elder 0,6; 18: Rowan 4,9 (1); 19: Hawthorn 1,6; 19: Yew 5,4 (1); 19: Birch 2,1 (2); 20: Oak 6,4; 21: Yew 3,6; 22: Oak 7,8; 22: Aspen 7,3 (1); 22: Alder 8,8 (2); 23: Elder 5,6; 24: Aspen 7,4; 24: Alder 7,7 (1); 24: Aspen 7,2 (2); 25: Hawthorn 8,3; 26: Aspen 5,8; 26: Strangler Fig 3,8 (1)

### C, deep, 32 seasons (hand seed 1, engine seed 101)

Peak in season 30: 7,095 points x 1048.75 = 7,440,881. 7 steps, 182 fires, 31 distinct trees, 14 remote hearings. Without Elder-caused fires: 4,485.

Fires per step: 1: Aspen 1 / 2: Yew 1, Strangler Fig 1 / 3: Rowan 2 / 4: Elder 8 / 5: Yew 64, Alder 24, Strangler Fig 16, Hawthorn 24, Oak 32 / 6: Rowan 1 / 7: Elder 8

Placements, `season: tree x,y` (seeds paid): 1: Alder 2,3; 2: Alder 9,10; 3: Strangler Fig 4,1; 4: Oak 10,9; 5: Birch 7,1; 6: Linden 7,2; 7: Yew 4,5; 8: Aspen 3,5; 8: Yew 6,5 (1); 9: Hawthorn 7,4; 10: Aspen 2,6; 11: Yew 6,7; 11: Alder 3,3 (1); 12: Aspen 2,7; 12: Oak 3,7 (1); 13: Yew 6,4; 14: Aspen 4,7; 16: Oak 9,8; 16: Aspen 3,8 (1); 17: Elder 10,5; 17: Yew 6,3 (1); 17: Alder 8,7 (2); 18: Yew 6,6; 18: Rowan 4,4 (1); 19: Alder 7,6; 19: Oak 7,7 (1); 20: Hawthorn 5,7; 20: Strangler Fig 8,4 (1); 20: Yew 9,6 (2); 21: Alder 5,4; 21: Elder 2,9 (1); 21: Yew 5,9 (2); 22: Elder 8,2; 22: Willow 4,8 (1); 23: Elder 9,3; 24: Rowan 3,6; 24: Birch 8,9 (1); 24: Elder 8,5 (2); 25: Elder 7,5; 25: Hawthorn 10,6 (1); 26: Elder 2,5; 27: Oak 7,10; 27: Elder 2,4 (1); 28: Aspen 8,8; 29: Willow 5,8; 29: Hawthorn 9,5 (1); 30: Aspen 3,5; 30: Strangler Fig 4,6 (1)

