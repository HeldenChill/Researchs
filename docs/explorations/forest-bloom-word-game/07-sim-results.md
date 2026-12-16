# 07. Simulator results (phase 2)

Simulator: `prototypes/forestbloom-sim/` (23 tests, including the 05 hand-play golden test: 240, 480, 700 exact). Agent: greedy, one season lookahead (tries every hand tree on every legal cell, keeps the best Vitality gain this season). 20 seeds per row, 10 x 10 board, 4 years of 4 seasons. Every table below was made by the command above it, from `prototypes/forestbloom-sim`.

## 1. With the start targets, every run dies in year 1

`node src/report.mjs 20`

config overrides: none; 20 runs in 2242 ms

**Summary:** win rate 0/20; median Vitality at year ends 40, 0, 0, 0; median births 0; median blight snags 1; median max chain 2

An empty board with 4 trees placed makes about 40 Vitality in year 1, so the 400 target (from the pre-seeded hand-play board) is 10 times too high. All other rows turn targets off (`targets=0,0,0,0`) to measure the natural curve.

## 2. Base curve, targets off

`node src/report.mjs 20 targets=0,0,0,0`

| seed | Vitality by year | years passed | births | distinct born | top line (share) | blight snags | max chain |
|---|---|---|---|---|---|---|---|
| 1 | 60, 575, 575, 715 | 4 | 3 | 3 | Linden (33%) | 10 | 8 |
| 2 | 40, 40, 742.5, 1642.5 | 4 | 6 | 5 | Yew (100%) | 7 | 9 |
| 3 | 40, 110, 195, 325 | 4 | 0 | 0 | Rowan (67%) | 8 | 5 |
| 4 | 60, 505, 1025, 1145 | 4 | 0 | 0 | Strangler Fig (67%) | 9 | 12 |
| 5 | 0, 70, 150, 380 | 4 | 0 | 0 | Yew (20%) | 10 | 4 |
| 6 | 45, 475, 965, 1640 | 4 | 0 | 0 | Oak (38%) | 0 | 8 |
| 7 | 50, 222.5, 712.5, 762.5 | 4 | 2 | 2 | Rowan (40%) | 6 | 5 |
| 8 | 15, 115, 417.5, 1672.5 | 4 | 0 | 0 | Oak (38%) | 5 | 13 |
| 9 | 0, 210, 480, 555 | 4 | 0 | 0 | none (0%) | 12 | 3 |
| 10 | 45, 85, 500, 898.75 | 4 | 4 | 3 | Linden (60%) | 5 | 5 |
| 11 | 0, 100, 535, 1155 | 4 | 3 | 3 | Rowan (50%) | 7 | 7 |
| 12 | 105, 500, 707.5, 727.5 | 4 | 0 | 0 | Rowan (33%) | 12 | 5 |
| 13 | 140, 690, 1170, 1200 | 4 | 2 | 1 | Yew (100%) | 14 | 6 |
| 14 | 20, 150, 250, 330 | 4 | 1 | 1 | Yew (100%) | 12 | 3 |
| 15 | 0, 0, 40, 110 | 4 | 38 | 14 | Linden x Linden g1 (100%) | 9 | 14 |
| 16 | 10, 85, 192.5, 592.5 | 4 | 2 | 2 | Oak (29%) | 7 | 13 |
| 17 | 40, 140, 260, 380 | 4 | 0 | 0 | Yew (33%) | 9 | 8 |
| 18 | 0, 40, 370, 895 | 4 | 35 | 20 | Linden x Rowan g1 x Linden x Rowan g1 g2 (75%) | 3 | 9 |
| 19 | 80, 140, 140, 750 | 4 | 0 | 0 | Rowan (43%) | 3 | 10 |
| 20 | 0, 0, 67.5, 247.5 | 4 | 0 | 0 | Yew (100%) | 15 | 2 |

**Summary:** win rate 20/20; median Vitality at year ends 40, 140, 480, 750; median births 1; median blight snags 9; median max chain 8

## 3. Knobs

| Command (all with `targets=0,0,0,0`) | Median Vitality at year ends | Median births | Median blight snags | Median max chain |
|---|---|---|---|---|
| start values | 40, 140, 480, 750 | 1 | 9 | 8 |
| `fireCap=1` | 40, 120, 422.5, 720 | 1 | 8 | 6 |
| `fireCap=3` | 40, 140, 480, 750 | 1 | 9 | 8 |
| `seedlingCap=2` | 40, 140, 480, 727.5 | 1 | 8 | 7 |
| `mutationChance=0.3` | 40, 140, 480, 727.5 | 1 | 9 | 7 |

## 4. Findings

1. **Year targets.** The natural median curve is about 40, 140, 480, 750. Proposed start targets, near 80% of the median so a greedy player wins about half: **30, 110, 380, 600**. Owner decides.
2. **Blight is the nightmare, often.** Median 9 blight snags per run. The greedy agent takes Fig's small reward on young trees because it only looks one season ahead and cannot see next season's spread. Runs where Yew ends at 100% share (seeds 2, 13, 14, 20) have 7 to 15 blight snags; likely blight took the broadleaf trees and the conifer Yew, which blight cannot reach, was left (not traced tree by tree). This matches FBG-10 (wrong case is a nightmare) but a real player who reads age rings should do much better; the greedy agent is the worst case.
3. **The fire cap barely matters here.** fireCap 1, 2 and 3 give almost the same curve: the greedy agent rarely builds the Aspen pair, so chains seldom reach the cap. The hand-play engine (05) needs planning the agent does not do.
4. **Breeding is rare but explosive.** Median 1 birth per run, but seeds 15 and 18 bred 35 to 38 times and a Linden line took the board (75 to 100% share). Seed 15 also scored worst (110): self-breeding Linden children crowd out feeders. Seedling cap 2 and mutation 0.3 change little at the median.
5. **Boards stay sparse.** 16 placements on 100 cells; the forest never fills, so the cell-scarcity pressure Combolands had (G-6) does not appear. A 6 x 6 or 8 x 8 board, or more placements per season, would test it.

