# 11. Multi-placement economy baseline

Run 2026-12-17, code at commit b725230 (branch `feat/forestbloom-economy`), command `node src/economy-report.mjs` in `prototypes/forestbloom-sim`. Design: `.cursor/plans/design/2026-12-17-forest-bloom-multi-placement-economy.md`.

## Setup

- Baseline economy (E4): yield 1 per converted seed, origin-based conversion (store seeds only), immediate reactions after each placement, seeds never expire.
- First placement each season free, extras cost 1, 2, 3 energy. Fixed hand of 3 fresh pool cards per season. All births go to the store at season end.
- E1 per-placement event scope, E2 timers at season end only.
- Reaction preset set, 12 x 12 board, 20 years x 4 seasons, seeds 1 to 10, medians unless named min or max.
- `old single` = previous loop (`runGame`, greedy agent, waves, reaction presets, births to hand). It hit the 120 s per-game stop rule at seed 3, so its row has 3 seeds only.
- Board fill = living trees at end / 144. Player gain share = gainPlayer / (gainPlayer + gainAuto).

## Result

| bot | final V (median) | min V | max V | placements | extras | births | hybrids planted | converted | store end | store max | trees | board fill | player gain share | max waves | wave cap hits | time |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| greedy | 2451.3 | 1465 | 12930 | 80 | 0 | 9.5 | 2.5 | 0 | 7 | 7 | 2.5 | 1.7% | 2.2% | 2 | 0 | 39 s, 10 seeds |
| network | 6875 | 1772.5 | 59208.8 | 102 | 22 | 42 | 18.5 | 24 | 0 | 6 | 3.5 | 2.4% | 26.7% | 3.5 | 0 | 0 s, 10 seeds |
| farmer | 37915.6 | 12301.3 | 82692.5 | 121.5 | 41.5 | 48.5 | 0 | 47 | 0 | 5 | 6 | 4.2% | 31% | 5 | 0 | 0 s, 10 seeds |
| saver | 8551.3 | 2611.3 | 15943.8 | 91.5 | 11.5 | 44.5 | 29.5 | 15 | 0 | 10 | 3 | 2.1% | 26.8% | 3 | 0 | 0 s, 10 seeds |
| spreader | 6383.8 | 1700 | 25090 | 99.5 | 19.5 | 21 | 0 | 21 | 0 | 3.5 | 4.5 | 3.1% | 10.5% | 3 | 0 | 0 s, 10 seeds |
| old single | 2412.5 | 830 | 3621.3 | n/a | 0 | 23 | n/a | 0 | n/a | n/a | 5 | 3.5% | 0% | 2 | 0 | 249 s, 3 seeds, STOPPED at seed 3 (134 s) |

## Observations

1. Paid extras raise Vitality. Farmer (41.5 extras, 47 seeds converted) has median 37,915.6 against greedy 2,451.3 and old single 2,412.5. Every bot that buys extras beats both single-placement rows on median.
2. The forest stays tiny. Trees at end are 2.5 to 6 (board fill 1.7% to 4.2%) for every row, old loop included. More placements did not fill the board; trees die faster than 1 to 1.5 placements per season replace them.
3. Fuel beats planting hybrids at yield 1. Farmer plants 0 hybrids and leads; saver plants the most hybrids (29.5) and sits at 8,551.3. This matches the owner's "Legendary fuel farming is valid" expectation in its cheapest form (every seed worth 1).
4. Player-started chains matter more with extras. Player gain share is 26.7% to 31% for network, saver and farmer, 10.5% for spreader (isolated trees hear no neighbour), 2.2% for greedy. Waves stay short (max waves 2 to 5, no wave cap hit).
5. Spread is wide. Network max 59,208.8 vs min 1,772.5; saver seed 1 kept 2,068 seeds in the smoke run (one runaway breeding seed). Medians hide outliers.

## Open questions

- Why do forests stay at 3 to 6 trees? Candidates: short lifespans (Birch 4), Strangler Fig removals, blight. Needs a death-cause count before tuning.
- Old single loop is slow on seed 3 (134 s to 183 s per game); the same runaway noted earlier (planner seed 2). Not investigated here.
- Yields B and C, genome eligibility, simultaneous timing, expiry and decay are untested (next comparisons, one factor at a time).
- No player evidence: this is bot economics only.
