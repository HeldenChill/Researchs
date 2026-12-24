# Forest_Bloom: more than one chain, and what breeding hands down

**Status:** 2026-12-25. Owner approved the life repair and Cypress on birth: both are in the set. The breeding rule was built as a switch and **failed its test** ([results](../../../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md#life-repaired-breeding-rule-tested)): numbers grow and runaway games stop, but chains of 3+ steps halve. It stays off. Fig: see [kill ideas](2026-12-25-forest-bloom-fig-kill-ideas.md). Walnut replaced Willow after these counts were made ([design](2026-12-25-forest-bloom-poison-hurry.md#6-breeding)). **A new breeding rule is the next step,** see the [session memory](../../../memory/2026-12-25-forest-bloom-tree-groups-session.md#start-here-breeding).
**Asked by the owner:** "try to think about the only 1 chain can exist, current breed method, and how breed inherit stat, trait".
**Evidence:** [report](../../../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md#two-changes-tested), `breeding.mjs`, `probe-chains.mjs`, `changes.mjs`. CPU: [budget](../../../memory/2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first).

## 1. Why only one long chain exists

```mermaid
flowchart LR
  P["Plant"] --> A["Aspen wakes the whole connected forest"]
  A --> F["Fig kills"]
  F --> R["Rowan clears the dead tree"]
  R --> E["Elder wakes neighbors"]
  E --> X["Nobody left to wake"]
  A --> L["Linden breeds"]
  L --> N["Nobody hears a birth"]
```

1. **One tree per link.** Only Fig turns waking into a death, only Rowan a death into a clearing, only Elder a clearing into waking.
2. **Aspen uses everybody up.** It wakes every connected tree at step 2, and a tree acts once per chain. Everything Elder can touch is connected to Aspen, so Elder finds nobody. With the 14 trees, a chain started by planting cannot pass 4 steps. In 20 farmer games it reached step 4 in 78 acts and never step 5.
3. **Nobody hears a birth.**

So another tree that **wakes** does not lengthen the player's chain. A tree that **hears an event and causes another event** does.

| Hand-built board | Steps |
|---|---|
| Aspen, Fig, Rowan, Elder | 4 |
| Aspen, Linden, Cypress on birth | 3, no tree lost |
| The same with a bred "on birth: wake" | 3, it finds nobody |
| Aspen, Fig, Rowan, bred "on clearing: breed", Cypress on birth | **5** |

## 2. How breeding works today

- **When:** at year end, two touching trees that are both past their breeding age and rested. Linden also forces a birth when it acts, and both parents lose one year of life.
- **Where the child goes:** into the seed store. A seed is planted later or spent to pay for extra plantings.

| Part | Handed down |
|---|---|
| Does (with its number, such as 20 points) | One parent, coin |
| When | One parent, coin |
| Whom (filter and pick) | One parent, coin |
| Reach | One parent, coin |
| Life, breeding age, rest | One parent each, coin |
| Group | Follows the job, L14 |
| Mutation | 10% of children, one part, one step up or down |

## 3. What is wrong with it

| Finding | Number |
|---|---|
| **Many children are copies.** Their sentence equals one parent's | 43% of all possible mixes of two different trees |
| **Few open a new road** | 14%. Most of those roads end at once |
| **Numbers never grow.** A child gets one parent's number, never a better one, except by mutation | Fixed points of newborns: 18.1 in generation 1, 17.9 in generation 6 and later (network bot) |
| **Life shrinks down the line. This is a flaw in the code.** The year Linden charges is taken from the parent's genes, so later children inherit it | Average life 9.0 in generation 1, **minus 2.8** in generation 6 and later (network). 30% of its newborns get less than 4 years, the shortest life in the word list |
| **Linden is in half of the first pairs** | 41 to 50% |
| **The player cannot foresee a child.** Four hidden coins decide it | Against the owner's rule that the picture must explain |

The farmer and scorer bots never plant a bred seed, they only pay with it. So the 14-tree balance numbers say nothing about bred trees.

## 4. Proposal

```mermaid
flowchart TD
  T["Two touching trees breed"] --> Q{"Same group?"}
  Q -->|yes| S["Older parent's sentence, one number one step better"]
  Q -->|no| M["Older gives what it does, younger gives when, whom and reach"]
  S --> G["A stronger tree of the same color"]
  M --> H["A new sentence, maybe a new road"]
```

| Part | Today | Proposed | Why |
|---|---|---|---|
| Different groups | Four hidden coins | **Older gives the job, younger gives when, whom and reach** | Known before breeding. Copies fall from 43% to 19%, new roads rise from 14% to 21% (counted over all pairs of two different trees) |
| Same group | Four hidden coins | **Older parent's sentence, one number one step better**, stops at the end of its list | Gives numbers a way to grow, and gives the color a second meaning |
| Life | The paid year is inherited | The parent pays, the child gets the full life | Repairs the flaw |
| Mutation | 10% | Leave | One change at a time |

Example: Linden planted before Elder gives "on clearing: breed". That is the fifth step in the table of section 1. The player can plan it.

It keeps earlier decisions: when and does are inherited apart, whom stays one block, L14, L15. It changes which parent gives them, from luck to age.

**Cost:** in 32% of the pairs the younger parent's part does not fit the job and the repair laws replace it, against 19% today. Mostly Birch and Willow, which are always on, and mixes that could never act (L15). The card must show the child as it will really be.

**Not known yet:** whether same-group growth makes the economy explode, and what "one step better" means for points from age (3 and 10 are not in a list).

## 5. Order, one at a time (steps 1 to 3 done)

1. Repair the inherited life. It changes every game that plants bred seeds, so old network and saver numbers stop being comparable.
2. Cypress hears a birth (tested, see the report).
3. The breeding rule of section 4. Needs a bot that plants bred trees, so network and saver, not farmer.
4. Fig takes only grown trees. Its victims are 1.7 years old on average. The words exist ("target age reaches N"), the simulator does not run them yet.
