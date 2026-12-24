# Forest_Bloom: recipe 1, clear and wake

**Status:** 2026-12-25. Approved by the owner, together with writing the plan and carrying it out. [Plan](../implement/2026-12-25-forest-bloom-recipe-clear-and-wake.md). **Built and tested: it does not pass and is not in the set.** Saver passes, network fails the chain rule twice and the score rule on fresh seeds ([report](../../../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md#recipe-1-clear-and-wake)). It stays behind the switch `recipes: ['wake']`, off.
**Comes from:** step C of [merged breeding](2026-12-25-forest-bloom-merging-abilities.md#5-step-c-recipes). The owner's own example of 2026-12-17: Rowan's "when a tree dies" with Aspen's waking.

## 1. What it is

**A tree that clears a dead tree and wakes the living trees around it.** Death becomes a start, not only an end.

It fills a hole. Rowan's body with a waking parent gives a plain copy of Rowan today, because waking cannot work on dead trees.

### Today

```mermaid
flowchart LR
  D["A tree dies"] --> R["Rowan clears it, 20 points"]
  R --> E["Only an Elder beside it wakes others"]
  B["Rowan with Aspen, Elder or Walnut"] --> C["A copy of Rowan"]
```

### Target

```mermaid
flowchart LR
  B["Rowan's body with a waking parent"] --> T["Clear and wake"]
  D["A tree dies"] --> T2["It clears the dead tree"]
  T2 --> W["Living trees in its reach wake"]
  T2 --> E["An Elder still hears the clearing"]
```

## 2. The rule

1. **How it is born:** the coin picks Rowan's body, and the other parent's main ability is waking. The usual rule applies: both slots are full and nothing is shared, so waking takes the second slot. **Rowan's points go.** The other body gives what it gives today.
2. **What it does:** when a tree dies in its reach, it clears every dead tree there. Then every living tree in the same reach wakes, except itself.
3. **No clearing, no waking.** If another tree cleared the dead one first, nobody wakes. Two dead trees at once still wake each neighbor once.
4. **Free.** It answers an event, like Aspen and Elder. Only waking on a timer costs a year (L18).
5. **It is an ordinary tree after that.** It belongs to Flowering, its numbers roll, and a later parent can take the second slot again.

| Tree | Hears | Does | Reach |
|---|---|---|---|
| Rowan | a death | clears, +20 per dead tree | 1 |
| Elder | a clearing | wakes | 1 |
| **Clear and wake** | a death | clears, then wakes the living | 1, by rolls up to 2 |

## 3. Words

None. The sentence is `on death, range 1, snags, all, remove; activate`, all in the vocabulary. One new law says who wakes:

> **L20** A tree that clears and wakes: the waking takes the living trees in its reach, after it cleared a dead one. Nothing cleared, nobody woken.

## 4. Test

It runs against the set as it is now, and on the same seeds. Two parts:

- **In real games:** network and saver, the bots that plant bred seeds, seeds 1 to 40 each. The games without the recipe are saved already.
- **Stress:** farmer, 20 seeds, where **every** Rowan clears and wakes. Bred ones are rare, so this shows what many of them would do.

It passes when, for both bots:

| Rule | Pass |
|---|---|
| Seen | planted in at least 10 of 40 games. Below that the test says nothing |
| Chains | at least as many chains of 3+ steps as without it |
| Score | the 95% interval reaches 1 or more, geometric mean at most × 3 |
| Runaway | not more games above 10 times the middle game than without it |
| Variety | most planted sort in the middle game at most 5 points above today |
| Safety | at most one more game ended by the CPU limit |

The stress part has one limit: score at most × 3 and no game ended. The rest of it is only read.

**Predictions:** seen in about half of the games. Chains of 3+ steps × 1.0 to 1.2, score within luck. Stress: clearly more chains of 3+ and 4+, score × 0.8 to 2.

**Known risk:** a loop. A woken Fig kills, and the death wakes again. A tree acts once per chain, so a loop needs a new clearing tree for every round.

**What it cannot show:** whether a player sees the connection and enjoys aiming for it.

## 5. Not in here

Clear and birth, the second recipe, gets its own design. The pixel page still plays the older trees.
