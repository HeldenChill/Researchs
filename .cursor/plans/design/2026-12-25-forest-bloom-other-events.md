# Forest_Bloom: which trees answer a death, a birth, a clearing, a wake

Status: owner asked on 2026-12-25 ("research the other events too"). The choices below are Claude's assumptions, not approved one by one. Same method as the [tree sandbox](2026-12-25-forest-bloom-tree-sandbox.md), which studied planting only. **Run the same day:** [results](../../../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md#other-events-death-birth-clearing-wake).

```mermaid
flowchart LR
  A[Count today: how often, how often answered] --> B[12 new trees in 10 places each]
  B --> C[Best set per event, and all together]
  C --> D[New seeds decide]
```

## Questions

1. Per event, how often does it happen in a game, and how often does a tree act because of it?
2. Which new tree, in which place, raises that without breaking a limit?

"Clearing" is the event `remove` (a dead tree is cleared). "Wake" is `activate`. "Answered" = a tree starts to act because of this event, alone or together with another caller.

## New trees

Three effects, the same as the planting trees, for each of the four events: wake the neighbours, 30 points for one tree of each group, a child with the oldest neighbour.

A new tree never takes the place of the only tree that hears another event (Aspen planting, Rowan death, Elder clearing, Cypress birth, Hawthorn wake). Each event keeps at least one tree.

## Rules, fixed before the first game

- Bots: farmer (no bred seeds) and network (plants bred seeds). Seeds 1 to 20 choose. Seeds 101 to 200 decide.
- Limits, per bot: score 0.8 to 3 times today; no game stopped for running too long; no tree of the draw makes more than half of the points of the middle game; the new tree acts in half of the games; **chains of 4+ per game at least 0.8 times today** (the planting study had no such limit and lost them).
- A set wins when both bots are inside the limits and the 95% interval of the gain in that event's answered share is above zero.

## Predictions

1. Today: a death is answered about 2 times in 10, a birth 1, a clearing 2 to 3, a wake 6 to 7.
2. Clearing is the rarest event.
3. A tree that wakes raises the death share most. A new listener for clearing changes little, because clearings are rare.
4. A breeding tree that listens to births misses a limit.

## What it cannot show

Whether a player sees or likes the answer. No bot picks a place to get one. New numbers are first values.
