# Forest_Bloom: poison as a tool, "hurry"

**Status:** 2026-12-25. As a 15th tree it [failed rule 1](../../../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md#walnut-poison-as-a-tool-tested) of section 8. **In Willow's place it [passes all four](../../../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md#walnut-in-willows-place), rule 1 only narrowly. The owner put it in the set, Willow out, old poison ended.** The set before it is the switch `willow`. Two things this design missed: a 15th tree thins out the long road, and Willow already gives "every year" for free. Approved by the owner, with 72 test games. The breeding rule is left for later (owner). [Plan](../implement/2026-12-25-forest-bloom-walnut-switch.md).
**Asked by the owner:** "can we change the way poison affect?" Picked: poison makes touching trees act an extra time, and each extra act costs a year of life.
**Set it changes:** the 14-tree group set only. The older sets and the pixel page keep the old poison.
**Evidence:** seven hand-built boards with today's engine, no bot. The price of a year was not in them.

## 1. Why

- Old poison is only loss: a young tree killed at once poisons its group around it, year after year. The owner called it too much.
- Since Fig strangles, almost nothing makes poison: 3 trees in 6 network games. A new effect needs a source the player chooses.
- The owner rates trees by points **and** connections. Poison should connect.

## 2. What poison does

```mermaid
flowchart LR
  subgraph Old["Old poison"]
    K["Young tree killed at once"] --> S["Poisoned dead tree"]
    S --> D["Same group around it dies"]
    D --> S
  end
  subgraph New["New poison"]
    W["Walnut, every year"] --> A["Touching trees that rest this year act too"]
    A --> P["Each of them pays one year of life"]
    P --> X["Last year paid: it acts, then dies, and Rowan hears it"]
  end
```

| | |
|---|---|
| New tree | **Walnut** (working name: real walnuts poison their neighbors) |
| Sentence | tree, every 1, range 1, trees, all, **activate; add −1 to lifespan** |
| Group | Pioneer, by law L14: its job is waking others |
| Life | 8 years, breeds from 4, rests 3. The same as Aspen and Alder |
| New words | None. 24 of 30 stay in use |

**One new law, L16:** a tree woken by a sentence that also takes years **acts first and pays after**. No act, no price.

- A tree already acting this year gets nothing from Walnut and pays nothing.
- Birch, Willow, Rowan, Elder, Aspen and Cypress never pay: they do not listen to waking. The other eight do.
- In the player's own chain Aspen has already woken everybody. Walnut then adds nothing and costs nothing.

**What the player weighs**

| Beside Walnut | Result |
|---|---|
| Oak, life 12, acts every 2 years | Acts every year, lives about 8 years: about 8 acts instead of 6, and its cell is free sooner |
| A tree in its last year | One free act, then a death Rowan can use |
| Yew, acts every year anyway | Nothing |
| Hawthorn, acts only when woken | Acts every year without Aspen |
| Sequoia, scores its own age | Bad: it dies before it is old |

## 3. What it connects

A tree acts once per chain, and Aspen wakes the whole connected forest at step 2. So a planting cannot pass 4 steps. Walnut works at **year end** and wakes only its neighbors, so trees further on are still free.

| Hand-built board | Steps |
|---|---|
| Planting beside Aspen: Aspen, Fig, Rowan, Elder | 4 |
| The same with Walnut there | 4, nothing changes |
| **Year end: Walnut, Fig, Rowan, Elder, Sequoia** | **5** |
| Year end: Walnut, Linden, Cypress | 3 |

It is the first tree that starts long chains without a planting.

## 4. What happens to the old poison

World laws W3 and W4, poisoned dead tree and yearly spread, end in the group set. A bred killer leaves a clean dead tree.

**Changed from the chat:** there, bred killers would leave the new poison. That needs a second carrier, a poisoned dead tree, and one more world law. One source is easier to see and to test.

## 5. Picture

Purple stays the poison color. Each year end: purple runs from Walnut into the neighbor, the neighbor jumps and scores, then its life mark drops by one. For the pixel page plan, not part of this step.

## 6. Breeding

The breeding rule does not change in this step. All counts below come from playing every coin result of the real breeding code, without mutation.

- **Waking and its price stay together.** A child takes the whole "does" part from one parent, so no child wakes for free.
- **Years paid are not inherited.** Children get the full life, like today.
- **Poison works against family.** A tree must pass its breeding age first. An Oak that pays lives about 8 years and can breed from 7.
- Copies: 104 of 224 Walnut mixes repeat a parent, 46%. The 14 trees: 43%.

| Walnut's job with a part from | Child | Of all children of that pair |
|---|---|---|
| Aspen | Every year, wakes **the whole connected forest**, and all of it pays | 1 in 8 |
| Fig | Every year, wakes only the oldest Broadleaf or Conifer | 1 in 8 |
| Cypress | When a birth happens beside it, wakes its neighbors | 1 in 4 |
| Rowan | When a tree dies beside it, wakes its neighbors | 1 in 8 |

The other way round, Walnut hands "every year" to other jobs: an Oak that scores every year, a Linden that breeds every year. Today only Yew can give that. The first Aspen row and the Linden case are the ones to watch.

## 7. Approaches

| | Carrier | For | Against |
|---|---|---|---|
| **1. A living tree that poisons (proposed)** | Walnut's own sentence | No new word, no world law. The player places it on purpose | Set grows to 15, so each tree is drawn a little less often |
| 2. A poisoned dead tree | World law each year | Closest to the old look | Hard to plan, needs a tree that makes it anyway |
| 3. No new tree: Willow or Elder gets the job | An old tree changes | Set stays at 14 | Loses a tree that already works |

The effect was picked by the owner. The carrier is Claude's proposal.

## 8. Test before it enters the set

Built as a switch. 15 trees, Walnut acting against the **same games with a silent Walnut**, so both draw the same cards. Farmer 20 seeds, scorer 8, and network 8 because only it plants bred trees: 72 games, inside the [CPU budget](../../../memory/2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first).

It passes with all four, on the farmer games:

1. **Connections:** more chains of 4+ steps than with a silent Walnut.
2. **Points:** score not clearly lower (the 95% interval reaches 1 or more).
3. **Not a new explosion:** score at most × 3. No farmer or scorer game ended by the CPU limit, and not more network games than with a silent Walnut.
4. **No ruler:** no tree makes more than half of the points.

If only rule 3 fails: try "wakes one tree, the oldest" before giving up.

**Cannot be shown by bots:** farmer and scorer do not plan "put it beside the old tree". They show the floor of its value, not the fun.
