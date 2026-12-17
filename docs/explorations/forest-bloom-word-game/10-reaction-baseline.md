# 10: Reaction trigger baseline (plan Task 7)

Branch `feat/forestbloom-triggers`, commit c1d8544. 12×12, 80 seasons, hand mode, seeds 1..N. Raw tables below.

| Run | Seeds | Median final Vitality | Median max waves | Player-started share | Median fizzles | Wave cap hits | Median trees at end |
|---|---|---|---|---|---|---|---|
| classic engine (queue, classic trees), greedy bot | 20 | 3270 | n/a (max chain 8) | n/a | n/a | n/a | 3 |
| waves + reaction trees, greedy bot | 20 | 2637.5 | 3 | 0% | 6 | 0 | 2 |
| waves + reaction trees, planner bot (4-season lookahead) | 6 | 17603.75 | 3 | 1% | 7 | 0 | 9 |

## Findings

1. **Chains end by rule.** 0 wave cap hits in 26 waves games.
2. **Chains stay short in bot play.** Median 3 waves; the 09 hand trace reached 5. Bots do not build the root networks a placement chain needs.
3. **Player-started share is 0 to 1%, not the 75% target.** Placement chains need Aspen next to a big network. The greedy bot scores 0 for early placements and fills cells in order. The planner bot also almost never sets up an Aspen network.
4. **Forest collapses.** Median 2 to 3 living trees at end in greedy runs (45 to 48 blight snags). Same as classic; not caused by the new engine.
5. **Planner seed 2 runs away:** 667,055 Vitality (Oak x Aspen line). Needs a look before tuning; possible runaway loop through repeated activations under once-per-event.

## What this means

The engine works as designed (termination, fizzles, origin split). The 75/25 feel cannot be judged with these bots: they never play for placement chains. Next options for the owner: a chain-aware bot (scores a placement by the chain it starts, with network-building lookahead), or a hand-played session on the 09 board. Blight collapse is an older open issue.

## Runtime checklist

- [x] 0 wave cap hits in every waves seed (26/26).
- [x] 46 original tests still pass (suite 69/69).
- [ ] PENDING: replay of best seed's top chain read by hand against chainLog. Not done: report.mjs does not keep chainLog per seed; needs a single-seed replay script.

## Raw output

### queue

config overrides: none; 20 runs in 2234693 ms

