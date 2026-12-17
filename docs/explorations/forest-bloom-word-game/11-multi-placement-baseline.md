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

## Addendum: snags and snag rot (2026-12-17, later)

Owner asked why only 3 to 6 trees remain. Trace (seed 1): farmer peaked at 19 trees around year 9, then collapsed to 1 Rowan, with 65 snags (74 blight snags made); network ended with 79 snags. Snags block placement, so dead wood, mostly from blight, choked the board.

Test: new knob `cfg.snagRot` (Infinity = off, default; old runs unchanged). A snag clears by itself at the season end where its age reaches snagRot (creation season counts as 1). No event is emitted. Command: `node src/economy-report.mjs --no-old --snagRot N`, base commit 553d6e0 plus this change. snagRot 2 did not finish (tool time limit); saver at snagRot 4 hit the 120 s stop rule at seed 4 (store 88, runaway breeding).

**snagRot Infinity**

| bot | final V (median) | min V | max V | placements | extras | births | hybrids planted | converted | store end | store max | trees | snags | board fill | player gain share | max waves | wave cap hits | time |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| greedy | 2451.3 | 1465 | 12930 | 80 | 0 | 9.5 | 2.5 | 0 | 7 | 7 | 2.5 | 27.5 | 1.7% | 2.2% | 2 | 0 | 37 s, 10 seeds |
| network | 6875 | 1772.5 | 59208.8 | 102 | 22 | 42 | 18.5 | 24 | 0 | 6 | 3.5 | 74.5 | 2.4% | 26.7% | 3.5 | 0 | 0 s, 10 seeds |
| farmer | 37915.6 | 12301.3 | 82692.5 | 121.5 | 41.5 | 48.5 | 0 | 47 | 0 | 5 | 6 | 53.5 | 4.2% | 31% | 5 | 0 | 0 s, 10 seeds |
| saver | 8551.3 | 2611.3 | 15943.8 | 91.5 | 11.5 | 44.5 | 29.5 | 15 | 0 | 10 | 3 | 67 | 2.1% | 26.8% | 3 | 0 | 0 s, 10 seeds |
| spreader | 6383.8 | 1700 | 25090 | 99.5 | 19.5 | 21 | 0 | 21 | 0 | 3.5 | 4.5 | 68.5 | 3.1% | 10.5% | 3 | 0 | 0 s, 10 seeds |

**snagRot 8**

| bot | final V (median) | min V | max V | placements | extras | births | hybrids planted | converted | store end | store max | trees | snags | board fill | player gain share | max waves | wave cap hits | time |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| greedy | 7770.6 | 2543.8 | 47315 | 80 | 0 | 21.5 | 9.5 | 0 | 11.5 | 12 | 2 | 2.5 | 1.4% | 18.6% | 3 | 0 | 33 s, 10 seeds |
| network | 7222.5 | 3703.8 | 45155 | 120 | 40 | 100 | 37 | 51.5 | 0.5 | 10 | 7 | 8.5 | 4.9% | 41.2% | 3.5 | 0 | 0 s, 10 seeds |
| farmer | 51096.3 | 18021.3 | 958451.3 | 130 | 50 | 59 | 0 | 59 | 1 | 6 | 8.5 | 6.5 | 5.9% | 46.9% | 5 | 0 | 0 s, 10 seeds |
| saver | 11193.8 | 3760 | 23022.5 | 103 | 23 | 84 | 40.5 | 44 | 3 | 18 | 5 | 7 | 3.5% | 26.4% | 3 | 0 | 0 s, 10 seeds |
| spreader | 127.5 | 0 | 300 | 80 | 0 | 0 | 0 | 0 | 0 | 0 | 7.5 | 7 | 5.2% | 0% | 1 | 0 | 0 s, 10 seeds |

**snagRot 4**

| bot | final V (median) | min V | max V | placements | extras | births | hybrids planted | converted | store end | store max | trees | snags | board fill | player gain share | max waves | wave cap hits | time |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| greedy | 9598.8 | 3980 | 43287.5 | 80 | 0 | 23.5 | 8 | 0 | 15 | 15.5 | 5.5 | 1.5 | 3.8% | 19.8% | 5 | 0 | 31 s, 10 seeds |
| network | 14626.3 | 4568.8 | 59995 | 113 | 33 | 80 | 40 | 39.5 | 1 | 8.5 | 6 | 3 | 4.2% | 44.1% | 4 | 0 | 18 s, 10 seeds |
| farmer | 110426.3 | 23796.3 | 439302.5 | 156 | 76 | 100 | 0 | 98 | 1.5 | 13 | 11.5 | 2.5 | 8% | 52% | 5 | 0 | 0 s, 10 seeds |
| saver | 24098.8 | 5190 | 901765 | 122 | 42 | 258.5 | 60 | 137.5 | 61 | 88 | 3.5 | 14 | 2.4% | 47.1% | 3 | 0 | 247 s, 4 seeds, STOPPED at seed 4 (247 s) |
| spreader | 0 | 0 | 0 | 80 | 0 | 0 | 0 | 0 | 0 | 0 | 7.5 | 3 | 5.2% | 0% | 1 | 0 | 0 s, 10 seeds |