## 5. Limits

- One greedy agent; no planning for roots, harvest timing or blight safety. Numbers are a floor for a careful player, not a typical game.
- Keep picks: the agent keeps the first bred type it placed each year; no judgment.
- Not playtested. The simulator shows the words and operators run together, not that the game is fun.

## 6. Owner gate

Decide the start values (targets, board size, caps) and whether to add a smarter agent before tuning further. Recorded as FBG-13.

## 7. After FBG-13: no caps, 80 seasons on 12 x 12, planner bot

Rules changed by the owner (FBG-13): no fire cap (a tree answers each caller once per season), no seedling cap, 20 years on 12 x 12. Targets off. The planner bot tries every hand tree on every legal cell within 2 of the forest (plus 6 far cells) and keeps the one with the best Vitality over the next 4 seasons. Planner runs take about 2 minutes each, so it ran 12 seeds.

`node src/report.mjs 20 agent=greedy`

config overrides: agent=greedy; 20 runs in 413555 ms

**Summary:** win rate 20/20; median Vitality at years 4, 8, 12, 16, 20: 727.5, 1997.5, 3390, 4030, 4265; median births 18; median blight snags 57; median max chain 13

`node src/report.mjs 3 agent=planner start=1` (and start=4, 7, 10), 12 seeds:

| seed | Vitality at years 4, 8, 12, 16, 20 | years passed | births | distinct born | top line (share) | blight snags | max chain |
|---|---|---|---|---|---|---|---|
| 1 | 2665, 5796.25, 6377.5, 6377.5, 6377.5 | 20 | 220 | 23 | bred Linden line (71%) | 8 | 13 |
| 2 | 1542.5, 2917.5, 3302.5, 4617.5, 4657.5 | 20 | 47 | 15 | bred Linden line (100%) | 51 | 9 |
| 3 | 460, 4025, 4577.5, 4577.5, 4577.5 | 20 | 274 | 37 | bred Linden line (75%) | 19 | 15 |
| 4 | 7045, 9315, 10365, 10485, 11400 | 20 | 33 | 18 | Linden x Rowan g1 (50%) | 50 | 16 |
| 5 | 260, 3702.5, 6438.75, 9373.75, 15493.75 | 20 | 21 | 17 | Rowan (33%) | 50 | 31 |
| 6 | 2132.5, 4460, 4645, 4645, 4645 | 20 | 262 | 21 | bred Linden line (29%) | 0 | 7 |
| 7 | 1122.5, 1702.5, 4228.75, 4601.25, 4841.25 | 20 | 7 | 7 | none (0%) | 60 | 15 |
| 8 | 380, 1790, 2680, 3100, 3100 | 20 | 84 | 19 | bred Linden line (33%) | 33 | 12 |
| 9 | 9622.5, 14022.5, 37388.75, 40672.5, 43590 | 20 | 0 | 0 | Yew (29%) | 23 | 28 |
| 10 | 2361.25, 3348.75, 3743.75, 4655, 4655 | 20 | 37 | 15 | Yew (100%) | 60 | 7 |
| 11 | 1070, 3335, 3335, 3335, 3335 | 20 | 198 | 27 | bred Linden line (25%) | 0 | 9 |
| 12 | 3072.5, 11140, 14030, 15357.5, 16582.5 | 20 | 14 | 10 | Strangler Fig (20%) | 54 | 30 |

Planner medians over 12 seeds (worked from the table): Vitality at years 4 and 20: **2132.5** and **4841.25**; blight snags **50**; births 47 (seeds 1, 3, 6, 11 above 190).

### Findings

1. **The planner is 3 times better early, not late.** Year 4 median 2132.5 against greedy 727.5. By year 20 the medians are close (4841 against 4265).
2. **Without a seedling cap, Linden lines flood the board.** In 6 of 12 planner runs Vitality stops growing for the last 4 to 12 years (seeds 1, 3, 6, 8, 10, 11). In 4 of them (1, 3, 6, 11) bred Linden lines (Linden x Rowan crosses) made 190 to 274 children, filled the cells and scored nothing; seeds 8 and 10 stall with less breeding (cause not traced). The flood is the new space pressure, but it ends scoring instead of making choices. A natural brake is needed (owner's dislike of limits stands); candidates: a child needs an empty cell next to its parents, or breeding costs the parent age.
3. **The best runs mix engines.** Seeds 9 (43590, no births at all), 12 and 5 reach 15000 to 43000 with Yew, Strangler Fig and Rowan as top lines and chains of 28 to 31 fires. Without the cap, long chains pay.
4. **Blight stays high even for the planner** (median 50). A one-year lookahead sees the first ring but not slow spread in a large forest, and the Fig reward is often worth it inside the horizon.
5. **No cap, no runaway.** The caller rule ended every chain; longest chain 31 fires.
6. **Bred names grow without bound** (`Linden x Linden g1 x ...`). Display problem only; shortened in the table above.

### Owner questions

- Brake for breeding floods: a child needs an empty cell next to its parents, or breeding costs the parent age, or something else?
- Year targets: still off. The planner curve (median 2132 at year 4) or the greedy curve (728) as the base?
