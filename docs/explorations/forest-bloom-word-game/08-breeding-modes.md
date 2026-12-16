# 08. Breeding experiment: five ways a birth can work

Owner (2026-12-17): breeding must be a signature mechanic, not a stream of hand cards thrown away in bulk. Try each candidate in turn. Draw fix for all modes: 3 fresh presets every season, bred seedlings stay on top (option 3). Rules for each mode are Claude's calls for the test, not approved design.

| Mode | A birth does this |
|---|---|
| hand | Child goes to the hand (today) |
| graft | Child merges into a parent (the one that scores, else the partner): +1 level, +0.5 multiplier per level |
| sprout | Child grows by itself on a free cell next to its parent, a sapling that acts after 2 seasons; no free cell, seed lost |
| grove | sprout, plus a 2 x 2 square of trees sharing a tag fuses: one tree gains 3 levels, 3 cells free up |
| bank | Each birth +1 seed; test tree Hazel (every 2 seasons, +0.2 x seeds per tree next to it) joins the draws |

Run: planner bot, 8 seeds per mode, 80 seasons on 12 x 12, targets off. Command per run: `node src/report.mjs 1 agent=planner start=<seed> breedMode=<mode> targets=0,0,0,0` (outputs in `prototypes/forestbloom-sim/out/modes/`, not committed). Medians over 8 seeds:

| Mode | Vitality year 4 | Vitality year 20 | Worst / best year 20 | Births | Blight snags | Longest chain | Living trees at end |
|---|---|---|---|---|---|---|---|
| hand | 1118 | **56223** | 2773 / 73188 | 22 | 33 | 35 | 2 |
| graft | 1615 | 37915 | **14468** / 81133 | 25 | 29 | 35 | 6 |
| sprout | 1735 | 29380 | 7515 / 76668 | **81** | **73** | **52** | 5 |
| grove | 1393 | 18133 | 7508 / 29603 | 22 | 46 | 38 | 7 |
| bank | **4150** | 38026 | **17883** / 67940 | 10 | 27 | 33 | 8 |

For comparison, before the draw fix (07 section 7, 12 seeds): year 20 median 4841.

## Findings

1. **The draw fix alone multiplied late Vitality by about 10.** Hand mode went from a 4841 median to 56223: with fresh presets every season, the bot is no longer stuck planting breeder children.
2. **Hand has the best median but the widest spread** (2773 to 73188). It is a gamble on lucky children.
3. **Graft and bank are the steadiest.** Their worst runs (14468, 17883) are 5 to 6 times the worst hand run. Breeding always helps a little.
4. **Bank starts fastest** (4150 at year 4), but Hazel is an extra tree in the draws, so part of the gain is Hazel, not breeding itself.
5. **Sprout makes breeding explode and spreads blight.** 81 births and 73 blight snags: saplings of one line grow next to each other and share tags, so one young kill sweeps a whole family. Chains are longest here (52 fires).
6. **Grove is the weakest as written.** Fusing removes 3 scoring trees for 3 levels on one; only about 2 groves form per run.
7. **The forest does not grow.** Every mode ends with 2 to 8 living trees after 80 placements. Lifespans of 4 to 12 seasons, blight and Fig kills mean the forest turns over instead of filling the 12 x 12 board. This goes against the owner's wish for a forest that grows like a Combolands island.
8. **Levels vanish with death.** Graft levels exist during play, but by the end every levelled tree has died (max level at end 0), so a line's growth is lost.

Limits: 8 seeds, so medians are rough; one planner bot; mode rules are first guesses.