### What it shows

1. Rot clears the board: median snags fall from 27.5 to 74.5 (off) to 1.5 to 14 (rot 4).
2. Vitality rises for every breeding bot: farmer median 37,915.6 (off), 51,096.3 (rot 8), 110,426.3 (rot 4); network 6,875 (off), 14,626.3 (rot 4).
3. **Trees stay few even with rot**: 2 to 11.5 at the end, board fill at most 8%. Snags were not the only limit. Births go to the store, never straight to the board, so living trees ≈ placements per season x average lifespan (about 1.5 x 8 = 12). This cap is structural.
4. Spreader collapses with rot (median V 127.5 at rot 8, 0 at rot 4, 0 births): isolated trees never breed, so it gets no seeds and no extras. Without rot it had bred next to snag-boxed neighbours.
5. Outliers grow: farmer max 958,451.3 (rot 8), saver max 901,765 (rot 4). Runaway seeds need a look before tuning.

### Open

- Do we want a fuller forest? If yes, the lever is placements or lifespans, not snags (for example: a share of births sprout on the board, cheaper extras, or longer lifespans).
- Pick a snagRot value or keep it off. Rot 4 and rot 8 both cleared the board.

## Addendum: longer lifespans (owner pick C, 2026-12-17)

Owner rejected births sprouting on the board (it takes forest control from the player and breaks the placement loop) and chose longer lifespans. New knob `cfg.lifeScale`: a tree lives genome lifespan x lifeScale seasons (1 = unchanged; breedAge unchanged). Board 12 x 12 = 144 cells. Snag rot off. Command `node src/economy-report.mjs --no-old --lifeScale L`.

**snagRot: Infinity, lifeScale: 1.5**

| bot | final V (median) | min V | max V | placements | extras | births | hybrids planted | converted | store end | store max | trees | snags | board fill | player gain share | max waves | wave cap hits | time |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| greedy | 5873.8 | 3065 | 48692.5 | 80 | 0 | 16 | 2.5 | 0 | 15 | 15 | 2 | 29.5 | 1.4% | 0.9% | 2.5 | 0 | 44 s, 10 seeds |
| network | 19120.6 | 3762.5 | 48984647.5 | 110.5 | 30.5 | 93 | 49.5 | 44.5 | 1 | 9 | 7.5 | 68 | 5.2% | 7.5% | 4 | 0 | 18 s, 10 seeds |
| farmer | 150994.4 | 68483.8 | 756771.3 | 178.5 | 98.5 | 143 | 0 | 133.5 | 3 | 18.5 | 13.5 | 57 | 9.4% | 39.6% | 6 | 0 | 0 s, 10 seeds |
| saver | 14748.8 | 3200 | 50178.8 | 98.5 | 18.5 | 63.5 | 36.5 | 26.5 | 1 | 14 | 6.5 | 69.5 | 4.5% | 30.2% | 3 | 0 | 0 s, 10 seeds |
| spreader | 12447.5 | 5800 | 59887.5 | 123.5 | 43.5 | 52 | 1 | 50 | 1 | 8.5 | 8 | 77 | 5.6% | 24.6% | 3 | 0 | 0 s, 10 seeds |

**snagRot: Infinity, lifeScale: 2**

| bot | final V (median) | min V | max V | placements | extras | births | hybrids planted | converted | store end | store max | trees | snags | board fill | player gain share | max waves | wave cap hits | time |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| greedy | 10457.5 | 3597.5 | 50535 | 80 | 0 | 23 | 5.5 | 0 | 18.5 | 18.5 | 3.5 | 16 | 2.4% | 9.2% | 3 | 0 | 46 s, 10 seeds |
| network | 34268.1 | 4123.8 | 720735 | 124.5 | 44.5 | 126.5 | 69.5 | 64.5 | 1 | 8.5 | 7.5 | 86.5 | 5.2% | 54.7% | 4 | 0 | 1 s, 10 seeds |
| farmer | 1845261.3 | 32887.5 | 5604376.3 | 210.5 | 130.5 | 255 | 0 | 191.5 | 70 | 74 | 22.5 | 55 | 15.6% | 75.3% | 6 | 0 | 1 s, 10 seeds |
| saver | 39088.1 | 4262.5 | 206207.5 | 103.5 | 23.5 | 85 | 41.5 | 38 | 3.5 | 16 | 11 | 65 | 7.6% | 37.1% | 3.5 | 0 | 2 s, 10 seeds |
| spreader | 46580.6 | 7867.5 | 1852875 | 139.5 | 59.5 | 89 | 3.5 | 82.5 | 3 | 9.5 | 18 | 62 | 12.5% | 30.8% | 3 | 0 | 0 s, 10 seeds |

**snagRot: Infinity, lifeScale: 3**

