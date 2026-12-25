# Forest_Bloom: recipe 2, clear and birth

**Status:** 2026-12-25. Approved by the owner, together with the plan and carrying it out. [Plan](../implement/2026-12-25-forest-bloom-recipe-clear-and-birth.md). **Built and tested: it passes all rules** ([report](../../../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md#recipe-2-clear-and-birth)). **In the group set since then (owner: "yes").** `recipes: []` plays the set without it. It follows [recipe 1](2026-12-25-forest-bloom-recipe-clear-and-wake.md), which did not pass.
**Comes from:** step C of [merged breeding](2026-12-25-forest-bloom-merging-abilities.md#5-step-c-recipes), and the open idea of 2026-12-16 that a line outlives its trees.

## 1. What it is

**A tree that clears a dead tree and puts its seed in your store.** Stand it beside your best tree, and that tree comes back when it dies.

Breeding cannot do this. A child takes one parent's body by a coin, and its numbers may fall. A good line gets lost. This is the only way to keep one as it is.

### Today

```mermaid
flowchart LR
  B["Rowan's body with Linden"] --> C["A plain Rowan, numbers rolled"]
  D["A tree dies"] --> R["Rowan clears it, 20 points"]
  R --> E["Its kind is gone"]
```

### Target

```mermaid
flowchart LR
  B["Rowan's body with Linden"] --> T["Clear and birth"]
  D["A tree dies"] --> T2["It clears the dead tree and pays a tenth of its life"]
  T2 --> S["Exact seed in the store"]
  S --> P["You plant it next year, or pay with it"]
  T2 --> E["Elder hears the clearing"]
  T2 --> Y["Cypress hears the birth"]
```

## 2. The rule

1. **How it is born:** the coin picks Rowan's body, and the other parent gives birth, as Linden does. Birth takes the second slot, so **Rowan's points go**.
2. **What it does:** when a tree dies in its reach, it clears every dead tree there. One of them, the one that lived longest, goes to the store as a seed.
3. **The seed is an exact copy.** Same abilities, same numbers, full life. No coin, no roll, no mutation. A drawn tree comes back too, not only a bred one.
4. **It pays like any parent:** a tenth of its whole life per seed. The dead tree cannot pay. **Too old to pay, it only clears.**
5. **One dead tree, one seed.** If two such trees stand beside it, the one that clears it gets the seed.
6. **It counts as a birth,** so Cypress hears it. Elder still hears the clearing.

The first note said "one year of life, as Linden pays". Since then you set the price of every birth to a tenth of life, so this follows that.

## 3. Words

None. The sentence is `on death, range 1, snags, all, create copy to store, remove`, all in the vocabulary. A dead tree already remembers the years it lived. Now it also remembers what it was. One new law:

> **L21** A tree that clears and gives birth takes no partner: of the dead trees it cleared, the one that lived longest goes to the store as an exact copy. It pays for this as for a birth. Too old to pay, it only clears.

If its birth ability is passed on to a body that does not clear, it is Linden's birth again.

## 4. Approaches

| | How | Trade-off | |
|---|---|---|---|
| **A. Exact copy** | The dead tree's own seed | A line can be kept on purpose, and you know what you get. Nothing new appears | **Picked** |
| B. Child with the dead tree | The clearing tree breeds with the dead one | New mixes, but half of them get Rowan's body. Hardly different from Linden | Not picked |
| C. It grows back on the spot | No seed, a sapling | Strongest picture. You lose control of the cell | You rejected births on the board on 2026-12-17 |

## 5. What I counted first

Recipe 1 taught us to count who can answer before adding a link. So I let the tree be born in 80 games per bot, with its birth not doing anything yet:

| | Network | Saver |
|---|---|---|
| Planted in | 51 of 80 games | 30 of 80 |
| Clearings, per game that has it | 10 | 6 |
| Young enough to pay, at most | 91% | 91% |
| Only one dead tree there | 80% | 80% |
| The dead tree was a bred one | 54% | 49% |
| A tree that hears births stands there | 26% | 20% |

- **Often enough to test,** though only Linden brings the ability.
- **Few seeds.** At most 9 or 5 in a game that has the tree, against about 60 and 120 births in a normal game. A flood of seeds is unlikely.
- **The link by sound is thin again.** The real link is the seed: it becomes a planting, and a planting starts a chain.

## 6. Test

Games cost only about 0.1 seconds each, so this test is larger. **Network and saver, 200 new seeds each (101 to 300), with and without the recipe,** 800 games. This time every rule has a margin, set from the noise in the games of recipe 1. It passes when, for both bots:

| Rule | Pass |
|---|---|
| Seen | planted in at least 50 of 200 games. Below that the test says nothing |
| **Does its job** | in at least half of those games, a tree it brought back is planted again |
| Chains | chains of 3+ steps: the 95% interval stays above −15% |
| Score | the 95% interval stays above × 0.8, geometric mean at most × 3 |
| Runaway | at most 4 more games above 10 times the middle game than without it |
| Variety | most planted sort in the middle game at most 5 points above today |
| Safety | at most 2 more games ended by the CPU limit |

A harmless recipe should pass the chain and score rules in about 9 of 10 tests. Recipe 1's result for network, a loss of 12% in chains and 16% in score, would fail both.

**Stress:** 100 seeds per bot where **every** Rowan brings trees back and the bot plants its strongest seed, as a good player would, against the same bot without it. Limit: score at most × 3, at most 2 more games ended.

**Passing means it does no harm and does its job.** Whether it is worth a place in the set stays your call. I also report what its seeds became (planted, paid with, left over) and who heard the births.

**Predictions:** planted in about 60% and 35% of games. Does its job in 60% to 80% of them. Chains −3% to +8%, score × 0.95 to 1.15. Stress: score × 1 to 2.

**Known risks**
- **One tree forever.** A strong tree never gets lost, so a good player may plant only that one. The stress part and the variety rule look for it.
- **Two of them side by side** bring each other back. Each time costs a tenth of a life and a planting, so this does not run by itself.

**What it cannot show:** no bot stands this tree beside its best tree on purpose, and that is the whole point of it for a player.

## 7. Not in here

The pixel page still plays the older trees. When it gets this one, a dead tree must show what it was, or nobody can see what will come back.
