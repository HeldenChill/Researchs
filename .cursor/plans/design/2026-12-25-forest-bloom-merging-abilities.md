# Forest_Bloom: breeding merges abilities

**Status:** 2026-12-25. **Step A is in the group set** (owner: "yes"), `breedRule: 'coins'` plays the rule before. **Section 3 was changed by the owner after the first test:** growth is rare and can go down, and every birth costs both parents a tenth of their life. Both are built and tested ([report](../../../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md#rare-growth-and-a-price-for-breeding)). Step C is not started. Sections 4 and 7 describe the first version.
**Asked by the owner:** breeding over many generations should first "increase its stat", second "merge the ability of each parent and create a new ability", so "the DOES need to be more break, to become a new logical skill space". Picked: **approach A, then C** with reasonable abilities, "maybe C can cause a new word, so be careful".
**Set it changes:** the 14-tree group set only. The older sets and the pixel page stay as they are.
**Evidence:** every ordered pair of two different trees, 182 children, counted on paper with mutation off. No game was played. The numbers of today's rule come from the real breeding code.

## 1. Why

- **Lines should become special.** A tree bred for many generations is stronger than a drawn one and can do something no drawn tree can.
- **The player aims, and is still surprised.** Owner, 2026-12-17: players discover both intended and surprising combinations themselves.
- **No clicks at birth.** Twenty trees can breed in one year. The player decides where trees stand and which seeds to plant, never which child is born.

**Not a goal:** new trees, new pictures, a rarity system, balance of the whole set.
**It fails if** all lines end as the same tree, if chains get rarer, or if the player cannot tell what a pair will give.

## 2. DOES, broken into seven abilities

| Ability | Trees that have it, main one in bold | Size today | Event other trees can hear |
|---|---|---|---|
| Points | **Oak, Hawthorn, Maple, Yew, Sequoia, Cypress**, Fig, Rowan | +20 or +30, or age × 3 or × 10 | none |
| Wake | **Aspen, Elder, Walnut** | none | woken |
| Birth | **Linden** | none | birth |
| Soil | **Alder** | +1 | none |
| Boost | **Birch** | +0.5 | none |
| Take life | **Fig** | 2 years | death, when the last year is taken |
| Clear the dead | **Rowan** | none | cleared |

- **Two trees are merged abilities already:** Fig is take life and points, Rowan is clear and points. In the talk Walnut was counted as a third. That was wrong: its lost year is the **price** of waking (law L16), not a second ability.
- **A tree is five parts:** Does, When, Where, Whom, and Life. Breeding age is half of life and rest is 3 years in all 14 trees, so neither is a part of its own.
- **This is a space of skills, not of game state.** It holds what a kind of tree can do. How old one tree is or how rich its ground is stays outside, and is never inherited.

## 3. The rule

### Today

```mermaid
flowchart LR
  P["Two trees breed"] --> C1["Coin: Does"]
  P --> C2["Coin: When"]
  P --> C3["Coin: Where"]
  P --> C4["Coin: Whom"]
  C1 --> K["One of up to 16 children"]
  C2 --> K
  C3 --> K
  C4 --> K
  K --> X["39% copy a parent, numbers never grow, nobody can aim"]
```

### Target

```mermaid
flowchart TD
  P["Two trees touch"] --> Y{"Would a tenth of its life kill one of them"}
  Y -->|yes| Z["No birth"]
  Y -->|no| C["Both pay it. One coin: whose body"]
  C --> B["Child takes that parent's When, Where, Whom, Life and abilities"]
  B --> F{"Free slot, or nothing shared, and an ability that fits"}
  F -->|yes| N["Other parent's ability joins at starting size"]
  F -->|no| E["Every number rolls once"]
  N --> E
  E --> U["1 in 10 a step up, 1 in 10 a step down, else the same"]
```

1. **One coin picks the body.** The child gets that parent's When, Where, Whom, Life and abilities. It also keeps the color, because the first ability gives the group (L14).
2. **Different ability: the child gets both.** The other parent's main ability comes in at starting size. A tree has **two slots**. If both are full and nothing is shared, the new ability takes the second slot.
3. **An ability that can never act in this body is not added.** The other parent's second ability is tried.
4. **Then every number rolls once:** life, reach and each ability number. 1 in 10 a step up, 1 in 10 a step down, else it stays. **If both parents have the ability, it rises 2 in 10.** Waking, birth and clearing have no number, so for them this counts for the reach.
5. **A birth costs both parents a tenth of their whole life,** a forced birth too, in place of the one year Linden took. A tree that would die of it cannot breed, and a forced birth passes over it to the next oldest.

So a pair has **two bodies, both known before breeding**, and sizes are the surprise. Half of the first pairs give a plain copy of the body unless a number rolls.

The owner, 2026-12-25: "when breed, the life span rarely to increase, and it can decrease too, the same with other stat". "Each time breed, parent tree lose 10% of its whole life time (include flower tree, which force to breed), too old tree cannot breed too (when the breed make it die, it cannot breed)." The chances are the builder's first values.

### What fits

| Body | Abilities that can act |
|---|---|
| Always on (Birch) | boost only |
| Reaches only itself (Sequoia) | points, soil |
| Whom is "dead trees" (Rowan) | clear, points, soil |
| Any other | everything except boost and clear |

### Sizes

| Number | Starting size | One step | Lowest and highest |
|---|---|---|---|
| Life | the body's | 2 years | 4 to 12, as in drawn trees |
| Reach | the body's | 1 cell | 1 to 2. Roots and "only itself" never change |
| Points, fixed | +10 | 10 | 10 to 50 |
| Points from age | age × 3 | × 2 | × 3 to × 14 |
| Soil | +1 | 1 | 1 to 3 |
| Boost | none, it is never added | 0.5 | 0.5 to 1.5 |
| Take life | 1 year | 1 year | 1 to 4 |

Life and reach end at the best drawn tree, ability numbers two steps past it. A mutation keeps these limits.

Points that are added keep the giver's kind, fixed or from age. If both parents have points, the child keeps the body's kind. A longer reach counts for the whole rule: the tree also hears events from farther away.

### Two safety laws

- **Birth takes one partner,** the oldest tree among the targets, whatever body it sits in. Otherwise Linden's ability in Aspen's body breeds with the whole forest at every planting.
- **Waking on a timer always has Walnut's price:** each woken tree acts first, then pays one year (L16). Waking after an event stays free, as Aspen and Elder do today. Otherwise breeding makes a free Walnut. If the same child also takes life, that number is the price and no second one is added. So take life is never added to a body that already wakes on a timer: Walnut's body with Fig gets Fig's points instead.

### Example: Oak and Aspen

| Coin | Child |
|---|---|
| Oak's body | Every 2 years, touching Pioneers: **+20 and wakes them**, each pays a year. Broadleaf, life 12 |
| Aspen's body | A tree is planted beside it, all connected trees: **wakes them and +10 each**. Pioneer, life 8 |

These two breed again. Both abilities are shared, so each has 2 in 10 to rise and 1 in 10 to fall: most children stay at +20, some reach 2 cells or +30, some drop to +10.

## 4. What the count says

| Children of two different trees | Today, four coins | This rule |
|---|---|---|
| Copy of a parent | 39% | **0** (3 of 182 have a parent's rule with a longer life) |
| Has abilities of both parents side by side | 0, the whole Does comes from one parent | 91 of 182 |
| Shared ability grew, nothing added | 0 | 57 of 182 |
| Nothing fits, main ability grew | 0 | 34 of 182 |
| Sends an event others can hear | 43% | 59% |
| Hears an event and sends one | 19% | 27% |
| Different rules in the first generation | 318 | **65** |

The last line is the cost. When, Where and Whom travel as one block, so there are fewer mixes at first. Later generations add sizes and second abilities. The gain is that each result can be foreseen.

## 5. Step C: recipes

A **recipe** is a pair of abilities that becomes something of its own instead of standing side by side. Recipes come after rule A has passed its test, one at a time.

**Word check, in this order:**
1. Say it with the 24 words that exist.
2. If that fails, use an existing value or a hidden law.
3. A new word only if it is needed, not composite and visible, and the owner says yes to that word. Six are free.

Recipes are only worth making where plain merging is **blocked**. These two both start from Rowan's body:

| Recipe | What it does | New words | What it needs |
|---|---|---|---|
| **Clear + wake** | Clears a dead tree and wakes the living trees in its reach. The owner's example from 2026-12-17: Rowan's "on death" with Aspen's waking | 0 | One law: here waking takes the living, not the dead. **Tested, did not pass, off** ([design](2026-12-25-forest-bloom-recipe-clear-and-wake.md)) |
| **Clear + birth** | The dead tree comes back as a seed in the store. A line outlives its trees, an idea open since 2026-12-17 | 0: `create copy` and `to store` exist | A dead tree must remember its rule. Price: a tenth of its life, as every birth since 2026-12-25. **Tested, passes, off until the owner decides** ([design](2026-12-25-forest-bloom-recipe-clear-and-birth.md)) |

**Not proposed:** boost with anything else. Boost is always on and the others happen at a moment, so it needs a word for how long a boost lasts. Birch's children only grow for now.

## 6. Approaches

| | How | Trade-off | |
|---|---|---|---|
| **A. Two slots** | Shared abilities grow, new ones fill a free slot, at most two | Readable, lines stay different. Some abilities drop out | **Picked, first** |
| **C. Recipes** | Chosen pairs become a new ability | Most surprising. Made by hand, may cost words | **Picked, after A** |
| B. Keep all | The child keeps every ability | Strongest growth. All lines drift to one super tree, unreadable | Rejected |
| Two children, player picks one | A choice at every birth | Twenty choices in a big year | Rejected by the owner |
| Older gives the job | Switch `breedRule: 'age'` | Tested: chains of 3+ steps about halved | Failed |

## 7. Test

Behind a switch, `breedRule: 'merge'`. Today's coins stay the default until the owner decides. The [CPU budget](../../../memory/2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first) holds for every run.

1. **Today's coins** on the present set, network and saver bots, 20 seeds each. This set was never played by them.
2. **Rule A,** same bots and seeds. 80 games together.
3. **Each recipe alone,** against rule A.

Rule A passes when, for both bots:

| | Pass |
|---|---|
| Chains of 3 or more steps | at least as many as with coins |
| Score | geometric mean against coins at least 1 |
| Growth | base points per act of generation 3 and later above those of drawn trees |
| Lines stay different | no single rule is more than a third of the bred trees planted |
| Safety | at most one more game ended by the CPU limit than with coins |

**What this cannot show:** these bots never choose which trees stand together. Whether a player can aim, and enjoys it, needs a person.

**Known risks**
- A merged child beats its body parent outright. It starts small, and its seed could have paid for a planting instead. If bred trees push out drawn ones too fast, the first thing to change is the starting size.
- Waking plus points is the most common pair, 36 of 182. In Aspen's body it pays for every connected tree at each planting. Watch it for runaway games.

## 8. What it touches

| Part | Change |
|---|---|
| `src/breed.js` | The new rule behind the switch. Breeding age becomes half of life, rest 3 |
| `src/groups.js` | `canAct` checks each ability, not only the first |
| `src/waves.js` | Birth takes one partner. The price of a timed wake |
| `src/vocab.js`, [doc 12](../../../docs/explorations/forest-bloom-word-game/12-vocabulary-grammar.md) | L10 and L15 for this rule, two new laws. No new word |
| Tests | All 182 pairs: two children per pair, no copy, every ability can act |

**Builder's calls, to be corrected if wrong**
- Mutation stays as today: 10%, one part, one step, so the coin is not the only surprise. A mutation that stops any ability from acting is undone.
- Two trees of the same kind: every ability they have grows one step.
- The rule serves both year-end births and Linden's births.
- A child's name stays short: the two root kinds and the generation, such as `Oak x Aspen g3`. Today names double with each generation.

**Later, with its own plan:** the pixel page shows the two possible children of a touching pair, and stacks equal seeds in the store.
