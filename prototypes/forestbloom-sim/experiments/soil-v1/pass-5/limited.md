# Planning with scarce strong scorers

576 searches on 12 generated maps, six plantings, 24 seasons, δ 0.75, transfer budget 2. At most two strong scorers; a weak scorer worth 10 is always available. Only Potential up to 8 is the current map setting. The richer maps and stronger scorers show where the rules would start to matter.

## What each card adds

| Potential up to | Strong scorer | Converters over scorers only | Maps | Depositor over converters | Maps | Equal mover over converters | Maps | Covered mover over converters | Maps |
|---|---|---|---|---|---|---|---|---|---|
| 8 | 60 | 0% | 0/12 | 0% | 0/12 | 0% | 0/12 | 0% | 0/12 |
| 8 | 150 | 0.3% | 5/12 | 1.5% | 9/12 | 0% | 0/12 | 0% | 1/12 |
| 24 | 60 | 3.4% | 8/12 | 0.4% | 5/12 | 1.5% | 3/12 | 1.9% | 5/12 |
| 24 | 150 | 8.5% | 10/12 | 3.2% | 12/12 | 3.8% | 9/12 | 5.4% | 11/12 |
| 48 | 60 | 62.4% | 12/12 | 1.5% | 10/12 | 5% | 10/12 | 11% | 12/12 |
| 48 | 150 | 82.8% | 12/12 | 2.5% | 11/12 | 6.2% | 10/12 | 12.3% | 12/12 |

## Distribution rules

