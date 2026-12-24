# Tree groups: first balance run (2026-12-25)

**Question:** where are the first numbers of the 14-tree set wrong? [Design](../../../../.cursor/plans/design/2026-12-25-forest-bloom-tree-groups.md), [plan](../../../../.cursor/plans/implement/2026-12-25-forest-bloom-tree-groups-simulator.md).

**Answer:** no tree rules the clustered forest any more. **Strangler Fig still harms its owner. Cypress does almost nothing.** The numbers were not changed. The owner decides.

## Setup

8×8 board, 80 seasons, Shape D, dead trees stand one year, lives ×1. The old set has 11 trees and the agreed cross for Yew. The new set has 14 trees. 544 games, seeds 1 to 20 (scorer bot 1 to 8). A **silent** tree stays in the draw, but its rule never fires. "Silent / full" below 1 means the tree helps, above 1 means it harms.

## Results

| Set | Bot | Games | Median Vitality | Lowest | Highest | Largest shares (median) |
|---|---|---|---|---|---|---|
| reaction | farmer | 20 | 106,993 | 32,260 | 658,450 | Yew 41%, Hawthorn 31%, Rowan 15% |
| reaction | network | 20 | 7,697 | 2,952 | 30,888 | Yew 54%, hybrid 15%, Oak 10% |
| reaction | spreader | 20 | 480 | 75 | 1,365 | Yew 100% |
| reaction | saver | 20 | 8,297 | 2,338 | 15,597 | Yew 45%, hybrid 27%, Oak 13% |
| groups | farmer | 20 | 176,369 | 37,560 | 674,443 | Maple 31%, Sequoia 15%, Rowan 15% |
| groups | network | 19 | 21,635 | 4,951 | 74,241 | Maple 22%, Yew 18%, Sequoia 17% |
| groups | spreader | 20 | 2,769 | 1,009 | 4,374 | Sequoia 73%, Yew 27% |
| groups | saver | 20 | 10,823 | 4,832 | 32,615 | hybrid 37%, Maple 15%, Sequoia 13% |
| reaction | scorer | 8 | 33,587 | 8,363 | 171,545 | Yew 43%, Hawthorn 21%, Rowan 13% |
| groups | scorer | 8 | 59,482 | 13,672 | 185,198 | Maple 25%, Yew 21%, Oak 17% |

| Silent | Bot | Silent / full (median) | Better silent |
|---|---|---|---|
| Oak | farmer | 0.93 | 1 of 20 seeds |
| Birch | farmer | 0.97 | 0 of 20 seeds |
| Aspen | farmer | 0.20 | 1 of 20 seeds |
| Linden | farmer | 0.54 | 5 of 20 seeds |
| Rowan | farmer | 0.47 | 6 of 20 seeds |
| Willow | farmer | 0.89 | 9 of 20 seeds |
| Strangler Fig | farmer | 2.65 | 18 of 20 seeds |
| Yew | farmer | 0.91 | 0 of 20 seeds |
| Alder | farmer | 0.11 | 0 of 20 seeds |
| Elder | farmer | 0.91 | 4 of 20 seeds |
| Hawthorn | farmer | 0.94 | 0 of 20 seeds |
| Maple | farmer | 0.69 | 0 of 20 seeds |
| Sequoia | farmer | 0.83 | 0 of 20 seeds |
| Cypress | farmer | 0.99 | 1 of 20 seeds |
| broadleaf | farmer | 0.50 | 0 of 20 seeds |
| conifer | farmer | 0.65 | 0 of 20 seeds |
| flowering | farmer | 1.02 | 10 of 20 seeds |
| pioneer | farmer | 0.05 | 0 of 20 seeds |
| Strangler Fig | scorer | 1.10 | 6 of 8 seeds |

Warnings:

