# Soil v1 depletion and land choice

At **δ = 0.75**, natural Mult won at 6 and 8 seasons. At 12 seasons, six scorers on high natural Mult earned 1,215 Vitality. A depositor, three converters and two scorers on high Potential earned 1,230. The 15-point margin grew to 797.5 by 24 seasons.

The first tested horizon where high Potential won was 6 seasons at δ = 0.25, 8 at 0.5, 12 at 0.75 and 24 at 1. At 1.25 and 1.5 natural Mult won every comparison. The exact crossover between sampled horizons remains unknown.

## Method

Run `node delta-sweep.mjs` from `prototypes/forestbloom-sim/experiments/soil-v1` to regenerate the table. This extends [S7](small-game.md#s7-which-land-should-the-head-stand-on-best-play-on-each-patch-empty). All ten comparisons at δ = 0.25 and 1 reproduce the previous scores and best orders.

Each row compares the best cumulative Vitality on two versions of the same three-tree chain. Only the head's starting soil differs. High M0 starts at M0 = 1.5 and P = 0. High P starts at M0 = 0.5 and P = 24. The adjacent patch starts empty. Conversion rate k = 0.25. Each side independently tries every legal six-card sequence, placing one tree per season, then runs to the indicated horizon. The table shows one best order per side.

S scores, K converts, D deposits and M moves Potential. These test trees live for the entire experiment. The fixture isolates land choice and cannot establish balance for the full roster, spreading, transport or deliberate sacrifice.

| δ | Seasons | High M0 | Order | High P | Order | High P minus high M0 | Winner |
|---|---|---|---|---|---|---|---|
| 0.25 | 6 | 495 | SSSSSS | 560 | KKKSSS | 65 | Potential |
| 0.25 | 8 | 812.5 | DKKDSS | 1090 | KKSSSS | 277.5 | Potential |
| 0.25 | 12 | 1992.5 | DKKDSS | 2342.5 | KKDSSS | 350 | Potential |
| 0.25 | 16 | 3652.5 | DKKDSS | 4117.5 | KKDSSS | 465 | Potential |
| 0.25 | 24 | 8412.5 | DKKDSS | 8532.5 | DKKSSS | 120 | Potential |
| 0.5 | 6 | 495 | SSSSSS | 420 | KKKSSS | -75 | Natural Mult |
| 0.5 | 8 | 735 | SSSSSS | 745 | KKKSSS | 10 | Potential |
| 0.5 | 12 | 1465 | DKKDSS | 1670 | DKKKSS | 205 | Potential |
| 0.5 | 16 | 2625 | DKKDSS | 2790 | DKKKSS | 165 | Potential |
| 0.5 | 24 | 5905 | DKKDSS | 6255 | DKKKDS | 350 | Potential |
| 0.75 | 6 | 495 | SSSSSS | 320 | KKKSSS | -175 | Natural Mult |
| 0.75 | 8 | 735 | SSSSSS | 542.5 | KKKDSS | -192.5 | Natural Mult |
| 0.75 | 12 | 1215 | SSSSSS | 1230 | DKKKSS | 15 | Potential |
| 0.75 | 16 | 1860 | DDSKKK | 2040 | DKKKDS | 180 | Potential |
| 0.75 | 24 | 3870 | DDSKKK | 4667.5 | DDKKKS | 797.5 | Potential |
| 1 | 6 | 495 | SSSSSS | 220 | KKKSSS | -275 | Natural Mult |
| 1 | 8 | 735 | SSSSSS | 355 | KKKDSS | -380 | Natural Mult |
| 1 | 12 | 1215 | SSSSSS | 790 | DKKKSS | -425 | Natural Mult |
| 1 | 16 | 1695 | SSSSSS | 1365 | DKKKDS | -330 | Natural Mult |
| 1 | 24 | 2655 | SSSSSS | 3095 | DDKKKS | 440 | Potential |
| 1.25 | 6 | 495 | SSSSSS | 165 | SSSSSS | -330 | Natural Mult |
| 1.25 | 8 | 735 | SSSSSS | 257.5 | DKKKKS | -477.5 | Natural Mult |
| 1.25 | 12 | 1215 | SSSSSS | 520 | DSKKKK | -695 | Natural Mult |
| 1.25 | 16 | 1695 | SSSSSS | 950 | DDKKKK | -745 | Natural Mult |
| 1.25 | 24 | 2655 | SSSSSS | 1690 | DDKKKK | -965 | Natural Mult |
| 1.5 | 6 | 495 | SSSSSS | 165 | SSSSSS | -330 | Natural Mult |
| 1.5 | 8 | 735 | SSSSSS | 245 | SSSSSS | -490 | Natural Mult |
| 1.5 | 12 | 1215 | SSSSSS | 405 | SSSSSS | -810 | Natural Mult |
| 1.5 | 16 | 1695 | SSSSSS | 620 | DDKKKK | -1075 | Natural Mult |
| 1.5 | 24 | 2655 | SSSSSS | 885 | SSSSSS | -1770 | Natural Mult |
