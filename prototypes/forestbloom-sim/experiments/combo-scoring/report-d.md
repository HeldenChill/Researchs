# Shape D against today and CS-1 (2026-12-19)

Same cases as `report.mjs`: 4 bots, 10 seeds, lifeScale 1, 2, 3. Full output in `report-d.txt` (`node report-d.mjs`, about 10 s; needs `srcd`, see README).

- **today**: the simulator's sum of fires. **CS-1**: all points x (1 + all boosts) for each reaction. **D**: values flow back, (points + absorbed) x own multiplier x m, split equally between the m wakers (SF-6 to SF-8).
- **T6**: today's engine (a tree fires once per waker). **once**: `fireOnce` (SF-6). The two engines play different games, because the bots react to different boards. Compare D only with the other "once" rows: they are the same games.
- Current rules: Aspen hears only beside itself, soil +0.25, Yew range 2 cross. Old `report.txt` used network-wide Aspen hearing, so its numbers are not comparable. Every baseline here was re-run.

## Median Vitality per game (same games within "once")

| Life | Bot | today T6 | CS-1 T6 | today once | CS-1 once | **D once** | D / CS-1 once |
|---|---|---:|---:|---:|---:|---:|---:|
| x1 | farmer | 13K | 26K | 16K | 30K | **29K** | 0.97 |
| x1 | network | 3.4K | 3.9K | 3.3K | 3.6K | **3.3K** | 0.93 |
| x1 | spreader | 3.3K | 3.5K | 3.9K | 5.0K | **4.4K** | 0.88 |
| x1 | saver | 4.2K | 4.5K | 3.2K | 3.7K | **3.6K** | 0.98 |
| x2 | farmer | 71K | 289K | 57K | 162K | **64K** | 0.40 |
| x2 | network | 8.1K | 11K | 9.2K | 12K | **9.7K** | 0.81 |
| x2 | spreader | 14K | 19K | 14K | 18K | **16K** | 0.89 |
| x2 | saver | 11K | 18K | 10K | 11K | **10K** | 0.91 |
| x3 | farmer | 158K | 844K | 120K | 423K | **241K** | 0.57 |
| x3 | network | 12K | 14K | 11K | 12K | **11K** | 0.92 |
| x3 | spreader | 71K | 230K | 47K | 120K | **48K** | 0.40 |
| x3 | saver | 21K | 36K | 28K | 32K | **29K** | 0.91 |

## Findings

1. **D is not explosive on these games.** The median D lies between today and CS-1 in every case: 0.40 to 0.98 of CS-1, and 1.0 to 2.0 times today. Compounding stays small because, with fire once, chains are short (longest 4 to 6 steps; 7 to 11 under T6).
2. **The tail is spikier than the median.** The best game can go above CS-1. With x2 spreader, the D max is 126K against a CS-1 max of 40K, and the worst top-combo share is 28%, against 18%. The x3 farmer worst share is 28%, against 19%. One deep chain with high multipliers is where compounding shows.
3. **Convergence is rare with this roster.** At most 2.5% of fires have m > 1. The maximum m is 4, seen once (x3 farmer). SF-6 changes very little until reach words or layouts make paths meet.
4. **Aspen is the hub.** Nearly every best combo is an Aspen reaction, sometimes Rowan. Aspen wakes the whole network alone, so every value flows back to it, and it multiplies the network's total by its own multiplier.
5. **Plantings no longer swallow the score.** D's planted share is 7 to 39%. CS-1's is 13 to 80% (x3 farmer: 39% against 79%). Timer reactions keep their weight under D, because a small reaction is no longer inflated by pooling every boost.
6. **D still rewards depth.** For x3 farmer, steps 3+ carry 28% under D, against 13% under today on the same games and 24% under CS-1.
7. **Fire once on its own lowers today's scores in big forests.** x3 farmer goes from 158K to 120K, and x3 spreader from 71K to 47K. Ping-pong re-fires were part of the value of dense clusters, and of the long T6 chains.

## Open for the owner

- Is Aspen as the one hub acceptable? Or should a planting's own tree, or each tree's own soil, share the hub role? This links to the soil language.
- Does the tail spike (finding 2) need a cap, or is it the payoff for deep builds?
- Convergence barely happens. Keep SF-6 for later reach words, or drop it to simplify?