| Potential up to | Strong scorer | Rule | Best plan uses a mover | Mean gain over no mover | Largest | Against equal W/T/L | Mean against equal | Range | Same card mix as equal | Same cells as equal | Strong scorers on the same cells | P stored on empty land first | P moved | P converted |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 8 | 60 | all:equal | 0/12 | 0% | 0% | 0/12/0 | 0% | 0% to 0% | 12 | 12 | 12 | 0 | 0 | 0 |
| 8 | 60 | occupied:equal | 0/12 | 0% | 0% | 0/12/0 | 0% | 0% to 0% | 12 | 12 | 12 | 0 | 0 | 0 |
| 8 | 60 | covered:equal | 0/12 | 0% | 0% | 0/12/0 | 0% | 0% to 0% | 12 | 12 | 12 | 0 | 0 | 0 |
| 8 | 60 | all:low | 0/12 | 0% | 0% | 0/12/0 | 0% | 0% to 0% | 12 | 12 | 12 | 0 | 0 | 0 |
| 8 | 60 | covered:capacity | 0/12 | 0% | 0% | 0/12/0 | 0% | 0% to 0% | 12 | 12 | 12 | 0 | 0 | 0 |
| 8 | 150 | all:equal | 0/12 | 0% | 0% | 0/12/0 | 0% | 0% to 0% | 12 | 12 | 12 | 0 | 0 | 0 |
| 8 | 150 | occupied:equal | 4/12 | 0.2% | 0.8% | 4/8/0 | 0.2% | 0% to 0.8% | 8 | 8 | 12 | 0 | 0 | 16.3 |
| 8 | 150 | covered:equal | 1/12 | 0% | 0.2% | 1/11/0 | 0% | 0% to 0.2% | 11 | 12 | 12 | 0 | 0 | 0 |
| 8 | 150 | all:low | 0/12 | 0% | 0% | 0/12/0 | 0% | 0% to 0% | 12 | 12 | 12 | 0 | 0 | 0 |
| 8 | 150 | covered:capacity | 1/12 | 0% | 0.2% | 1/11/0 | 0% | 0% to 0.2% | 11 | 12 | 12 | 0 | 0 | 0 |
| 24 | 60 | all:equal | 3/12 | 1.5% | 7% | 0/12/0 | 0% | 0% to 0% | 12 | 12 | 12 | 2 | 0 | 76.7 |
| 24 | 60 | occupied:equal | 10/12 | 12.3% | 44.4% | 10/2/0 | 10.6% | 0% to 35.4% | 2 | 4 | 7 | 0 | 19.2 | 108.7 |
| 24 | 60 | covered:equal | 5/12 | 1.9% | 7.7% | 4/7/1 | 0.4% | -5.1% to 7.5% | 8 | 10 | 11 | 4 | 0 | 81 |
| 24 | 60 | all:low | 7/12 | 3.7% | 15.5% | 6/5/1 | 2.2% | -4.4% to 9.8% | 5 | 6 | 9 | 3 | 21.1 | 110.9 |
| 24 | 60 | covered:capacity | 5/12 | 4.1% | 16.8% | 4/7/1 | 2.6% | -4.3% to 16.4% | 7 | 9 | 11 | 2 | 0 | 82.6 |
| 24 | 150 | all:equal | 9/12 | 3.8% | 13.3% | 0/12/0 | 0% | 0% to 0% | 12 | 12 | 12 | 5 | 21.1 | 109.7 |
| 24 | 150 | occupied:equal | 12/12 | 18.9% | 52.8% | 12/0/0 | 14.4% | 1.1% to 37.5% | 2 | 3 | 5 | 0 | 23.4 | 115.6 |
| 24 | 150 | covered:equal | 11/12 | 5.4% | 14% | 9/1/2 | 1.6% | -5.1% to 9.3% | 4 | 4 | 8 | 5 | 21.5 | 115 |
| 24 | 150 | all:low | 11/12 | 8% | 23.3% | 8/1/3 | 4.1% | -6.5% to 18.9% | 8 | 8 | 9 | 5 | 24 | 115.2 |
| 24 | 150 | covered:capacity | 11/12 | 8.5% | 23.7% | 10/1/1 | 4.5% | -5.2% to 18.3% | 4 | 5 | 6 | 4 | 19.2 | 113.4 |
| 48 | 60 | all:equal | 10/12 | 5% | 13.9% | 0/12/0 | 0% | 0% to 0% | 12 | 12 | 12 | 7 | 43 | 273.1 |
| 48 | 60 | occupied:equal | 12/12 | 41.2% | 53.8% | 12/0/0 | 34.7% | 17.8% to 47.6% | 6 | 9 | 9 | 0 | 50.9 | 289.2 |
| 48 | 60 | covered:equal | 12/12 | 11% | 20.4% | 10/0/2 | 5.9% | -2.9% to 12.1% | 4 | 7 | 8 | 9 | 46.9 | 259.2 |
| 48 | 60 | all:low | 12/12 | 14.7% | 34% | 10/0/2 | 9.4% | -8.6% to 24.3% | 5 | 7 | 9 | 8 | 41.8 | 252 |
| 48 | 60 | covered:capacity | 12/12 | 21.5% | 34.1% | 12/0/0 | 15.8% | 3.9% to 24.7% | 6 | 10 | 10 | 5 | 49.4 | 262.4 |
| 48 | 150 | all:equal | 10/12 | 6.2% | 17.6% | 0/12/0 | 0% | 0% to 0% | 12 | 12 | 12 | 7 | 43 | 273.1 |
| 48 | 150 | occupied:equal | 12/12 | 42.8% | 53.8% | 12/0/0 | 34.7% | 17.8% to 47.6% | 6 | 9 | 9 | 0 | 50.9 | 289.2 |
| 48 | 150 | covered:equal | 12/12 | 12.3% | 20.4% | 10/0/2 | 5.9% | -2.9% to 12.1% | 4 | 7 | 8 | 9 | 46.9 | 259.2 |
| 48 | 150 | all:low | 12/12 | 15.8% | 34% | 10/0/2 | 9.2% | -8.7% to 24.3% | 7 | 9 | 9 | 7 | 48.4 | 255 |
| 48 | 150 | covered:capacity | 12/12 | 22.9% | 34.1% | 12/0/0 | 15.8% | 3.9% to 24.7% | 6 | 10 | 10 | 5 | 49.4 | 262.4 |

