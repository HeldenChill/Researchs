# Tree groups: first balance run (2026-12-25)

**Question:** where are the first numbers of the 14-tree set wrong? [Design](../../../../.cursor/plans/design/2026-12-25-forest-bloom-tree-groups.md), [plan](../../../../.cursor/plans/implement/2026-12-25-forest-bloom-tree-groups-simulator.md).

**Answer:** no tree rules the clustered forest any more. **Strangler Fig costs its owner most of the score, but it is also the bridge to every chain of four steps or more. Cypress adds neither points nor links.** The numbers were not changed. The owner decides.

> **Linden changed on 2026-12-26 (owner).** It no longer breeds, it lets the trees in its 3×3 breed with each other. Every number for Linden in this report is about the old one. [Design](../../../../.cursor/plans/design/2026-12-26-forest-bloom-cards-pay-and-linden-hub.md).
>
> **Newest:** [Walnut in Willow's place](#walnut-in-willows-place). Score and chains of 4+ steps as today, chains of 5+ steps in 8 of 20 games instead of 1. It passes and is **in the set** (owner), Willow is out and the old poison ended. [As a 15th tree](#walnut-poison-as-a-tool-tested) it failed.
>
> **In the set since 2026-12-25 (owner):** [two years per act](#two-years-per-act), and the dead host feeds the soil. "Today" in that section means the kill before it, now the switch `fig-fast`. Faster strangling keeps the score repaired and brings back about twice as many chains of 4+ steps as the slow one, but still only 58% of today.
>
> [A new kill for Fig](#a-new-kill-for-fig-tested). Strangling slowly repairs the score and ends the poison, but costs most of the chains of 4+ steps.
>
> **Later the same day:** [two changes were tested](#two-changes-tested). Fig picking the oldest failed. Cypress hearing a birth helps, close to its pass rule.
>
> **Corrected the same day.** The owner: a tree's effect is "not only from point, but from it connecting ability too". The first version ranked trees mostly by points and called Fig only a harm. Read [Points and connections](#points-and-connections) first. It also replaces the medians for silent trees with geometric means, as the playbook asks for an exploding economy.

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

## Points and connections

The same 367 saved games were replayed to read who woke whom. Every replay gave the saved score. No new game, no changed rule. Measures and predictions were written in `connect.mjs` before the first replay.

```mermaid
flowchart LR
  P["Player plants"] --> A["Aspen"]
  A -->|4538| T["Timed trees and Hawthorn"]
  A -->|1233| F["Strangler Fig"]
  F -->|482| R["Rowan"]
  F -->|86| C["Cypress, end"]
  R -->|441| E["Elder"]
  E -->|276| T
  L["Linden gives birth"] --> N["Nobody hears it"]
```

Numbers on the arrows: how often it happened in 20 farmer games. Aspen's first arrow leaves out Fig, and Elder's arrow includes 36 wakings of Fig.

**Own points:** from the tree itself. **Points carried:** from trees it woke, directly or further down. Paths overlap, so carried shares do not add up to 100%. **Silent:** the same farmer games with its rule off.

| Tree | Can wake | Trees woken per act | Own points | Points carried | Silent: score left (95% interval) | Silent: chains of 3+ steps left | 4+ steps left |
|---|---|---|---|---|---|---|---|
| Oak | 0 kinds | 0.00 | 11% | 0% | × 0.91 (0.86 to 0.96) | 95% | 90% |
| Birch | 0 kinds | 0.00 | 0% | 0% | × 0.96 (0.94 to 0.97) | 100% | 100% |
| Aspen | 8 kinds | 5.66 | 0% | 57% | × 0.18 (0.12 to 0.28) | 42% | 37% |
| Linden | 0 kinds | 0.00 | 0% | 0% | × 0.45 (0.29 to 0.70) | 56% | 39% |
| Rowan | 1 kind | 0.38 | 14% | 20% | × 0.43 (0.22 to 0.87) | 5% | 0% |
| Willow | 0 kinds | 0.00 | 0% | 0% | × 0.80 (0.49 to 1.30) | 94% | 47% |
| Strangler Fig | 2 kinds | 0.24 | 3% | 28% | × 3.07 (2.00 to 4.72) | 38% | 0% |
| Yew | 0 kinds | 0.00 | 12% | 0% | × 0.87 (0.82 to 0.92) | 100% | 100% |
| Alder | 0 kinds | 0.00 | 0% | 0% | × 0.10 (0.07 to 0.15) | 97% | 97% |
| Elder | 8 kinds | 0.64 | 0% | 20% | × 0.78 (0.56 to 1.09) | 43% | 0% |
| Hawthorn | 0 kinds | 0.00 | 9% | 0% | × 0.91 (0.86 to 0.96) | 92% | 95% |
| Maple | 0 kinds | 0.00 | 30% | 0% | × 0.66 (0.59 to 0.75) | 95% | 91% |
| Sequoia | 0 kinds | 0.00 | 16% | 0% | × 0.82 (0.76 to 0.88) | 97% | 97% |
| Cypress | 0 kinds | 0.00 | 4% | 0% | × 0.97 (0.90 to 1.05) | 97% | 98% |

| Bot | Games | Acts per game | Woken by a tree | Biggest chain (mean) | Chains of 1 / 2 / 3 / 4 / 5 steps |
|---|---|---|---|---|---|
| farmer | 20 | 699 | 45% | 13.1 | 6198 / 953 / 277 / 101 / 1 |
| scorer | 8 | 496 | 44% | 9.8 | 1754 / 336 / 66 / 22 / 0 |
| network | 19 | 361 | 31% | 8.7 | 4083 / 581 / 37 / 6 / 0 |
| saver | 20 | 324 | 19% | 8.2 | 4749 / 408 / 25 / 2 / 0 |
| spreader | 20 | 223 | 0% | 1.0 | 4450 / 0 / 0 / 0 / 0 |

Links in the 20 farmer games: Aspen > Strangler Fig 1233, Aspen > Hawthorn 808, Aspen > Alder 805, Aspen > Sequoia 641, Aspen > Maple 641, Aspen > Yew 621, Aspen > Oak 578, Strangler Fig > Rowan 482, Aspen > Linden 444, Rowan > Elder 441, Strangler Fig > Cypress 86, Elder > Hawthorn 76, Elder > Alder 44, Elder > Strangler Fig 36, Elder > Maple 36, Elder > Sequoia 35, Elder > Oak 28, Elder > Linden 21.

### What this changes

| Tree | Points alone said | With connections |
|---|---|---|
| **Fig** | A harm, 3% of points | The only tree that leads from Aspen's side to the death side. Carries 28%. Without it: no chain of 4+ steps, but 3 times the score. **A key connector with too high a price** |
| **Rowan** | Good scorer, 14% | The strongest link for long chains: without it 5% of the chains of 3+ steps are left |
| **Elder** | Weak | Without it no chain of 4+ steps. Its effect on score is not certain (0.56 to 1.09) |
| **Aspen** | 0% of points | The hub: carries 57%, wakes 5.7 trees per act |
| **Linden** | 0% of points | Wakes nobody, because **no tree hears a birth**. It connects through seeds: without it 18% fewer plantings |
| **Alder** | 0% of points | Wakes nobody. Multiplies what others score |
| **Cypress** | Almost nothing | Also adds no link. It can only end a chain |

- **There is one road to a long chain:** Aspen, Fig, Rowan, Elder. Lose Fig, Rowan or Elder and chains of 4+ steps are gone.
- **Fig wastes 42% of its kills.** In 2,354 acts it killed 718 trees. 418 kills were heard by Rowan or Cypress. The other 300 cost a tree and opened nothing.
- **Cypress is eaten by its own partner.** It waits for Fig's kills, but it is a Conifer, so Fig kills it too. Trees Fig can kill reach 129 to 163 plantings alive at a year end, Rowan 242. That this is the reason for Cypress's few acts (400 against Rowan's 1,163) fits the rules but was not tested alone.
- **Elder arrives late.** Aspen has usually woken the same neighbors, and each tree acts once per chain. Elder wakes 0.64 trees per act.
- **Most acts are still alone:** 82% of the farmer's chains have one step, 5% have three or more.

Predictions: all four held (Aspen carries most, Fig opens the long chains, Cypress and Linden wake nobody). For Fig the full answer is wider: Rowan matters even more for chains of three steps.

## What the warnings mean

| Finding | In plain words |
|---|---|
| **Fig harms its owner** | Without Fig's rule the farmer scores 2.65 times as much (median), and more in 18 of 20 seeds. The scorer bot, which looks before it plants: 1.10 times, 6 of 8 seeds |
| **Flowering "does nothing"** | An average of opposites. Linden (0.54) and Rowan (0.47) help, Fig harms. Repair Fig, not the group |
| **Sequoia makes 73% for the spreader** | The spreader plants trees far apart. Sequoia is the one tree that scores alone, as designed. With neighbors its share is 12 to 17% |
| **Yew dominates two old-set rows** | The old problem. In the new set Yew makes 9 to 27% |

Seen in the tables, without a warning rule:

- **Cypress:** silent / full 0.99, and 1% (median) or 4% (mean) of the farmer's points. Rowan against Cypress is not one-sided by our rule, but only because Cypress hardly matters.
- **Alder and Aspen carry the forest:** without Alder's soil the farmer keeps 11% of the score, without Aspen 20%. They make no points themselves, so the share column cannot show it.
- **Birch is a weak helper:** 0.97.

## Why Fig harms (read from the rules, not measured)

- Fig pays the victim's age × 10 once. Sequoia pays its own age × 10 every second year. So killing a Sequoia pays the same as **one** Sequoia year.
- Its victims are now Broadleaf and Conifer, the trees that make the points.
- A young victim leaves blight, which can take neighbors of the same group. The [study of 2026-12-18](../../../../memory/2026-12-18-forest-bloom-fig-and-decisions-session.md) found this chain in the old set.

Its own points are 3% and it carries 28%. Even so, the forest scores three times as much without it.

## Two changes tested

Owner: yes to both, one at a time. 56 new games. The pass rules and predictions were written in `changes.mjs` before the first game. The set itself is unchanged. Both changes are switches in `balance.mjs`.

| Change | Farmer, 20 seeds: score against today | Chains of 3+ steps | Chains of 4+ steps | Pass rule |
|---|---|---|---|---|
| **Fig picks the oldest** | × 0.86 (0.56 to 1.32) | 276 of 379, 73% | 63 of 102, 62% | **Failed both parts** |
| **Cypress hears a birth** | × 1.11 (0.94 to 1.31), higher in 16 seeds, lower in 3 | 430 of 379, 113% | 103 of 102 | **Chains passed, score narrowly failed** |

Scorer bot, 8 seeds, a hint only: × 1.14 (0.53 to 2.45) and × 0.96 (0.63 to 1.47).

**Fig, why the idea was wrong.** It assumed old neighbors. Its victims are on average **1.7 years old**, and 81% are 3 or younger. Picking the oldest moves that to 2.2. Many plantings a year wake Fig through Aspen: 303 of 718 kills come right after a planting. Young victims leave blight, and all blight in this set starts with a kill. The proposal promised the same number of kills to hear and less blight for each. Neither came true.

**Cypress, how to read the narrow miss.** The rule asked for a score clearly under 0.95 without Cypress. Result: × 0.88 (0.74 to 1.03), against × 0.97 (0.90 to 1.05) before. That test compares games that drift apart by luck. Looked at afterwards: in all 20 seeds the changed game has the same births, plantings and kills as today, so the difference is Cypress alone. Its own points rise from 3.8% to 10.7% (mean) and Linden gets a listener, 200 times. No tree has to die for it. Cypress still wakes nobody, so no chain gets longer than before.

## Why the player's chain stops

A chain started by planting cannot pass 4 steps with these 14 trees. Aspen wakes every connected tree at step 2 and a tree acts once per chain. Whatever Elder touches is connected to Aspen, so it has already acted. Measured: 78 acts at step 4, none at step 5. `probe-chains.mjs` shows it on small boards, and shows 5 steps with one bred tree.

Farmer and scorer never plant a bred seed, so nothing above measures bred trees. Findings on breeding and a proposal: [chains and breeding](../../../../.cursor/plans/design/2026-12-25-forest-bloom-chains-and-breeding.md).

## Life repaired, breeding rule tested

Owner: yes. In the set now: **Cypress hears a birth**, and **children get the full life**. A parent still pays one year for a forced birth, but its line no longer inherits the loss. All games above were played before these two changes, at commit `adb39a4`.

The breeding rule (two groups: the older gives job and body, the younger when, whom and reach. One group: one number one step better) is a switch, `breedRule: 'age'`, off by default. 80 games, network and saver, the only quick bots that plant bred seeds. Pass rules were written in `breed-rule.mjs` before the first game.

| | Network: coins | Network: age rule | Saver: coins | Saver: age rule | Pass |
|---|---|---|---|---|---|
| Score, age rule against coins | 1 | × 0.99 (0.55 to 1.80) | 1 | × 0.93 (0.61 to 1.44) | **No** |
| Chains of 3+ steps | 105 | 58 | 73 | 28 | **No** |
| Base points per act, generation 3 and later | 20.1 | 20.8 | 19.9 | 50.1 | Yes |
| Games ended by the CPU limit | 4 of 20 | 0 of 20 | 0 | 0 | Yes |
| Births per game, median of all 20 | 74 | 57 | 102 | 44 | |

Network compares the 16 seeds where both games ended normally.

- **It fails two of four rules, so it stays off.** Predicted: all of the first three hold. Wrong for score and chains.
- What works: numbers grow, and the runaway games stop.
- What does not: bred trees wake far fewer others. The cause is not isolated. Counted over all pairs, only slightly fewer children can wake a whole forest (3.3% against 4.3%) or answer an event with an event (15.4% against 17.3%).
- **These bots never choose who stands beside whom.** The point of the rule, a child the player can plan, is not measured.
- **Side effect of the life repair:** more network games run away with the coin rule, 4 of 20 now, 1 of 20 before.

## A new kill for Fig, tested

Owner: the poison after a kill is too much, find a new mechanism. [Seven ideas](../../../../.cursor/plans/design/2026-12-25-forest-bloom-fig-kill-ideas.md), three tests, 28 games each. All are switches in `balance.mjs`, the set is unchanged. Rules and predictions were written in `fig-kill.mjs` before the first game. The set had changed since the older games, so today and silent Fig were played again: 140 games in all.

- **No poison:** today's kill, clean dead tree. The control.
- **Slow:** Fig holds the oldest Broadleaf or Conifer. Each act takes one year of its life and scores its age × 10. The last year kills it, inside the chain, without poison.
- **Slow and feed:** the same, and the ground under the victim gets 1 soil per year it lived.

| Farmer, 20 seeds | Today | No poison | Slow | Slow and feed | Silent Fig |
|---|---|---|---|---|---|
| Score against today | 1 | × 1.55 (0.90 to 2.66) | **× 3.35** (2.26 to 4.97) | **× 4.57** (3.00 to 6.98) | × 3.66 (2.26 to 5.94) |
| Score of a forest without Fig's rule, against this | × 3.66 | × 2.37 (1.32 to 4.26) | × 1.09 (0.63 to 1.89) | × 0.80 (0.47 to 1.37) | |
| Chains of 3+ steps | 407 | 374 (92%) | 349 (86%) | 349 (86%) | 366 (90%) |
| **Chains of 4+ steps** | 95 | 54 (57%) | **28 (29%)** | **28 (29%)** | 0 |
| Kills | 708 | 740 | 339 | 339 | |
| Mean age of the victim | 1.7 | 2.2 | 7.5 | 7.5 | |
| Fig's own points / carried | 3% / 23% | 2% / 17% | 14% / 3% | 13% / 4% | |
| Rowan's own points | 14% | 10% | 3% | 4% | 1% |
| Broadleaf and Conifer alive per year | 3.4 | 4.4 | 7.5 | 7.5 | 9.7 |

| Pass rule | No poison | Slow | Slow and feed |
|---|---|---|---|
| Score clearly above today | No | **Yes** | **Yes** |
| Chains of 4+ at least 80% of today | No | **No** | **No** |
| Fig's own points under 50% | Yes | Yes | Yes |

- **Poison was the smaller part.** Without it Fig still costs its owner more than half of the score. The fast kill of young trees is the rest.
- **The slow kill repairs Fig.** A forest with it scores about as much as one without Fig. Victims are grown trees, and nothing is poisoned.
- **Feeding the ground adds × 1.36** (1.27 to 1.47), higher in all 20 seeds, with exactly the same plantings, births and chains as the slow kill alone. It is points only, on top of an economy that already explodes.
- **The price is long chains.** Half the kills, so Rowan hears Fig 169 times instead of 457, and chains of 4+ steps fall to 29%. No change here passes all three rules.
- The scorer (8 seeds, a hint) points the same way for the slow kills: × 2.39 (0.98 to 5.86) and × 3.34 (1.36 to 8.21). Chains of 4+ fall from 18 to 1.
- Predictions: the slow kills came out as predicted, also the failure in long chains. The control scored a little more than predicted, within a wide interval.

### Two years per act

Owner: yes to 28 more games. The same as "slow and feed", but each act takes **two** years of the host's life. It is the set's rule now, so it needs no switch. Rules unchanged, predictions written in `fig-kill.mjs` before the first game. The simulator did not change since the 140 games, so they are the comparison.

| Farmer, 20 seeds | Today | Slow and feed, 1 year | **2 years** | Silent Fig |
|---|---|---|---|---|
| Score against today | 1 | × 4.57 (3.00 to 6.98) | **× 3.06** (1.94 to 4.85) | × 3.66 (2.26 to 5.94) |
| Score of a forest without Fig's rule, against this | × 3.66 | × 0.80 (0.47 to 1.37) | × 1.20 (0.66 to 2.16) | |
| Chains of 3+ steps | 407 | 349 (86%) | **424 (104%)** | 366 (90%) |
| **Chains of 4+ steps** | 95 | 28 (29%) | **55 (58%)** | 0 |
| Kills | 708 | 339 (48%) | 477 (67%) | |
| Mean age of the victim, 3 or younger | 1.7, 81% | 7.5, 5% | 5.5, 26% | |
| Fig's own points / carried | 3% / 23% | 13% / 4% | 11% / 10% | |
| Broadleaf and Conifer alive per year | 3.4 | 7.5 | 6.6 | 9.7 |

| Pass rule | 2 years |
|---|---|
| Score clearly above today | **Yes** |
| Chains of 4+ at least 80% of today | **No**, 58% |
| Fig's own points under 50% | Yes |

- **It brings chains back, not all of them.** Against 1 year: 1.35 more chains of 4+ per game (0.40 to 2.30), more in 14 of 20 seeds. Against today: 2.00 fewer (0.26 to 3.74 fewer), fewer in 13.
- **The price is about a third of the score of the slow kill:** × 0.67 (0.44 to 1.01), higher in 7 of 20 seeds. The interval just touches 1.
- **As many long chains as "no poison" (54), at about twice its score,** and without the many young victims: 26% against 74%.
- The scorer (8 seeds, a hint) points the same way: score × 2.70 (1.26 to 5.78) against today, chains of 4+ 8, against 1 for the slow kill and 18 today.
- **After the kill** the cell holds a plain dead tree. It stands through the next year and blocks planting, unless Rowan clears it first, which scores and wakes Elder. The ground keeps 1 soil per year the host lived.
- **Poison is not gone from the rules.** Fig cannot cause it any more. A bred tree can: Rowan's job with another parent's living target kills at once, and a young victim is poisoned. Farmer and scorer plant no bred trees, so these games show none of it. In 6 network games (seeds 1 to 6, one ended by the CPU limit) bred trees killed 3 times and 3 trees were poisoned, all in one game.
- **Check after the change:** 19 saved games, played again with the new set and the old kills as switches, gave exactly the saved scores.
- Predictions: kills, victim age, score and all three rules came out as predicted. Long chains did a little better than the predicted 40 to 55%.

## Walnut, poison as a tool, tested

Owner: change what poison does. Picked: it makes touching trees act an extra time, for a year of life. [Design](../../../../.cursor/plans/design/2026-12-25-forest-bloom-poison-hurry.md). Walnut wakes its neighbors every year, and each woken tree acts, then pays one year. 72 games, switch `walnut`, rules and predictions written in `walnut.mjs` before the first game. Both sides draw from the same 15 trees. "Silent" is a Walnut that never acts.

| Farmer, 20 seeds | Set today, 14 trees | Walnut silent | Walnut acts |
|---|---|---|---|
| Score, acting against silent | | 1 | × 1.24 (0.56 to 2.73) |
| Chains of 3+ steps | 424 | 259 | 314 |
| **Chains of 4+ steps** | **55** | 33 | **27** |
| Chains of 5+ steps | 1 | 0 | 5 |
| Points carried by Walnut | | 0% | 26% |
| Extra acts paid for, trees that died paying | | | 1264, 100 |

| Pass rule | Result |
|---|---|
| More chains of 4+ steps than silent | **No.** 0.30 fewer per game (1.17 fewer to 0.57 more) |
| Score not clearly lower | Yes, but the interval is very wide |
| Score at most × 3, no new runaway games | Yes. Network games ended by the limit: 1, against 3 with a silent Walnut |
| No tree over half of the points | Yes, Maple 26% |

- **It fails rule 1, so it does not enter the set.** The prediction was 1.3 to 2 times the long chains. That was wrong.
- **A 15th tree has a price of its own.** A silent Walnut alone takes chains of 4+ from 55 to 33: 1.10 fewer per game (0.04 to 2.16 fewer). The long road needs four certain trees in one place, and each is now drawn less often. With an acting Walnut it is 1.40 fewer than today's set (0.28 to 2.52 fewer).
- **It uses up the trees Elder would wake.** Elder wakes 116 trees, against 169 with a silent Walnut. The hand-built board had a free tree behind Elder, a real forest rarely has. This fits the numbers, it was not tested alone.
- **Missed in the design: Willow already does half of this for free.** It makes the timers of its neighbors one year shorter, so a tree that acts every 2 years acts every year. Walnut only adds Hawthorn, the price and the link.
- It does connect: Walnut carries 26% of the points, second to Aspen with 50%. Chains of 5 steps came from plain trees for the first time in more than one or two games, 5 in 20.
- The scorer (8 seeds, a hint) shows no gain: score × 0.82 (0.27 to 2.49), chains of 4+ 4 against 5.
- The bots put Walnut anywhere. A player who puts it beside an old tree gets more. That was not measured.

### Walnut in Willow's place

Owner: yes to 28 more games. Same Walnut, in Willow's slot, so the set stays at 14 and a seed draws the same hands until the first bred child differs. Against the saved games of today's set. Same four rules, predictions written before the first game. It is the set's Walnut now. The set before it is the switch `willow`.

| Farmer, 20 seeds | Today | Walnut for Willow |
|---|---|---|
| Score against today | 1 | × 1.11 (0.64 to 1.93), higher in 8 |
| Chains of 3+ steps | 424 | 419 |
| **Chains of 4+ steps** | 55 | **60**, difference per game 0.25 (0.91 fewer to 1.41 more) |
| **Chains of 5+ steps** | 1 | **11**, in 8 games instead of 1 |
| Chains of 6 steps | 0 | 2 |
| Points carried | Willow 0%, Aspen 63% | Walnut 28%, Aspen 46% |
| Fig's kills, births | 477, 2229 | 370, 1923 |

| Pass rule | Result |
|---|---|
| More chains of 4+ steps than today | **Yes as written, but not proven:** 60 against 55 is within luck |
| Score not clearly lower | Yes, no clear change |
| Score at most × 3, no game ended | Yes. Network was not played in this part |
| No tree over half of the points | Yes, Cypress 20% |

- **What it adds is length and connection, not points.** 0.50 more chains of 5+ per game (0.11 to 0.89 more). This was not one of the written rules. 38 of the 60 chains of 4+, and all 11 of 5+, happen at year end, without a planting. A planted chain of plain trees still stops at 4.
- **Willow never wakes anybody,** so it carries nothing. Walnut is the second connector after Aspen.
- **Price:** fewer kills by Fig (78%), fewer births (86%), because trees that pay live shorter.
- The scorer (8 seeds, a hint) points the same way: score × 1.35 (0.35 to 5.30), chains of 4+ 10 against 8.
- Predictions: all inside the written ranges.

## Merged abilities, tested

**This is the first version, where growth was sure. The owner replaced it the next session: [rare growth and a price](#rare-growth-and-a-price-for-breeding).**

Breeding rule `merge`: one coin picks the body, shared abilities grow, another ability joins, two at most ([design](../../../../.cursor/plans/design/2026-12-25-forest-bloom-merging-abilities.md)). It ran against today's coins, with Walnut in the set: network and saver, 20 seeds each, 80 games. The pass rules stood in the [script](breed-rule.mjs) before the first game.

**All five rules pass for both bots. Growth has no ceiling, so the rule is not ready for the set as it is.**

| Pass rule | Network, 17 seeds | Saver, 20 seeds |
|---|---|---|
| 1 Chains of 3+ steps, at least as many | Yes, 265 against 97. **Within luck:** 9.9 more per game (0.8 fewer to 20.6 more) | Yes, 349 against 111, 11.9 more per game (1.9 to 21.9) |
| 2 Score, geometric mean at least 1 | Yes, × 7.22 (2.74 to 18.99), higher in 16 | Yes, × 4.89 (3.14 to 7.61), higher in 19 |
| 3 Points per act, generation 3 and later above drawn trees | Yes, 434.3 against 28.4 | Yes, 107.2 against 22.6 |
| 4 Most planted sort at most a third, all games | Yes, 14% | Yes, 17% |
| 5 At most one more game ended by the CPU limit | Yes, 0 against 3 | Yes, 0 against 0 |

| | Network: coins | merge | Saver: coins | merge |
|---|---|---|---|---|
| Median score | 34,341 | 154,751 | 32,160 | 143,879 |
| Chains of 4+ | 18 | 23 | 5 | 41 |
| Chains of 5+ | 4 | 3 | 1 | 3 |
| Chains of 3+ per 1,000 acts | 11.9 | 13.0 | 11.9 | 25.7 |
| Births per game | 1,268 | 362 | 225 | 222 |
| Life at birth, mean | 10.9 | 21.5 | 9.9 | 11.4 |
| Own points of bred trees | 23% | 63% | 41% | 69% |
| Sorts of bred trees planted | 137 | 49 | 171 | 72 |

**What works**
- Lines become special, as the owner asked. Points per act rise from 28 in drawn trees to 67 in generation 3 and 179 in generation 5 (network), and to 57 and 76 (saver). With coins they fall below drawn trees.
- Births no longer explode. No merge game was ended, three coin games were. One partner per birth is the likely reason, but it was not tested alone.
- For saver the chains are also denser, not only more.

**What does not**
- **A few games run away.** Four of the 17 compared network games are 58 to 653 times their coin game, the best one at 19 million points. The middle game is × 3.9 for network and × 4.1 for saver, so the gain itself is not luck, but its size depends on those games.
- **Two spirals, read from the end boards of two of those games:**
  - *Points from age with birth* (seed 16). Points gain "times age", the shared birth gains reach and then life, and a longer life means a higher age. All of it multiplies: base points per act go from 33 in the first quarter of the game to 3,023 in the last.
  - *Waking or birth past its limit* (seed 19). These have no number, so after reach 3, or with roots, every generation adds two years of life without end. Lives reach 38, a drawn tree has at most 12. The forest fills 59 of 64 cells and hardly dies.
- **Variety inside one game drops.** Rule 4 counted all games together and missed it. In one network game the most planted sort takes 38% in the middle game and more than a third in 13 of 20. With coins it is 23% and 4 of 20. Saver: 26% against 17%.
- For network, more chains come from more acts. The share of acts that chain is about the same as with coins.
- **The pass rules had no upper limit for the score.** The Walnut test had "at most × 3". It was left out here by mistake, and this rule would have failed it for both bots.

**Predictions:** rules 1 to 4 were right. Two were wrong: the size (score × 1.2 to 3 and chains × 1.2 to 2 were expected, it became × 5 to 7 and about × 3), and the danger. The CPU limit held, the score did not stay in hand.

**What the bots cannot show:** they never choose who stands beside whom, so they say nothing about aiming for a child or being surprised by one.

## Rare growth and a price for breeding

The owner, 2026-12-25: a ceiling first. Then, on seeing it: breeding must not always make a tree stronger, a number **rarely rises and can fall**. And: **every birth costs both parents 10% of their whole life**, forced births by Linden too, and a tree that would die of it cannot breed.

**In the set since 2026-12-25 (owner: "yes").** `breedRule: 'coins'` plays the set before.

**Growth from breeding is tamed. With both rules, 1 of 80 games is above 10 times the middle game, and that one comes from rich soil, not from breeding.**

| Version | Rule |
|---|---|
| `free` | A shared ability always grows one step, no ceiling (section above) |
| `life` | The same, life at most 12 years |
| `rare` | Every number of a child rolls once: 1 in 10 a step up, 1 in 10 a step down, 2 in 10 up if both parents have the ability. Limits: life 4 to 12, reach 1 to 2, points 10 to 50, age × 3 to 14, soil 1 to 3, boost 0.5 to 1.5, years taken 1 to 4 |
| `open` | `rare` where only life has an upper limit |
| `cost` | `rare`, and every birth costs both parents a tenth of their whole life |
| `picky`, `cost-picky` | `rare` and `cost` with a bot that plants the strongest seed and pays with the weakest, against coin games played the same way |

Against today's coins, seeds 1 to 20, and in brackets seeds 21 to 40 where played. Network, then saver:

| | Score, geometric mean | Best game / middle game | Births per game | Most planted sort, middle game |
|---|---|---|---|---|
| coins | 1 | 3.4 (2.0), 3.9 (3.1) | 1,268, 225 | 22%, 17% |
| `free` | × 7.2, × 4.9 | 124, 7.5 | 362, 222 | 38%, 26% |
| `life` | × 6.0, × 4.9 | 167, 10.3 | 215, 205 | 34%, 25% |
| `open` | × 4.1, × 2.2 | 31, 4.9 | 138, 145 | 34%, 19% |
| `rare` | × 2.8 (1.5), × 2.1 (2.3) | 17.7 (2.6), 4.9 (11.6) | 142, 137 | 35% (35%), 19% (19%) |
| **`cost`** | **× 1.5 (1.8), × 1.5 (1.8)** | 4.3 (55), 10.8 (7.7) | 57, 125 | 39% (29%), 23% (19%) |
| `picky` | × 4.5, × 2.1 | 78, 4.9 | 329, 134 | 47%, 42% |
| `cost-picky` | × 1.0 (1.6), × 1.2 (1.3) | 4.3 (49), 3.8 (2.8) | 80, 92 | 36% (27%), 28% (28%) |

**Pass rules.** The five of the first run, and three new ones fixed before the first game: score at most × 3, best game at most 10 times the middle one, most planted sort in the middle game at most a third. `free` fails the new ones, so they catch what the old five missed.

| `cost` | Seeds 1 to 20 | Seeds 21 to 40 |
|---|---|---|
| Network | 7 of 8. Fails variety in one game, 39% | 7 of 8. Fails runaway, 55 times |
| Saver | 7 of 8. Fails runaway by little, 10.8 times | 8 of 8 |

No rule fails twice for the same bot. The score intervals for `cost` reach below 1 in three of the four cells, so "more points than coins" is likely, not sure. Chains of 3+ steps are more in all four: 127 against 97, 159 against 111, 160 against 97, 163 against 122.

**What was found**
- **Life was one of three things that grew without end.** With life at 12, numbers still went to age × 27 and +70, and reach 3 let every waking tree wake the whole forest.
- **With rolls the numbers stay near those of drawn trees.** With `cost`, at birth in generation 6 and later: life 10 to 11, points 20 to 25, age × 4 to 6. A line gets special by having two abilities, less by size. A player who always plants the strongest seed gets more: points 33 for saver.
- **The limits are still needed** (`open` against `rare`, network × 4.1 against × 2.8).
- **The price stops the breeding loop.** Cypress with Linden's ability, "when a birth happens beside it: points and breed", hears the births of its own kind. It carried 69% and 78% of the points in two of the five highest games that were read. With the price, births fall from 142 to 57 (network), and picky network falls from 78 to 4.3 times.
- **The last runaway game is about soil.** Network, seed 35, year 63: half of 2.5 million points in one year, 9 acts, a chain of 4 steps with ordinary trees (age × 3, +40). Its cells hold up to 45 soil, so a tree there scores × 11.5, and a chain multiplies that at every step. Soil has no ceiling. That is a question of its own, not of breeding.
- **Half of the first pairs now give a plain copy of the body,** 91 of 182, unless a number rolls. The first version had none. That is the price of "rarely".

**A player who only pays with seeds loses.** Played after the owner's yes. Farmer and scorer never plant a bred seed.

| | Farmer, 20 seeds | Scorer, 8 seeds |
|---|---|---|
| `rare`, without the price | × 0.93 (0.61 to 1.41) | not played |
| **`cost`, the set now** | **× 0.55** (0.27 to 1.14), higher in 4 | × 0.58 (0.13 to 2.54), higher in 3 |
| Chains of 3+ and 4+, farmer | 419 to 272, 60 to 32 | |

The price does this, not the merging: parents die sooner, so farmer's trees act 17% less often, and there are fewer seeds to pay with (births 96 to 68, plantings 156 to 138). Predicted was × 0.7 to 1. Against that, players who plant bred seeds gain × 1.5 to 1.8. So the price makes planting the children matter, and it costs those who ignore them.

**Predictions.** Right: `rare` × 1.3 to 3, births down with the price, limits needed. Wrong: "all eight pass" for `rare`. "The loop stays, because Linden already took a year": it nearly went, since old trees can no longer breed. `picky` was worse than expected, 78 times against "under 10".

**Know before reading more into it**
- The coin games do not pay the price. They are today's game, not the same game with other inheritance.
- A tenth of a life is 0.4 to 1.2 years and trees die on whole years. So the first birth takes no year from a tree with 4, 6 or 8 years, and one or two births later it does. Nine births are the most a tree can have.
- 10% up and down are first values.

## Recipe 1, clear and wake

**Question:** does a tree that clears a dead tree and wakes the living around it make chains longer? [Design](../../../../.cursor/plans/design/2026-12-25-forest-bloom-recipe-clear-and-wake.md). It is bred: Rowan's body with a parent that wakes. Rowan's points go.

**Answer: it does not pass, so it is not in the set.** It works as designed on the board. The saver bot passes all six rules twice and gets more chains. The network bot fails twice. The recipe stays behind the switch `recipes: ['wake']`, off.

| | Network, seeds 1 to 40 | Network, fresh 41 to 80 | Saver, seeds 1 to 40 | Saver, fresh 41 to 80 |
|---|---|---|---|---|
| Seen, games with it planted | 24 of 40 | 20 of 40 | 12 of 40 | 14 of 40 |
| Chains of 3+, without to with | **339 to 324, fail** | **339 to 275, fail** | 326 to 362 | 380 to 420 |
| Score | × 1.01 (0.81 to 1.26) | **× 0.70 (0.52 to 0.96), fail** | × 1.17 (1.01 to 1.37) | × 0.98 (0.86 to 1.12) |
| Games above 10 times the middle | 1 to 0 | 1 to 1 | 0 to 0 | 1 to 1 |
| Most planted sort, middle game | 33% to 32% | 31% to 33% | 20% to 21% | 21% to 21% |
| Ended by the CPU limit | 0 | 0 | 0 | 0 |

All 80 seeds together, 95% intervals:

| | Chains of 3+ per game | Score |
|---|---|---|
| Network | −0.99 (−2.16 to 0.19) | × 0.84 (0.69 to 1.03) |
| Saver | +0.95 (0.15 to 1.75) | × 1.07 (0.97 to 1.19) |

By the reading fixed before the fresh games: it gives the saver chains. For network no effect on chains is certain, but everything leans down.

**Why fresh seeds.** The chain rule had no margin, so a recipe that changes nothing fails it about every second time. After the first fail the rules stayed as they were, and 40 new seeds were added, with the reading committed before they were played. They made the result for network worse, not better.

**The connection is thin**

- **Few of the called trees can answer.** It calls about 3 trees per act. 102 of 787 acted for network, 88 of 302 for saver. Only trees on a timer and trees that hear waking can answer, and each acts once per chain.
- **Woken per act, in the same games:** network 0.39, saver 0.93. Elder 0.38 and 0.47, Aspen 5.1 and 5.5. For network it links as much as an Elder does.
- **It acts rarely:** 0.65% of all acts for network, 0.23% for saver. It carried 0.6% to 2.2% of a game's points.
- **In a planted chain it often comes too late.** Aspen wakes its whole grove at step 2, so the recipe tree can only wake trees outside of it. A hand-built board shows the road: Aspen, Fig, clear and wake, Yew, four steps without an Elder.

**Why network loses is not known.** The points it gives up explain little: one act of Rowan makes about 0.15% of a game, and the recipe tree acts about 6 times in a game that has it. So about 1%, not 30%. Births rose from 69 to 98 per game in the fresh games, and every birth costs the parents life. That may be the cause or only go along with it.

**Stress: every Rowan clears and wakes** (farmer, 20 seeds). Inside its one limit, no game ended. Chains of 3+ 272 to 310, of 4+ 32 to 36, of 5+ 8 to 3. Per game +1.9 (−0.9 to 4.7), so within luck. Score × 0.75 (0.45 to 1.25). It carried 9.8% of the points. Many such trees do not break the game, and do not clearly lengthen chains either.

**Predictions.** Right: seen in about half of the games for network, chains × 1.0 to 1.2 for saver (× 1.11 both times). Wrong: network chains went down, saver saw it in a third of the games, stress has no clear gain in chains, and its score lies just under the predicted × 0.8. Not measured: whether most of its work comes at year end.

**What it cannot show:** no bot stands trees around a clear and wake tree on purpose. A player who does may get more out of it.

## Recipe 2, clear and birth

**Question:** does a tree that clears a dead tree and puts its exact seed in the store do its job without harm? [Design](../../../../.cursor/plans/design/2026-12-25-forest-bloom-recipe-clear-and-birth.md). It is bred: Rowan's body with Linden. Rowan's points go, and each seed costs it a tenth of its life.

**Answer: it passes all seven rules for both bots.** It does no harm and does its job. It gives no sure gain in points or chains to bots, which never place it on purpose. **In the group set since then (owner: "yes").** `recipes: []` plays the set without it.

200 new seeds per bot, 101 to 300, with and without it. Rules and margins were committed before the first game. Brackets: 95% intervals.

| Rule | Network | Saver |
|---|---|---|
| Seen, games with it planted | 100 of 200 | 88 of 200 |
| Does its job, a tree it brought back is planted again | 87 of 100 | 59 of 88 |
| Chains of 3+, must stay above −15% | +8% (−1% to 16%) | −2% (−9% to 5%) |
| Score, must stay above × 0.8 | × 1.03 (0.94 to 1.13) | × 1.03 (0.96 to 1.11) |
| Games above 10 times the middle, without to with | 6 to 6 | 1 to 2 |
| Most planted sort, middle game | 33% to 32% | 22% to 22% |
| Ended by the CPU limit | 0 | 0 |

**What its seeds became**

| | Network | Saver |
|---|---|---|
| Seeds per game where it acted | 7.0 | 3.4 |
| Seeds of bred trees | 54% | 47% |
| Planted again | 54% | 43% |
| Paid with | 43% | 55% |
| Left in the store | 3% | 1% |
| Clearings where it was too old to pay, or died | 15% | 13% |
| Trees that heard the birth and acted, per clearing | 0.34 | 0.13 |

- **The link by sound is thin,** as counted before the test. The seed is the real link: network planted 48 seeds a game instead of 41.
- **Bots plant what comes first,** so about half of the seeds are plain drawn trees. A player would stand it beside the best tree.

**Stress: every Rowan does it, and the bot plants its strongest seed** (100 seeds per bot). Inside both limits, no game ended. Score × 1.42 (1.05 to 1.93) for network and × 1.24 (1.03 to 1.51) for saver. Chains +11% (−6% to 28%) and +12% (−7% to 32%). The most planted sort went from 36% to 40% and from 37% to 34%, so one strong tree does not take over the board.

**One stress game is 3,773 times the middle game** (network, seed 114, 316 million). In its best year no brought back tree stood on the board (their children were not followed). Its richest cell had 520 soil, and that makes every act there score about × 130. Without this seed the score is × 1.31 (1.02 to 1.69). The highest games of the other three groups, network 278, saver 139 and saver 123, had no brought back tree in their best year either. Rich soil also made the high game of network, seed 35, before. **Corrected later the same day:** this section called soil without a ceiling "the open problem". Counted, such a cell is rare: 0 of 300 games of the set reach 100 soil ([design](../../../../.cursor/plans/design/2026-12-25-forest-bloom-soil-ceiling.md)).

**One game scored nothing at all** (network, seed 117, with and without the recipe). The bot began with Linden and Aspen, and then planted only their children, which wake and give birth, for 80 years. No tree with points ever stood. This is a habit of the bot, not of the recipe. Its score ratio was 0 / 0, and the first print showed no result for rule 4. It counts as an equal game now. Left out, the result is the same × 1.03 (0.94 to 1.13).

**Predictions.** Right: chains, score and stress inside the predicted ranges, saver's job at 67%. Wrong: network saw it in 50% of games, not 60%, saver in 44%, not 35%, and network's job was better, 87% instead of 60% to 80%.

**What it cannot show:** whether a player keeps a line alive with it on purpose, and enjoys that. No bot does.

## What this run cannot show

- Bots are not players. Only the owner playing shows fun and readability.
- Eight scorer seeds are a hint, no more.
- Hands, breeding and Fig's pick share one row of random numbers. A silent rule can change later hands, so one seed is partly luck (Rowan: 0.04 to 9.50). Read the means and intervals.
- Only the farmer bot has silent games, and it does not plan chains. A player who builds for chains will get more out of Fig, Rowan and Elder. That was not measured.
- Old and new sets draw different hands from the same seed. Compare their medians, not single seeds.
- A share counts whose own points grew, after all chain multiplication. Helpers show 0%.

## How it ran

- CPU: [budget](../../../../memory/2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first), one worker. The first try at `bots-new` was **stopped after 29 games by two overruns** (719 and 798 ms in one second). The owner approved two limits: a full second of rest after a step over 100 ms, and the end of a game after a step over 350 ms. After that: no overrun, highest second 672 ms.
- One game was ended by the second limit: network, seed 10, new set, 50,794 births by season 72. Breeding of hybrids can still explode, as in the old set (network, seed 6: 38,248 births). That game is not in the medians.
- Points per tree are `base × mult`, where `mult` is a fire's own boost times the sum of the `mult` of the trees that woke it. The plan's `base × own` missed the chain and gave 43% of Vitality in a check game. A test holds the sum to Vitality.
- Commands: `node balance.mjs <part>`, `node balance.mjs report`, `node connect.mjs` (replays), `node connect-report.mjs`, `node probe-deaths.mjs` (Fig's kills, plantings alive). The replays: no overrun, highest second 594 ms. Move `evidence/` away before a run with new numbers.
- Two changes: 56 new games and 28 replays, no overrun, highest second 610 ms. The full simulator suite after the engine change was **stopped by the CPU guard**: one test used 6.4 s of CPU without a pause, then a second overrun of 703 ms. 195 of 203 passed, the 8 stopped ones are all in `vocab.test.js`. That file passed on the same code just before, in a run of its own with three others (52 of 52). The suite was not run again.
- Breeding rule: 80 games, one overrun (750 ms in a second), none after. The full suite then ran in five parts, one after another: 211 of 211. `same seed, same result` in `run.test.js` cannot pause and used a full processor for about 10 seconds, as before.
- One check of old against new engine ran without the CPU limiter and ended out of memory: a bred tree's name lists all its ancestors and doubles with each generation. `balance.mjs` shortens the names, the engine itself does not.
- New kill for Fig: 140 games in five parts, no overrun, highest second 641 ms. Full suite in five parts: 218 of 218. The long test in `run.test.js` now rests after each move, so it uses about half a processor. The guard cannot see inside it and still counts one overrun.
- Two years per act: 28 games, no overrun, highest second 610 ms, 0.47 of one processor. Only `balance.test.mjs` was run (12 of 12), because the simulator itself did not change.
- The new rule in the set: full suite in five parts, 219 of 219, and 15 of 15 in this folder. One overrun of 720 ms when three test files ran together, and the known one in `run.test.js`. The 19 replays: no overrun, highest second 625 ms.
- Walnut: 72 games in four parts, one overrun of 734 ms in the silent network games, none after. Full suite in serial parts: 225 of 225, and 16 of 16 in this folder. The 19 replays gave the saved scores again.
- Walnut in Willow's place: 28 games, no overrun, highest second 594 ms. Only `balance.test.mjs` was run (14 of 14), because the simulator itself did not change.
- Walnut in the set: 27 saved games from both sides of every change replayed, all scores the same. Full suite in serial parts: 225 of 225, and 16 of 16 in this folder.
- Merged abilities: 80 games, no overrun, highest second 656 ms, 0.28 of one processor. All 40 merge games were played again with the same scores. Before playing, the full suite in serial parts: 243 of 243, and 19 of 19 in this folder, with the known overrun of `run.test.js`. Five saved farmer games gave their old scores, so the switch changes nothing while it is off.
- Rare growth and price: 556 new games, with the 40 of `life`, one worker. **One overrun:** 766 ms in one second, in the coin games of seeds 21 to 40, paused by the guard, none after. Highest second otherwise 687 ms. Sides `free` and `life` belong to the engines of `800c745` and `2a9038f`, the script only prints them. Full suite in serial parts: 259 of 259, and 20 of 20 in this folder, with the known overrun of `run.test.js`. The five saved farmer games gave their old scores. In the set: 16 saved games of four sides replayed, all the same, and 28 of 28 coin games of farmer and scorer equal the saved Walnut games. Scorer took 3 minutes at 0.3 of one processor. Full suite after the change of the set: 261 of 261, and 20 of 20 in this folder.
- Recipe 1: 260 new games in three parts, no overrun, highest second 594 ms, 0.5 of one processor. Full suite in serial parts: 275 of 275, with the known overrun of `run.test.js`, and 25 of 25 in `recipe`, `breed-rule` and `balance` here. **One part first failed 43 of 113 tests in a block**, and its log was overwritten. Most likely the CPU guard stopped the run at a second overrun: two long tests ran without a pause and the next run counted one overrun of 766 ms. Both tests pause now, no expected value was changed, and the part passed twice. With the switch off, 16 saved games gave their old scores. Commands: `node recipe.mjs games`, `fresh`, `stress`.
- Recipe 2: 1,200 new games in two parts, no overrun, highest second 624 ms, 0.5 of one processor, 89 seconds together. Full suite in serial parts before the first game: 288 of 288, with the known overrun of `run.test.js`. In this folder 37 of 37. With the switch off, 16 saved games gave their old scores, and the report of recipe 1 prints the same text. Commands: `node recipe-birth.mjs games`, `stress`. In the set: 24 saved games replayed, the set as it is now against side `with` and five older sides without the recipe, all the same. 166 of 166 in the ten test files on breeding and the group set, and 40 of 40 in this folder. The other files were not run, since only the breeding of the group set changed.

## Tree sandbox: which new trees answer a planting

2026-12-25, owner approved ([design](../../../../.cursor/plans/design/2026-12-25-forest-bloom-tree-sandbox.md)). Eight new trees made from words already in the game take a place in the draw of the set. **The set did not change.** Rules and predictions are in the head of [sandbox.mjs](sandbox.mjs), written before the first game.

```mermaid
flowchart LR
  A[8 new trees in each of 14 places] --> B[pairs and triples of the best]
  B --> C[3 best sets and today on new seeds]
  C --> D[owner plays]
```

"Answered" = a planting after which at least one tree acts. In a check on 160 games, 97 to 100% of answered plantings also changed something ([probe-answers.mjs](probe-answers.mjs)). Today: about 3 in 10.

### One new tree, one place (seeds 1 to 20)

46 of 112 swaps are inside the limits.

| New tree | Sentence | Inside limits | Answered, change against today, points | Best place |
|---|---|---|---|---|
| Planting breeder | planted beside it: a child with the oldest neighbour | 5 of 14 | +34 | for Yew |
| Maple on planting | planted beside it: 30 for one tree of each group | 5 of 14 | +21 | for Oak |
| Planting waker | planted beside it: wakes its neighbours | 8 of 14 | +20 | for Rowan |
| Fern | a death beside it: a child | 6 of 14 | -2 | |
| Mushroom | every year: 10 for each dead tree beside it | 5 of 14 | -1 | |
| Coffin Tree | a death beside it: years lived × 10 | 7 of 14 | -2 | |
| Mangrove | a death beside it: soil for the living | 10 of 14 | -1 | |
| Century Tree | from age 11: age × 30 | 0 of 14 | 0 | |

- Only a tree that acts **on a planting** raises the answered share. Trees on a death or a timer do not.
- Century Tree acted in only 3 of 10 games: it rarely lives to 11.
- Every score miss is a score **under** x 0.8, none over x 3. It comes mostly from which tree leaves: taking out Alder, Aspen or Linden costs most.

### The three best sets on new seeds (101 to 200, scorer 101 to 108)

| Set: new for old | Farmer, network answered | Score x today, farmer, network | Verdict |
|---|---|---|---|
| Maple on planting for Elder, planting breeder for Yew | 62%, 83% | 1.46, 0.88 | **wins** |
| the same and planting waker for Rowan | 74%, 86% | 2.06, 0.66 | misses the score limit |
| Maple on planting for Oak, breeder for Yew, waker for Rowan | 74%, 85% | 1.39, 0.34 | misses the score limit |

Today on the same seeds: 28% and 28%. The winner's gain is +34 points of share for farmer (32 to 36) and +55 for network (50 to 60). Scorer: 36% to 71%.

**The winning set:** Oak, Birch, Aspen, Linden, Rowan, Walnut, Strangler Fig, **planting breeder**, Alder, **Maple on planting**, Hawthorn, Maple, Sequoia, Cypress. Broadleaf 4, conifer 2, flowering 4, pioneer 4.

What comes with it:

- **Bred trees take over for a bot that plants bred seeds.** Network: bred trees make 96% of the points (today 29%), one sort is 51% of the bred trees in a game (today 33%, merging asked for at most a third), and 262 plantings a game (today 121).
- **More games end with 0 points** for network: 3 of 100, today 1 of 100. Without games at 0 on either side the score is x 1.10.
- **One verdict hangs on a choice of mine:** a game with 0 points counts as 1 point against today. Leaving out games at 0, the second set is x 0.81 and would pass too (the third stays at x 0.51, the winner passes both ways).
- Farmer's chains of 3+ do not grow (16.1 to 15.7 a game). Network's double, scorer's rise by half.
- The three sets are variants of one idea, breeder and Maple for the same places or nearby.

**Without the breeder, not tested on new seeds:** 64 sets are inside the limits. The best is Maple on planting for Elder, planting waker for Rowan, Mushroom for Cypress: 62% and 75% on seeds 1 to 20, farmer's chains of 3+ fall from 14 to 6.

**Predictions:** today 3 in 10, right. Trees on planting raise the share most: right, but by more than the 4 or 5 in 10 I said (breeder alone 47% and 79%). Death and timer trees do not: right. Breeder or waker miss a limit: the score limit yes, the CPU limit never.

### What this sandbox cannot show

Whether a player sees, understands or enjoys the answer. No bot picks a place to get one. The score limit is a point value without an interval. All numbers of the new trees are first values.

### How it ran

8,552 games, one worker under the CPU cap, none ended by the CPU limit. Highest second 57% of one logical processor in stages 1 to 3 (61% in the probe), no second at 70% or more. The pacer logged one overrun in stage 3, 703 ms in one second, paused itself once. Tests: 43 of 43 in `sandbox.test.mjs` and `balance.test.mjs`, saved games give their old scores. `src/` is unchanged. Commands: `node sandbox.mjs 1`, `2`, `3`, `report`, `node probe-answers.mjs`. Saved games: `evidence/sandbox.jsonl`.

## Other events: death, birth, clearing, wake

2026-12-25, owner: "research the other events too". [Design](../../../../.cursor/plans/design/2026-12-25-forest-bloom-other-events.md), with rules and predictions written before the first game. **The set did not change.** "Answered" = a tree starts to act because of the event, alone or with another caller. Clearing is the event `remove`, wake is `activate`.

### Today (seeds 101 to 200)

| Event | Times a game, farmer / network (seeds 1 to 20) | Answered, farmer / network |
|---|---|---|
| Planting | 137 / 122 | 28% / 28% |
| Death | 125 / 111 | 29% / 28% |
| Birth | 68 / 127 | 33% / 33% |
| Clearing | 35 / 33 | 28% / 27% |
| Wake | 1050 / 2318 | 41% / 28% |

Planting is not special: every event is answered about 3 to 4 times in 10. Each of these five events has exactly one tree that hears it; the other trees work on a timer (8) or always (1, Birch).

### Twelve new trees, one place each (seeds 1 to 20)

Three effects for each event: wake the neighbours, 30 for one tree of each group, a child with the oldest neighbour. No new tree takes the only listener of another event, so 10 places each, 120 sets. New limit: chains of 4+ per game at least 0.8 times today.

| New tree | Places inside the limits |
|---|---|
| Death breeder, wake points, wake breeder | 4 of 10 each |
| Birth points, clearing waker, clearing points, wake waker | 2 of 10 each |
| Death waker, death points, birth waker, birth breeder, clearing breeder | 1 of 10 each |

### The best set per event on new seeds (101 to 200)

| Set | Its event answered, farmer; network | Gain in points, 95% | Score × today | Chains of 4+, farmer; network | Verdict |
|---|---|---|---|---|---|
| Birth points for Birch | 33 to 55%; 33 to 44% | +23 (20 to 25); +11 (7 to 14) | 1.13; 0.95 | 1.91 to 2.22; 1.39 to 1.30 | **wins** |
| Wake points for Birch | 41 to 44%; 28 to 34% | +2 (1 to 4); +6 (3 to 9) | 1.26; 1.24 | 1.91 to 2.20; 1.39 to 1.61 | wins, small gain |
| Clearing breeder for Birch | 28 to 47%; 27 to 45% | +20 (16 to 23); +18 (13 to 23) | 1.12; **0.78** | 1.91 to 3.17; 1.39 to 1.32 | misses score, network |
| Death breeder for Strangler Fig | 29 to 46%; 28 to 66% | +17 (15 to 19); +38 (32 to 44) | 1.37; **0.60** | **1.91 to 1.45**; 1.39 to 2.40 | misses chains (farmer) and score (network) |
| Clearing breeder for Birch and death breeder for Fig | death 29 to 45%, clearing 28 to 47% (farmer) | | 1.76; **0.53** | 1.91 to 1.96; 1.39 to 1.61 | misses score and acts, network |

- **Three of the four events pick Birch's place.** Only one of those can be taken. Birch is the only tree of the set that boosts.
- Birth points for Birch does not use the same place as the planting swap "planting waker for Yew". The two together were **not tested**.
- The death breeder for Fig also lowers the planting share for network (28 to 20%).

**Predictions.** Death about 2 in 10: came 3. Birth 1 in 10: came 3. Clearing 2 to 3: right. Wake 6 to 7: came 3 to 4. Clearing rarest: right. A waker raises the death share most: wrong, the breeder did. A new clearing listener changes little: wrong for the share. A birth breeder misses a limit: in 9 of 10 places.

**What this cannot show.** Whether a player sees or likes the answer; no bot picks a place to get one. New numbers are first values. A tree on a birth or a death may raise its own event's count, so shares and counts should be read together.

**How it ran.** 6,040 games, one worker under the CPU cap, none ended by the CPU limit. Stage 1: no pause. Stage 2: the pacer logged one overrun in its first two seconds, 907 ms in one second, and paused once. Highest second of the outer runner 59%. Engine change: `src/waves.js` calls an optional `state.onEvent` observer; no game changes. Tests 332 of 332 (`test/`, `sandbox`, `balance`) and 4 of 4 (`events.test.mjs`). Commands: `node events.mjs 1`, `2`, `report`. Saved games: `evidence/events.jsonl`.

## Linden as a hub

2026-12-26. `node hub.mjs play`, then `node hub.mjs report`. Seeds 1 to 20, no game cut. **old** = games saved before the hub. **silent** = the rules of today with a Linden that does nothing. **hub** = today.

| bot | side | births | plantings | chains of 3+ | chains of 4+ |
|---|---|---|---|---|---|
| farmer | old | not saved | 136.7 | 14.2 | 2.1 |
| farmer | silent | 25.8 | 105.6 | 4.8 | 0.9 |
| farmer | hub | 29.8 | 109.3 | 6.8 | 0.9 |
| network | old | not saved | 122.0 | 8.5 | 0.8 |
| network | silent | 25.1 | 91.3 | 1.9 | 0.2 |
| network | hub | 24.9 | 92.4 | 3.0 | 0.5 |

| bot | score of hub against | mean ratio, 95% |
|---|---|---|
| farmer | old | × 0.36 (0.22 to 0.60) |
| network | old | × 0.50 (0.29 to 0.85) |
| farmer | silent | × 0.86 (0.54 to 1.36) |
| network | silent | × 1.13 (0.88 to 1.45) |

- **The new breeding rules cost these bots half of their score or more, and most chains of 3+.** Old against hub changes three things at once: Linden, the plus shape and 2 years of rest. [Which one cuts the chains](#which-rule-cuts-the-chains): Linden.
- **Linden alone shows no clear effect on the score.** 20 games are too few to exclude a small one.
- These bots know nothing about breeding and never aim a Linden. The game sizes differ too: 80 years on 8×8 here, 24 years on 6×6 in a run.

### Which rule cuts the chains

2026-12-26. `node hub-split.mjs play`, then `node hub-split.mjs report`. All 8 mixes of old and new, two bots, seeds 1 to 60, 960 games, none cut. The mix with all three old replays 40 of 40 saved games exactly.

**Linden. The plus shape and the 2 years of rest cost no chains that can be seen.**

| Chains of 3+ per game | farmer | network |
|---|---|---|
| Today | 6.3 | 2.7 |
| Only the old Linden back | **15.6** | **9.6** |
| Only the square back | 6.8 | 2.6 |
| Only 3 years of rest back | 6.3 | 2.3 |
| All three back | 14.3 | 8.7 |

- Old Linden alone gives +9.2 (7.5 to 10.9) for farmer and +6.9 (4.7 to 9.1) for network. It does so in every mix.
- It is not only more trees: chains of 3+ per 100 plantings go from 5.8 to 11.7 and from 2.9 to 7.4.
- **The price of the old one:** births from 29 to 63 a game for farmer, from 25 to 148 for network. That is the breeding the owner called too strong.
- Gone completely: Aspen wakes Linden, Linden's birth wakes Cypress. For network also most wakings between bred trees, 147 then 1 a game.
- Not measured: how much of the loss comes from Linden as a step in a chain, and how much from fewer bred trees.

### A hub that can be woken

2026-12-26, a switch (`hubWakes`), **not in the set. It does not pass.** Woken, the hub breeds one pair of its 3×3 at once, itself included, only trees that are grown and rested. If there is no such pair it does not act.

- **W:** the region also breeds at the year's end, as today.
- **V:** pairs that only the hub joins wait until it is woken. Added after W had been seen, same rule for passing.

Pass rule, fixed before the first game of W, for both bots: gain in chains of 3+ with its whole interval above 0, births at most × 1.25, score × 0.8 to × 3. Seeds 1 to 60.

| bot | side | births | score, 95% | chains of 3+ | gain, 95% | passes |
|---|---|---|---|---|---|---|
| farmer | W | × 1.04 | × 1.19 (1.00 to 1.43) | 6.3 then 7.5 | +1.1 (0.3 to 2.0) | yes |
| farmer | V | × 1.00 | × 1.28 (1.09 to 1.49) | 6.3 then 7.7 | +1.4 (0.4 to 2.3) | yes |
| network | W | × 1.00 | × 1.05 (0.98 to 1.13) | 2.7 then 3.0 | +0.3 (-0.1 to 0.6) | **no** |
| network | V | × 0.97 | × 1.12 (0.99 to 1.26) | 2.7 then 3.0 | +0.3 (-0.3 to 0.8) | **no** |

- **Why W does so little:** at a year's end every ready pair of the region breeds, so when Linden is woken later hardly anybody is ready. Aspen woke it 0.3 times a game (farmer).
- **V helps a little more:** Aspen wakes it 1.8 times, Cypress hears it 1.5 times a game. The old Linden was woken by Aspen 21 times.
- **So the old chains came from breeding without limits.** With rest and age respected, a woken Linden brings back 1.4 of the 9.2 chains lost by farmer.
