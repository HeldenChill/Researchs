# Forest_Bloom · Tree sandbox: which 14 trees together

Status: **approved by the owner on 2026-12-25** ("approve"). [Plan](../implement/2026-12-25-forest-bloom-tree-sandbox.md). **Run the same day:** [results](../../../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md#tree-sandbox-which-new-trees-answer-a-planting). Owner: "we can test in a sandbox to choose the most appropriate tree combination". Before it: [screen of the 29 ideas](2026-12-25-forest-bloom-tree-ideas-screen.md).

## Intent

Find which combination of 14 drawn trees plays best, by trying combinations instead of arguing for them. First gap to close: most plantings get no answer.

- **Goal:** a short list of up to 3 sets, each proven on fresh seeds, for the owner to play.
- **Not goals:** new words, new art, changing the set now, final numbers.
- **Fails if** a set wins only by scoring explosions, or only on the seeds it was picked on.

"Sandbox" here is Claude's reading: bots play candidate sets in the simulator, and the set in use does not change. A page where the owner picks trees and plays is a different job.

## Approaches

| | Way | Trade-off |
|---|---|---|
| **A, picked** | Bots search combinations in stages | Thousands of games in minutes. Says nothing about fun |
| B | A page where the owner picks trees | Shows fun and readability. One person can try only a few |
| C | Pick on paper | No games. Has been wrong before, the 15th tree |

## How

```mermaid
flowchart TD
  S1[Stage 1: each new tree in each of the 14 places] --> S2[Stage 2: two or three good swaps together]
  S2 --> S3[Stage 3: best 3 sets on fresh seeds]
  S3 --> P[Owner plays the winner]
```

A swap goes into the same place in the draw, so a seed deals the same hands and games compare in pairs. Sets stay at 14 trees, and every group keeps 2 or more.

| Stage | Games | Bots and seeds |
|---|---|---|
| 1 | about 4,500 | farmer and network, seeds 1 to 20 |
| 2 | at most 3,200 | the same |
| 3 | about 830 | the 3 sets and today's set: farmer and network on 100 new seeds, scorer on 8 |

About 8,500 games, about 20 to 30 minutes, one worker under the [CPU budget](../../../memory/2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first). Every finished game is saved, so a stop loses nothing.

## New trees to try

Numbers are Claude's first values, taken from the nearest tree in the set. The group follows the job.

| Tree | Sentence | Group | Numbers from |
|---|---|---|---|
| Maple on planting | on planted, range 1, one per group, add 30 | Broadleaf | Maple |
| Planting breeder | on planted, range 1, pick 1 by oldest, create child | Flowering | Linden |
| Planting waker | on planted, range 1, activate | Pioneer | Aspen |
| Fern | on death, range 1, pick 1 by oldest, create child | Flowering | Linden |
| Mushroom | every 1, range 1, dead trees, add 10 | Broadleaf | Oak |
| Coffin Tree | on death, range 1, dead trees, add read years lived × 10 | Conifer | Sequoia |
| Mangrove | on death, range 1, add 1 to soil | Pioneer | Alder |
| Century Tree | every 1, self reaches age 11, range 0, add read age × 30 | Conifer | new |

Left out: the two trees that give years, until merged breeding can carry them.

## What "most appropriate" means

Written before the first game.

**A set must pass all of these:**

| Limit | Value |
|---|---|
| Score against today | from × 0.8 to × 3 |
| Games cut by the CPU limit | none |
| One tree's share of the points | at most half |
| Each new tree | is planted and acts |

**Then sets are ranked:**

1. Share of plantings that start a chain. Today at most 3 in 10, scorer 46%.
2. Chains of 3 or more steps per game.

A set wins only if, on the new seeds, its gain in point 1 holds with the whole 95% interval above zero. Also shown, not ranked: points per tree and the most planted sort within one game.

## Left to the builder

- Script in `prototypes/forestbloom-sim/experiments/tree-groups/`, no change in `src/`.
- Each new tree first proves on a hand board that it acts, before any counted game.
- Which swaps go into stage 2, by the ranking above.

## What it cannot show

Whether a player sees the answer to a planting, understands it, or enjoys it. Only play shows that.