| bot | final V (median) | min V | max V | placements | extras | births | hybrids planted | converted | store end | store max | trees | snags | board fill | player gain share | max waves | wave cap hits | time |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| greedy | 6435.6 | 1570 | 397960 | 80 | 0 | 27.5 | 2.5 | 0 | 23 | 23 | 3 | 16.5 | 2.1% | 0.8% | 2 | 0 | 50 s, 10 seeds |
| network | 166723.1 | 8931.3 | 8684101.3 | 154.5 | 78.5 | 262.5 | 120.5 | 108 | 3 | 16 | 14.5 | 71 | 10.1% | 76.9% | 4 | 0 | 3 s, 10 seeds |
| farmer | 2057825.6 | 205138.8 | 16369406.3 | 212 | 132 | 274 | 0 | 193.5 | 101 | 101 | 32.5 | 46.5 | 22.6% | 68.6% | 5 | 0 | 1 s, 10 seeds |
| saver | 42161.3 | 9080 | 3687960 | 118.5 | 38.5 | 131 | 57 | 71 | 3.5 | 21 | 12.5 | 59 | 8.7% | 44.5% | 3 | 0 | 0 s, 10 seeds |
| spreader | 411533.8 | 6162.5 | 12018807.5 | 154 | 74 | 142 | 9.5 | 126.5 | 4.5 | 9.5 | 27.5 | 66.5 | 19.1% | 58.4% | 4 | 0 | 1 s, 10 seeds |

### What it shows

1. More trees, as intended: farmer 6 (x1) to 13.5 (x1.5), 22.5 (x2), 32.5 (x3); spreader 4.5 to 27.5. Board fill reaches 22.6% at x3.
2. Snags still take 46.5 to 86.5 cells in every row: longer life does not remove dead wood, so snags still cover more board than trees. Lifespan and snag rot address different limits.
3. Vitality runs away: farmer median 1,845,261.3 at x2, max 16,369,406.3 at x3. Longer-lived trees breed more (births 48.5 to 274), which buys more extras (41.5 to 132). Economy needs a brake before x2 or more is usable.
4. Spreader recovers at x2 and x3 (trees live long enough to gain neighbours).
5. Greedy barely moves (never buys extras); the gap to paying bots widens.

## Addendum: best seed, longest chain, peak forest (lifeScale 3, 2026-12-17)

Owner keeps the exploding economy (no brake). Analysis scripts in scratchpad, same code as commit e1e83ef.

### Best seed: farmer seed 6, final Vitality 16,369,406.25

| Source (tree, event, origin) | Fires | Vitality |
|---|---:|---:|
| Yew, activate, player | 2,968 | 12,340,796 |
| Yew, timer, auto | 426 | 1,763,580 |
| Hawthorn, activate, player | 3,240 | 1,191,324 |
| Oak, activate, player | 921 | 854,005 |

Not a long combo: deepest chain in this seed is 5 waves. The engine is width x repeats x soil:
1. One Aspen joined to a 29-tree root network; each placement beside it activates all 29.
2. E1 per-placement scope lets the network re-fire on every one of ~10 placements a season (season 21: 389 player fires, max 5 waves).
3. Soil never depletes: Alder lives 24 seasons at x3; one cell reached 392 soil. A Yew on 381 soil has multiplier 96.25; biggest single fire 15 x 20 targets x 96 = 28,800.
4. Vitality per year: 100, 2,093, 17,705, 327,023, 1,355,068, peak 2,278,554 in year 7, dips when the first network dies, rebuilds to 911,868 in year 17.

### Longest chain: farmer seed 8, season 65, 8 waves, 39 fires, gain 37,428 (player-started)

| Wave | Who fired | Gain |
|---|---|---:|
| 1 | Aspen on neighbor planted | 0 |
| 2 | 7 Yew, 7 Hawthorn, 3 Oak, 2 Alder, 1 Linden, 1 Strangler Fig on activate | 30,965 |
| 3 | 2 Rowan on death | 795 |
| 4 | 2 Elder on remove | 0 |
| 5 | Hawthorn, Strangler Fig, Yew on activate | 2,978 |
| 6 | 2 Rowan on death | 1,460 |
| 7 | 2 Elder on remove | 0 |
| 8 | 3 Hawthorn, Alder, Yew, Strangler Fig on activate | 1,230 |

The intended reaction loop works: Strangler Fig kills, Rowan clears the snag on death, Elder hears the remove and activates, Fig kills again. It ran twice before running out of targets. But 83% of the gain lands in wave 2 (the Aspen fan-out); deep waves pay little. Max waves per bot: farmer 8, network 6, spreader 6, saver 5.

### Peak forest: network seed 4, season 73, 72 living trees

72 trees + 72 snags = all 144 cells full. Every one of the 72 trees is a Hawthorn-line hybrid (for example "Hawthorn x Elder g1 x Hawthorn x Hawthorn g1 g2", up to generation 5); 30 distinct names. Peak trees per bot: network 72, spreader 63, farmer 52, saver 39. The board fills only at x3 and turns into a Hawthorn monoculture.

### Open

- Deep chains pay little next to wide fan-out; if long combos should be the star, deep waves need more reward (or fan-out less).
- Soil depletion stays open; today soil is the main multiplier.
- Hawthorn-line monoculture at peak: check whether breeding converges on Hawthorn in every seed.