- One tree dominates: Yew makes 54% of the points for network, set reaction.
- One tree dominates: Yew makes 100% of the points for spreader, set reaction.
- One tree dominates: Sequoia makes 73% of the points for spreader, set groups.
- Tree harms its owner: Strangler Fig (silent / full 2.65, farmer, better silent in 18 of 20 seeds).
- Group does nothing: flowering (silent / full 1.02, farmer, better silent in 10 of 20 seeds).

Stopped (over 15 s in all or 350 ms in one step), not compared: groups|network|10|

## What the warnings mean

| Finding | In plain words |
|---|---|
| **Fig harms its owner** | Without Fig's rule the farmer scores 2.65 times as much (median), and more in 18 of 20 seeds. The scorer bot, which looks before it plants: 1.10 times, 6 of 8 seeds |
| **Flowering "does nothing"** | An average of opposites. Linden (0.54) and Rowan (0.47) help, Fig harms. Repair Fig, not the group |
| **Sequoia makes 73% for the spreader** | The spreader plants trees far apart. Sequoia is the one tree that scores alone, as designed. With neighbors its share is 12 to 17% |
| **Yew dominates two old-set rows** | The old problem. In the new set Yew makes 9 to 27% |

Seen in the tables, without a warning rule:

- **Cypress:** silent / full 0.99 and 1% of the farmer's points. Rowan against Cypress is not one-sided by our rule, but only because Cypress hardly matters.
- **Alder and Aspen carry the forest:** without Alder's soil the farmer keeps 11% of the score, without Aspen 20%. They make no points themselves, so the share column cannot show it.
- **Birch is a weak helper:** 0.97.

## Why Fig harms (read from the rules, not measured)

- Fig pays the victim's age × 10 once. Sequoia pays its own age × 10 every second year. So killing a Sequoia pays the same as **one** Sequoia year.
- Its victims are now Broadleaf and Conifer, the trees that make the points.
- A young victim leaves blight, which can take neighbors of the same group. The [study of 2026-12-18](../../../../memory/2026-12-18-forest-bloom-fig-and-decisions-session.md) found this chain in the old set.

Fig makes 3% of the farmer's points. Tripling its pay would not cover a loss of this size.

## Proposed changes, not applied

| Change | Why | Test |
|---|---|---|
| **Fig: `pick 1 by oldest`** in place of `by random` | Existing words. Old trees pay more and lose fewer remaining years. Close to old age they leave no blight. The simulator needs a small addition for it | farmer 20 + scorer 8 = 28 games |
| **Cypress: years lived × 10** in place of × 3 | Same factor as Sequoia and Fig | farmer 20 games |
| Alder, Aspen, Birch, Sequoia: leave | Play the page first. Alder's soil is part of the exploding economy the owner kept | none |

The silent games of the changed tree can be reused, so each change needs only new full games.

## What this run cannot show

- Bots are not players. Only the owner playing shows fun and readability.
- Eight scorer seeds are a hint, no more.
- Hands, breeding and Fig's pick share one row of random numbers. A silent rule can change later hands, so one seed is partly luck (Rowan: 0.04 to 9.50). Read the medians.
- Old and new sets draw different hands from the same seed. Compare their medians, not single seeds.
- A share counts whose own points grew, after all chain multiplication. Helpers show 0%.

## How it ran

- CPU: [budget](../../../../memory/2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first), one worker. The first try at `bots-new` was **stopped after 29 games by two overruns** (719 and 798 ms in one second). The owner approved two limits: a full second of rest after a step over 100 ms, and the end of a game after a step over 350 ms. After that: no overrun, highest second 672 ms.
- One game was ended by the second limit: network, seed 10, new set, 50,794 births by season 72. Breeding of hybrids can still explode, as in the old set (network, seed 6: 38,248 births). That game is not in the medians.
- Points per tree are `base × mult`, where `mult` is a fire's own boost times the sum of the `mult` of the trees that woke it. The plan's `base × own` missed the chain and gave 43% of Vitality in a check game. A test holds the sum to Vitality.
- Commands: `node balance.mjs <part>`, `node balance.mjs report`. Move `evidence/` away before a run with new numbers.
