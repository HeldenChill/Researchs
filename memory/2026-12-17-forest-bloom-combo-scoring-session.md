# Forest_Bloom session: combo scoring, soil, combo lab, rarity measure (2026-12-17, evening)

**RESUME HERE.** Next step proposed, owner has not answered yet: test an **Aspen that wakes only the trees beside it** (range 1, at most 8) instead of its whole root network, then rerun the rarity table below. If 5-step combos still pay far below about half of "fair", add length to the score.

Branch `main`. The simulator (`prototypes/forestbloom-sim/src`) is **unchanged**. This session is committed on main, not pushed. Follows [vocabulary and reach shapes](2026-12-17-forest-bloom-vocab-shapes-session.md) (that work is now on main and level with the local `origin/main` ref). Soil language design: [tree and soil note](2026-12-17-forest-bloom-tree-soil-session.md), decisions 12 to 24.

## 1. What the owner wants

- A long combo should be the way to the highest Vitality. The owner later called this an intuition without base logic, and asked to test it by rarity (section 5).
- One consistent way to calculate Vitality for a single trigger, a cluster and a long chain. No rule added or removed only to balance.
- Easy for players to understand. No limits: growth may explode, and one very rich soil cell may exist, but it must be very hard to make.
- No tree left too far behind the others.

## 2. Owner decisions

| ID | Decision | State |
|---|---|---|
| CS-1 | Scoring: a reaction collects all points and all boosts; at the end `Vitality = all points x (1 + all boosts)`. Boosts are **added**, not multiplied | agreed |
| CS-2 | Yew reach becomes `range 2 cross` | agreed; used in lab and tests, not in the simulator |
| CS-3 | Rejected: path multiplier (later trees favoured), cap per cell, square root curve (players cannot read it), soil levels, "one soil per step, the richest" (special case, inconsistent inside a cluster) | closed |
| CS-4 | Soil is a property of the cell, not the tree (owner's own wording) | agreed, matches decision 12 to 15 |

**Open, not confirmed by the owner:**

- One planting = one shared reaction, even beside two Aspens; at season end each timer tree is its own cause. Used in the lab and in the last two measurements.
- `1 soil = +1 boost` (instead of soil / 4, which is only a start value from doc 06) with Alder making soil only on its own timer, not when woken.
- Aspen rework (next step above).
- Default lifeScale and snagRot; they were never swept together.
- Should long combos win outright, or be one worthwhile style?

## 3. The agreed rule in detail

Each time a tree fires it adds its base points (no multiplier) and its boost. Boost = soil under that tree / 4, plus 0.5 per Birch beside it. Order does not matter. Firing twice counts twice. Relays (Aspen, Elder) add 0 points but their soil still boosts. One tree alone gives the same as today's game.

Worked example, reproduced by the real engine: 190 points x 6.5 = **1,235** (today's rule 360). Single Oak: 30 x 2 = 60 in both.

Vocabulary impact, not written yet: law L8 (multiplier per tree) must become a reaction law; W5 (soil boost) stays a boost sentence. No new word needed. Doc 12 also has an error to fix: Alder's kind is `cells`, but the engine and doc 06 feed only cells under living neighbouring trees.

## 4. Why soil and Aspen dominate

- Alder adds 1 soil per fire, and fires again every time it is woken. On two traced rich cells 84% and 88% of soil came from activations. Soil never goes down (one cell reached 251 in the traced game).
- Aspen wakes its whole root network in one step, so a group adds points and boost together: value grows about with the square of group size.

New rule against today, 12 x 12, 20 years, seeds 1 to 10, cross Yew, identical games, median Vitality:

| Life | Bot | Today | New, soil / 4 | New, 1 soil = +1, timer-only Alder |
|---|---|---:|---:|---:|
| x1 | farmer | 23,797 | 52,892 | 71,598 |
| x1 | network | 4,451 | 5,885 | 11,958 |
| x1 | spreader | 4,223 | 4,863 | 8,393 |
| x1 | saver | 5,809 | 6,867 | 8,781 |
| x2 | farmer | 877,872 | 17.1M | 6.7M |
| x3 | farmer | 908,561 | 13.4M | 13.3M |

Farmer, new rule soil / 4: 2-step combos make 41.2% (x1), 72.6% (x2), 81.8% (x3) of Vitality; 4+ steps 11.0%, 14.8%, 7.1%. Largest combo in the worst game stays under 22%. Yew still makes 52% (x1) and 73% (x3) of the farmer's points.

## 5. Rarity measure (owner's idea): real value = score x chance

640 boards from the 4 bots, every hand card on every free cell (200,709 options at life x1), new rule with soil / 4.

| Steps | Chance per option | Median score | Fair score (2 steps = 100%) | Paid |
|---|---:|---:|---:|---:|
| 2 | 1 in 55 | 80 | 80 | 100% |
| 3 | 1 in 719 | 413 | 1,040 | 40% |
| 5 | 1 in 6,690 | 1,107 | 9,700 | 11% |

Same size, 10 to 19 fires: 2 steps 1 in 587, mean 3,949; 3 steps 1 in 2,027, mean 1,847; 5 steps 1 in 22,301, mean 1,163. The 5-step combo is 38 times rarer and pays under a third. The rule sees size and soil, never length.

2-step combos have about 7 times the total real value of all longer ones at x1, about 18 times at x2.

Limits: 5-step rows are thin (30 options from 6 boards; the size-matched row 9 from 4 boards). Bots do not aim for chains, so natural chance is lower than a skilled player's. That is why the target is about half of fair, not all of it (assistant's proposal).

## 6. Combo lab (built)

- Page: `docs/explorations/forest-bloom-word-game/ForestBloom-Combo-Lab.html`. Source: `prototypes/forestbloom-explainer/src/lab/` (`engine.ts`, `view.ts`, `main.ts`, `check.ts`), `lab.html`, `lab-check.mjs`.
- Live simulation, as the owner asked ("simulation, not video or svg"): runs the simulator's own wave engine, 8 x 8 board, lifeScale 2, cross Yew. Plant, set up, add soil, clear, pause, step, undo, speed, end season, farmer bot Run, find best cell, ledger. Canvas with its own clock, not Motion Canvas, whose timeline cannot answer clicks.
- Commands in `prototypes/forestbloom-explainer`: `npm run lab:check` (example, single tree, farmer equals the simulator's farmer), `npm run lab` (build), `node lab-check.mjs <folder>` (headless Chrome run with screenshots).

## 7. Experiment files

`prototypes/forestbloom-sim/experiments/combo-scoring/`: `engine.patch` (logging, cross Yew, timer-only Alder switch, dropped path multiplier), `report.mjs` (bots), `rarity.mjs` (chance table), `report.txt` (full bot output). `README.md` there says how to run. The bots in these runs ignore Vitality when choosing, so scoring rules can be compared on identical games. Greedy does look at Vitality and is left out.