## Geography

Natural Mult and starting cells under the two strong scorers.

| Potential up to | Strong scorer | Deck | Median natural Mult under strong scorers | Maps where strong scorers moved from their scorers-only cells | Median turn of the first strong scorer | Card mixes |
|---|---|---|---|---|---|---|
| 8 | 60 | scorers only | 1.46 | 0 | 1 | 2R 4W (12) |
| 8 | 60 | with converters | 1.46 | 0 | 1 | 2R 4W (12) |
| 8 | 60 | all:equal | 1.46 | 0 | 1 | 2R 4W (12) |
| 8 | 60 | covered:equal | 1.46 | 0 | 1 | 2R 4W (12) |
| 8 | 150 | scorers only | 1.46 | 0 | 1 | 2R 4W (12) |
| 8 | 150 | with converters | 1.46 | 1 | 1 | 2R 4W (7), 1K 2R 3W (3), 2K 2R 2W (2) |
| 8 | 150 | all:equal | 1.46 | 1 | 1 | 2R 4W (7), 1K 2R 3W (3), 2K 2R 2W (2) |
| 8 | 150 | covered:equal | 1.46 | 1 | 1 | 2R 4W (7), 1K 2R 3W (2), 2K 2R 2W (2), 1K 1M 2R 2W (1) |
| 24 | 60 | scorers only | 1.46 | 0 | 1 | 2R 4W (12) |
| 24 | 60 | with converters | 1.44 | 7 | 1 | 2K 2R 2W (5), 2R 4W (4), 1K 2R 3W (2), 3K 2R 1W (1) |
| 24 | 60 | all:equal | 1.44 | 7 | 1 | 2R 4W (4), 2K 2R 2W (3), 3K 1M 2R (2), 1K 2R 3W (2), 2K 1M 2R 1W (1) |
| 24 | 60 | covered:equal | 1.44 | 7 | 1 | 2R 4W (4), 2K 2M 2R (2), 1K 2R 3W (2), 3K 1M 2R (2), 2K 1M 2R 1W (1), 2K 2R 2W (1) |
| 24 | 150 | scorers only | 1.46 | 0 | 1 | 2R 4W (12) |
| 24 | 150 | with converters | 1.41 | 7 | 1 | 2K 2R 2W (5), 3K 2R 1W (4), 2R 4W (2), 1K 2R 3W (1) |
| 24 | 150 | all:equal | 1.37 | 8 | 1 | 3K 1M 2R (4), 2K 1M 2R 1W (4), 2R 4W (2), 2K 2M 2R (1), 2K 2R 2W (1) |
| 24 | 150 | covered:equal | 1.37 | 9 | 1 | 2K 2M 2R (4), 3K 1M 2R (3), 2K 1M 2R 1W (2), 1K 3M 2R (1), 2R 4W (1), 1K 1M 2R 2W (1) |
| 48 | 60 | scorers only | 1.46 | 0 | 1 | 2R 4W (12) |
| 48 | 60 | with converters | 1.09 | 12 | 3 | 3K 2R 1W (7), 4K 2R (5) |
| 48 | 60 | all:equal | 1.15 | 12 | 3 | 3K 1M 2R (5), 2K 2M 2R (5), 4K 2R (2) |
| 48 | 60 | covered:equal | 1.15 | 12 | 3 | 2K 2M 2R (9), 3K 1M 2R (3) |
| 48 | 150 | scorers only | 1.46 | 0 | 1 | 2R 4W (12) |
| 48 | 150 | with converters | 1.09 | 12 | 3 | 4K 2R (11), 3K 2R 1W (1) |
| 48 | 150 | all:equal | 1.15 | 12 | 3 | 3K 1M 2R (5), 2K 2M 2R (5), 4K 2R (2) |
| 48 | 150 | covered:equal | 1.15 | 12 | 3 | 2K 2M 2R (9), 3K 1M 2R (3) |