| seed | Vitality at years 4, 8, 12, 16, 20 | years passed | births | distinct born | top line (share) | blight snags | max chain |
|---|---|---|---|---|---|---|---|
| 1 | 555, 1025, 1225, 1225, 1545 | 20 | 4 | 4 | Rowan x Birch g1 (100%) | 74 | 5 |
| 2 | 317.5, 567.5, 877.5, 1277.5, 1577.5 | 20 | 23 | 9 | Strangler Fig x Rowan g1 (33%) | 31 | 8 |
| 3 | 1895, 2530, 4317.5, 4837.5, 5747.5 | 20 | 21 | 11 | Rowan x Rowan g1 (50%) | 33 | 14 |
| 4 | 1210, 8967.5, 10547.5, 11767.5, 12647.5 | 20 | 8 | 5 | Rowan x Rowan g1 (100%) | 59 | 7 |
| 5 | 747.5, 5277.5, 10032.5, 11552.5, 13787.5 | 20 | 19 | 11 | Rowan (40%) | 18 | 22 |
| 6 | 512.5, 872.5, 1632.5, 2047.5, 2537.5 | 20 | 45 | 32 | Linden x Rowan g1 x Rowan x Birch g1 g2 x Rowan g3 x Rowan g4 (67%) | 24 | 6 |
| 7 | 877.5, 2415, 3690, 3910, 4335 | 20 | 19 | 16 | none (0%) | 45 | 14 |
| 8 | 385, 715, 1095, 1465, 1805 | 20 | 3 | 2 | Rowan x Rowan g1 (50%) | 47 | 5 |
| 9 | 1662.5, 6622.5, 14607.5, 27680, 40940 | 20 | 27 | 8 | Yew x Rowan g1 (63%) | 21 | 10 |
| 10 | 798.75, 1563.75, 2173.75, 2538.75, 2883.75 | 20 | 6 | 6 | none (0%) | 67 | 6 |
| 11 | 290, 710, 990, 1090, 1090 | 20 | 5 | 5 | none (0%) | 71 | 5 |
| 12 | 585, 1095, 1855, 2445, 2975 | 20 | 36 | 32 | Rowan x Aspen g1 (100%) | 25 | 14 |
| 13 | 240, 977.5, 5080, 6505, 7775 | 20 | 15 | 9 | Rowan x Oak x Willow g1 x Yew x Oak g1 x Yew x Birch g1 g2 g3 g4 (50%) | 42 | 6 |
| 14 | 280, 590, 760, 1020, 1340 | 20 | 2 | 2 | Rowan (100%) | 74 | 4 |
| 15 | 745, 1195, 1735, 2195, 2605 | 20 | 24 | 16 | Linden x Rowan g1 (40%) | 28 | 8 |
| 16 | 1370, 2290, 2890, 3650, 4580 | 20 | 33 | 17 | Linden x Oak g1 (50%) | 19 | 14 |
| 17 | 150, 1317.5, 2360, 2640, 3270 | 20 | 12 | 7 | Rowan x Strangler Fig g1 (75%) | 50 | 14 |
| 18 | 1572.5, 2182.5, 2602.5, 2692.5, 2892.5 | 20 | 6 | 5 | none (0%) | 45 | 4 |
| 19 | 630, 1117.5, 1877.5, 2872.5, 3467.5 | 20 | 25 | 15 | Rowan x Linden x Rowan g1 g2 (67%) | 50 | 7 |
| 20 | 200, 1817.5, 3180, 3670, 5640 | 20 | 27 | 20 | Rowan x Rowan g1 (50%) | 13 | 10 |

median trees at end 3; median max level 0; median groves 0; median seeds 0

waves engine: median final Vitality 3270; median max waves 0; median player-started share 0%; median fizzles 0; wave cap hits total 0

**Summary:** win rate 20/20; median Vitality at years 4, 8, 12, 16, 20: 630, 1317.5, 2360, 2692.5, 3270; median births 19; median blight snags 45; median max chain 8

### waves

config overrides: chainMode=waves presetSet=reaction; 20 runs in 1826363 ms

