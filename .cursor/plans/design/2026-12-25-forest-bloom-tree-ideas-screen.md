# Forest_Bloom · Screen of the 29 older tree ideas

Status: **research, nothing decided.** 2026-12-25. Ideas: [value inversion catalogue](../../../memory/2026-12-18-forest-bloom-value-inversion.md). Words and laws: [doc 12](../../../docs/explorations/forest-bloom-word-game/12-vocabulary-grammar.md). Probe: [probe-fifth-step.mjs](../../../prototypes/forestbloom-sim/experiments/tree-groups/probe-fifth-step.mjs). No simulator code was changed. The screen is read from the code, not tested idea by idea.

## Who hears what today

```mermaid
flowchart LR
  P[planting] --> As[Aspen wakes]
  As --> Fig[Strangler Fig]
  As --> Lin[Linden]
  As --> Tm[other timer trees]
  Fig -->|kills| D[death]
  Lin --> B[birth]
  D --> Row[Rowan clears]
  Row --> R[clearing]
  R --> El[Elder wakes, nobody left]
  B --> Cy[Cypress scores, the end]
  R -. tested on a hand board .-> Fern[tree that breeds]
  Fern -. birth .-> Cy
```

Each event has one listener among the 14 drawn trees. A planting is heard by Aspen only.

## The 29 ideas

| Result | Count | Ideas |
|---|---|---|
| Already in the set, or a twin of a tree in it | 3 | Sequoia, Parasite (now Fig), Maple (old trigger was a planting) |
| Dead: the set has no blight and no soil depletion | 5 | Nightshade, Witch Hazel, Plague Bloom, Ash, Lichen |
| Can be said, and the engine runs it today | 5 | Fern, Mushroom (version B), Coffin Tree, Mangrove, Century Tree |
| Can be said, needs engine work | 11 | Bamboo, Cherry, Banyan, Phoenix, Baobab, Undertaker, Autumn Maple, Desert Rose, Pioneer, Eternal Oak, Cypress (old version) |
| Needs a count of empty neighbor cells | 4 | Cactus, Hermit Pine, Orchid, Dandelion |
| Not defined enough | 1 | Scavenger |

None of the 5 that run today hears a planting.

Eternal Oak and the old Cypress give years. A drawn tree would work, but [merge.js](../../../prototypes/forestbloom-sim/src/merge.js) reads any step on lifespan as taking years, so their bred children would take years instead. Found the same day, after a first count of 7.

## A fifth step for the player's own chain

A planted chain of drawn trees stops at 4 steps. On a hand board:

| Board | Steps |
|---|---|
| A tree that breeds on a clearing, in Elder's place | **5**: Aspen, woken trees, Rowan, the breeder, Cypress |
| The same tree breeding on a death | 4, wider and not longer |
| Elder, as today | 4 |

How often a bot planting gets far enough to use it, present set, seeds 1 to 20:

| | Farmer | Network |
|---|---|---|
| Plantings | 2,733 | 2,440 |
| Chains started by planting | 739 | 742 |
| of 2 steps | 628 | 641 |
| of 3 steps | 98 | 59 |
| of 4 or more | 12 | 8 |
| **Reach a clearing** | **12** | **5** |

A fifth step needs a clearing first. It also needs a partner beside the breeder and Cypress beside the partner, so real counts would be lower still. **Reading: not worth a tree.** A bred tree can already give it (hand board, [report](../../../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md#why-the-players-chain-stops)).

**The larger gap is the first step.** At most about 3 plantings in 10 start any chain, since only Aspen hears a planting. Farmer and network plant where most trees are. The scorer bot tries each card for the best reaction, and there it is still at most 46% (364 chains from 798 plantings, 8 games). A player's share is not known.

## Open question for the owner

What should a planting do?

| Choice | Meaning | Test |
|---|---|---|
| **A, Claude's pick** | Most plantings should get an answer: a second tree hears a planting | Swap one tree's trigger at a time, count chains per planting and score |
| B | Chains are set up, rare and long: add the fifth step anyway | Swap Elder for the breeder. Elder also wakes trees at year end, which would be lost |
| C | Neither, more different trees matter more | Start from the 5 that run today |

Owner's answer: test tree combinations in a sandbox. See the [sandbox design](2026-12-25-forest-bloom-tree-sandbox.md).

Run cost of the probe: 40 games in 4 seconds, highest second 56% of one logical processor.
