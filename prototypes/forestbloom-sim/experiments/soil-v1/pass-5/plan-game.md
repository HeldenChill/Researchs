# Planning game

912 searches on 16 generated 5 x 5 maps (seeds 2001 to 2016). One map is one observation.

## Adapting and reshaping

Adapting: best scorers-only plan against the plan that is best on flat land, averaged over its eight turns and flips. Reshaping: what each deck adds to the plan before it.

| Deck | Seasons | δ | Adapting | Converters add | Maps helped | Depositor adds to converters | Maps helped | Equal mover (2) adds to converters | Maps helped | Median M0 under scorers: scorers only, with converters |
|---|---|---|---|---|---|---|---|---|---|---|
| cluster | 24 | 0.75 | 30.9% | 0% | 1/16 | 0% | 0/16 | 0% | 0/16 | 1.26, 1.28 |
| cluster | 24 | 0.5 | 30.9% | 0% | 1/16 | 0% | 0/16 | 0% | 0/16 | 1.26, 1.28 |
| solo | 24 | 0.75 | 32.5% | 0% | 0/16 | 0% | 0/16 | 0% | 0/16 | 1.33, 1.33 |
| solo | 24 | 0.5 | 32.5% | 0% | 0/16 | 0% | 0/16 | 0% | 0/16 | 1.33, 1.33 |
| solo | 12 | 0.75 | 33.6% | 0% | 0/16 | 0% | 0/16 | 0% | 0/16 | 1.33, 1.33 |

## Distribution rules when the player chooses everything

Gain over the same deck without a mover, then against all:equal on the same map.

| Deck | Seasons | δ | Budget | Rule | Maps where a mover is worth planting | Mean gain | Largest gain | Against equal W/T/L | Mean against equal | Largest against equal | Same plan as equal | Maps with P stored before planting | Different best mixes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| cluster | 24 | 0.75 | 2 | idle | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 2 |
| cluster | 24 | 0.75 | 2 | all:equal | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 2 |
| cluster | 24 | 0.75 | 2 | occupied:equal | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 2 |
| cluster | 24 | 0.75 | 2 | covered:equal | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 2 |
| cluster | 24 | 0.75 | 2 | all:low | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 2 |
| cluster | 24 | 0.75 | 2 | covered:capacity | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 2 |
| cluster | 24 | 0.75 | 4 | idle | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 2 |
| cluster | 24 | 0.75 | 4 | all:equal | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 2 |
| cluster | 24 | 0.75 | 4 | occupied:equal | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 2 |
| cluster | 24 | 0.75 | 4 | covered:equal | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 2 |
| cluster | 24 | 0.75 | 4 | all:low | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 2 |
| cluster | 24 | 0.75 | 4 | covered:capacity | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 2 |
| cluster | 24 | 0.5 | 2 | idle | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 2 |
| cluster | 24 | 0.5 | 2 | all:equal | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 2 |
| cluster | 24 | 0.5 | 2 | occupied:equal | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 2 |
| cluster | 24 | 0.5 | 2 | covered:equal | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 2 |
| cluster | 24 | 0.5 | 2 | all:low | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 2 |
| cluster | 24 | 0.5 | 2 | covered:capacity | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 2 |
| solo | 24 | 0.75 | 2 | idle | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 1 |
| solo | 24 | 0.75 | 2 | all:equal | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 1 |
| solo | 24 | 0.75 | 2 | occupied:equal | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 1 |
| solo | 24 | 0.75 | 2 | covered:equal | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 1 |
| solo | 24 | 0.75 | 2 | all:low | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 1 |
| solo | 24 | 0.75 | 2 | covered:capacity | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 1 |
| solo | 24 | 0.75 | 4 | idle | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 1 |
| solo | 24 | 0.75 | 4 | all:equal | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 1 |
| solo | 24 | 0.75 | 4 | occupied:equal | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 1 |
| solo | 24 | 0.75 | 4 | covered:equal | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 1 |
| solo | 24 | 0.75 | 4 | all:low | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 1 |
| solo | 24 | 0.75 | 4 | covered:capacity | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 1 |
| solo | 24 | 0.5 | 2 | idle | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 1 |
| solo | 24 | 0.5 | 2 | all:equal | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 1 |
| solo | 24 | 0.5 | 2 | occupied:equal | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 1 |
| solo | 24 | 0.5 | 2 | covered:equal | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 1 |
| solo | 24 | 0.5 | 2 | all:low | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 1 |
| solo | 24 | 0.5 | 2 | covered:capacity | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 1 |
| solo | 12 | 0.75 | 2 | idle | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 1 |
| solo | 12 | 0.75 | 2 | all:equal | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 1 |
| solo | 12 | 0.75 | 2 | occupied:equal | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 1 |
| solo | 12 | 0.75 | 2 | covered:equal | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 1 |
| solo | 12 | 0.75 | 2 | all:low | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 1 |
| solo | 12 | 0.75 | 2 | covered:capacity | 0/16 | 0% | 0% | 0/16/0 | 0% | 0% | 16 | 0 | 1 |

## Best card mixes