| seed | Vitality at years 4, 8, 12, 16, 20 | years passed | births | distinct born | top line (share) | blight snags | max chain |
|---|---|---|---|---|---|---|---|
| 1 | 170, 530, 830, 830, 830 | 20 | 10 | 6 | none (0%) | 50 | 2 |
| 2 | 250, 1027.5, 1477.5, 2017.5, 2412.5 | 20 | 23 | 10 | Rowan x Yew g1 (38%) | 29 | 2 |
| 3 | 380, 985, 1936.25, 2776.25, 3621.25 | 20 | 62 | 52 | Linden x Yew g1 x Alder g2 x Rowan g3 (60%) | 16 | 2 |
| 4 | 2580, 6810, 10292.5, 11917.5, 15442.5 | 20 | 25 | 18 | Rowan x Rowan g1 (75%) | 30 | 4 |
| 5 | 3100, 4020, 4475, 4475, 4490 | 20 | 5 | 4 | none (0%) | 68 | 2 |
| 6 | 820, 1457.5, 1597.5, 1697.5, 1757.5 | 20 | 30 | 5 | Hawthorn x Hawthorn g1 (22%) | 20 | 2 |
| 7 | 130, 250, 835, 1335, 1515 | 20 | 12 | 5 | Yew x Hawthorn x Hawthorn g1 g2 (38%) | 45 | 2 |
| 8 | 2797.5, 6017.5, 8527.5, 8917.5, 9427.5 | 20 | 15 | 11 | Oak x Rowan g1 (50%) | 48 | 6 |
| 9 | 315, 2305, 2985, 3150, 3610 | 20 | 13 | 5 | Yew x Elder g1 x Yew x Elder g1 g2 (50%) | 50 | 2 |
| 10 | 1672.5, 2367.5, 2637.5, 2637.5, 2637.5 | 20 | 20 | 19 | none (0%) | 56 | 1 |
| 11 | 370, 1995, 2955, 3235, 3530 | 20 | 9 | 4 | Rowan x Rowan g1 (50%) | 57 | 1 |
| 12 | 1085, 1425, 1775, 1920, 2092.5 | 20 | 33 | 25 | Linden x Hawthorn g1 x Hawthorn g2 (50%) | 25 | 2 |
| 13 | 340, 580, 620, 740, 860 | 20 | 19 | 18 | none (0%) | 37 | 3 |
| 14 | 510, 870, 990, 990, 990 | 20 | 4 | 3 | none (0%) | 70 | 5 |
| 15 | 1010, 1390, 2857.5, 3157.5, 3477.5 | 20 | 9 | 6 | Rowan x Rowan g1 x Rowan x Rowan g1 g2 (100%) | 55 | 3 |
| 16 | 417.5, 1822.5, 2548.75, 3018.75, 3038.75 | 20 | 16 | 15 | Rowan x Aspen x Hawthorn g1 g2 (50%) | 46 | 3 |
| 17 | 1102.5, 1147.5, 1147.5, 1147.5, 1147.5 | 20 | 19 | 17 | none (0%) | 65 | 1 |
| 18 | 1067.5, 2352.5, 4127.5, 6327.5, 7742.5 | 20 | 30 | 7 | Rowan x Strangler Fig g1 (67%) | 22 | 3 |
| 19 | 372.5, 1052.5, 1477.5, 1552.5, 2142.5 | 20 | 33 | 29 | Rowan (100%) | 47 | 2 |
| 20 | 125, 575, 870, 895, 1135 | 20 | 32 | 27 | Linden x Alder g1 x Rowan g2 (100%) | 50 | 2 |

median trees at end 2; median max level 0; median groves 0; median seeds 0

waves engine: median final Vitality 2637.5; median max waves 3; median player-started share 0%; median fizzles 6; wave cap hits total 0

**Summary:** win rate 20/20; median Vitality at years 4, 8, 12, 16, 20: 510, 1425, 1936.25, 2637.5, 2637.5; median births 19; median blight snags 48; median max chain 2

### waves-planner

config overrides: chainMode=waves presetSet=reaction agent=planner; 6 runs in 736575 ms

| seed | Vitality at years 4, 8, 12, 16, 20 | years passed | births | distinct born | top line (share) | blight snags | max chain |
|---|---|---|---|---|---|---|---|
| 1 | 812.5, 1602.5, 2107.5, 6862.5, 15737.5 | 20 | 33 | 10 | Oak x Alder g1 (44%) | 31 | 1 |
| 2 | 255, 13617.5, 89337.5, 439505, 667055 | 20 | 52 | 15 | Oak x Aspen g1 (36%) | 12 | 3 |
| 3 | 3881.25, 16918.75, 26638.75, 36771.25, 50683.75 | 20 | 66 | 18 | Yew x Alder g1 (20%) | 0 | 1 |
| 4 | 2517.5, 4513.75, 7858.75, 12568.75, 17603.75 | 20 | 29 | 14 | Oak x Alder g1 x Alder g2 x Birch g3 (33%) | 7 | 1 |
| 5 | 6645, 6840, 7140, 7442.5, 7452.5 | 20 | 8 | 8 | none (0%) | 67 | 5 |
| 6 | 4575, 6000, 6085, 6085, 6085 | 20 | 19 | 16 | none (0%) | 63 | 3 |

median trees at end 9; median max level 0; median groves 0; median seeds 0

waves engine: median final Vitality 17603.75; median max waves 3; median player-started share 1%; median fizzles 7; wave cap hits total 0

**Summary:** win rate 6/6; median Vitality at years 4, 8, 12, 16, 20: 3881.25, 6840, 7858.75, 12568.75, 17603.75; median births 33; median blight snags 31; median max chain 3