| Deck | Seasons | δ | Rule, budget 2 | Mixes (maps) |
|---|---|---|---|---|
| cluster | 24 | 0.75 | scorers only | 6R (16) |
| cluster | 24 | 0.75 | with converters | 6R (15), 1K 5R (1) |
| cluster | 24 | 0.75 | with depositors | 6R (15), 1K 5R (1) |
| cluster | 24 | 0.75 | all:equal | 6R (15), 1K 5R (1) |
| cluster | 24 | 0.75 | occupied:equal | 6R (15), 1K 5R (1) |
| cluster | 24 | 0.75 | covered:equal | 6R (15), 1K 5R (1) |
| cluster | 24 | 0.75 | covered:capacity | 6R (15), 1K 5R (1) |
| cluster | 24 | 0.5 | scorers only | 6R (16) |
| cluster | 24 | 0.5 | with converters | 6R (15), 1K 5R (1) |
| cluster | 24 | 0.5 | with depositors | 6R (15), 1K 5R (1) |
| cluster | 24 | 0.5 | all:equal | 6R (15), 1K 5R (1) |
| cluster | 24 | 0.5 | occupied:equal | 6R (15), 1K 5R (1) |
| cluster | 24 | 0.5 | covered:equal | 6R (15), 1K 5R (1) |
| cluster | 24 | 0.5 | covered:capacity | 6R (15), 1K 5R (1) |
| solo | 24 | 0.75 | scorers only | 6R (16) |
| solo | 24 | 0.75 | with converters | 6R (16) |
| solo | 24 | 0.75 | with depositors | 6R (16) |
| solo | 24 | 0.75 | all:equal | 6R (16) |
| solo | 24 | 0.75 | occupied:equal | 6R (16) |
| solo | 24 | 0.75 | covered:equal | 6R (16) |
| solo | 24 | 0.75 | covered:capacity | 6R (16) |
| solo | 24 | 0.5 | scorers only | 6R (16) |
| solo | 24 | 0.5 | with converters | 6R (16) |
| solo | 24 | 0.5 | with depositors | 6R (16) |
| solo | 24 | 0.5 | all:equal | 6R (16) |
| solo | 24 | 0.5 | occupied:equal | 6R (16) |
| solo | 24 | 0.5 | covered:equal | 6R (16) |
| solo | 24 | 0.5 | covered:capacity | 6R (16) |
| solo | 12 | 0.75 | scorers only | 6R (16) |
| solo | 12 | 0.75 | with converters | 6R (16) |
| solo | 12 | 0.75 | with depositors | 6R (16) |
| solo | 12 | 0.75 | all:equal | 6R (16) |
| solo | 12 | 0.75 | occupied:equal | 6R (16) |
| solo | 12 | 0.75 | covered:equal | 6R (16) |
| solo | 12 | 0.75 | covered:capacity | 6R (16) |

# Midgame decisions

60 boards from 30 farmer games. Each rule is compared with all:equal on the same board and imagined futures. The null row is all:equal with other futures, so it shows how much is noise.

| Seasons ahead | Rule | Same card | Same cell | Same card and cell | Median loss from playing the choice made under equal | 90th percentile | Mover: median value against the best card | Mover is the best card | Median rank of mover among 14 cards |
|---|---|---|---|---|---|---|---|---|---|
| 8 | null | 65% | 41.7% | 31.7% | 10.7% | 32.3% | 0.57 | 0% | 9 |
| 8 | idle | 98.3% | 100% | 98.3% | 0% | 0% | 0.58 | 0% | 9 |
| 8 | occupied:equal | 100% | 98.3% | 98.3% | 0% | 0% | 0.58 | 0% | 8 |
| 8 | covered:equal | 100% | 98.3% | 98.3% | 0% | 0% | 0.58 | 0% | 8 |
| 8 | all:single | 98.3% | 100% | 98.3% | 0% | 0% | 0.58 | 0% | 9 |
| 8 | all:low | 100% | 98.3% | 98.3% | 0% | 0% | 0.58 | 0% | 8.5 |
| 8 | covered:capacity | 100% | 98.3% | 98.3% | 0% | 0% | 0.58 | 0% | 8 |
| 8 | all:equal | 100% | 100% | 100% | 0% | 0% | 0.58 | 0% | 8.5 |
| 16 | null | 43.3% | 20% | 5% | 29.2% | 48.1% | 0.7 | 0% | 8 |
| 16 | idle | 98.3% | 100% | 98.3% | 0% | 0% | 0.68 | 0% | 8 |
| 16 | occupied:equal | 100% | 100% | 100% | 0% | 0% | 0.69 | 0% | 8 |
| 16 | covered:equal | 100% | 98.3% | 98.3% | 0% | 0% | 0.69 | 0% | 8 |
| 16 | all:single | 98.3% | 100% | 98.3% | 0% | 0% | 0.69 | 0% | 8.5 |
| 16 | all:low | 98.3% | 96.7% | 96.7% | 0% | 0% | 0.69 | 0% | 8 |
| 16 | covered:capacity | 100% | 98.3% | 98.3% | 0% | 0% | 0.69 | 0% | 8 |
| 16 | all:equal | 100% | 100% | 100% | 0% | 0% | 0.69 | 0% | 8 |
