# 12. Vocabulary and sentence grammar

Status: **written from the approved design, awaiting owner read (plan Task 1 gate).** Design: `.cursor/plans/design/2026-12-17-forest-bloom-vocabulary-grammar.md`. Replaces 02, 06 and the trigger words of 09 as the vocabulary authority.

## 1. The problem

By doc 11 the forest did many things no word described. Trees aged, died of old age, left blight snags, blight spread, soil boosted trees, mature neighbours bred, hands were dealt, seeds were sacrificed for energy. All of that lived in code. A player reading the cards could not see half the rules. The words that did exist also had no fixed shape, so a composite (like `mature`) could slip in as a word.

The owner rule (2026-12-17): **every behaviour is a visible word**, including world rules and player actions. A word enters only if existing words cannot build it. How sentences resolve is a short list of **laws**: fixed, hidden from the player, written down here.

## 2. One sentence shape

Every rule of every actor (tree, world, player) is one sentence with the same slots, in the same order.

```mermaid
flowchart LR
  AC[ACTOR] --> WH[WHEN] --> IF[CONDITION] --> RE[REACH] --> KI[KIND] --> FI[FILTER] --> SE[SELECT] --> DO[DO steps]
  DO --> AM[AMOUNT]
  DO --> TO[TO]
```

| Slot | Asks | Default |
|---|---|---|
| ACTOR | who owns the sentence: tree, world, player | required |
| WHEN | when it fires | required |
| CONDITION | does it pass now | always passes |
| REACH | where it looks | range 1 |
| KIND | what kind of target | trees |
| FILTER | which of those | all |
| SELECT | how many, chosen how (`pick N by W`, or `one per group`) | all |
| DO | steps, in order | required (player end season may be empty) |
| AMOUNT | how much | the step's number |
| TO | which counter or place receives | vitality (add), board (create) |

**Reach shapes (2026-12-17, RS-1 to RS-6).** `range r` takes a shape value: **square** (every cell within r, the default), **cross** (4 straight lines of length r), **diagonal** (4 diagonal lines of length r). `range 0` and `range all` take no shape. One reach may list up to 3 range parts, each with its own r and shape; law L13 joins them. Shape is a value, so the word count stays 23.

```
range 2 cross            range 1 diagonal         range 2 cross, range 1 diagonal
. . # . .                . . . . .                . . # . .
. . # . .                . # . # .                . # # # .
# # T # #                . . T . .                # # T # #
. . # . .                . # . # .                . # # # .
. . # . .                . . . . .                . . # . .
```

World sentences may add one second reach clause, `then REACH KIND FILTER`, to act from each first target on its neighbours (O1). Tree and player sentences cannot.

**Values are not words**: numbers, tag names, event names, counters, places, kinds. Same rule as tag values in 02.

## 3. The 24 words

Status: kept (as in 02, 06, 09), widened (same word, more values), new.

| ID | Word | Slot | Meaning | Example | Status |
|---|---|---|---|---|---|
| FBW-6 | every N | WHEN | fires once each N seasons, at season end | Oak: every 2 | kept |
| FBW-7 | always | WHEN | aura that holds while the source lives | Birch: always, boost 0.5 | kept |
| FBW-18 | on E | WHEN | fires when event E happens in reach (planted, death, remove, activate, birth, choose) | Aspen: on planted | widened |
| FBW-19 | reaches C L [not] | CONDITION | passes if counter C is at least L; `not` flips | Yew: self reaches age 4 | new |
| FBW-8 | range r | REACH | cells within distance r (0, 1, 2, 3, all), in shape square (default), cross or diagonal; a reach may list up to 3 range parts (L13) | Yew: range 2; range 2 cross, range 1 diagonal | widened |
| FBW-9 | roots | REACH | living trees joined to the source through touching trees | Aspen: roots, activate | kept |
| FBW-20 | in P | REACH | things in place P (board, hand, store, pool) | W9: in store, cards, add 1 to age | new |
| FBW-21 | event | REACH | the source and affected thing of the firing event | W7: on birth, event, add −1 to lifespan | new |
| FBW-22 | of K | KIND | targets are trees, snags, cells or cards | Rowan: snags | new |
| FBW-10 | tags T | FILTER | keeps targets with any of tags T; `mine` = source's tags | Oak: tags broadleaf | widened |
| FBW-11 | pick N by W | SELECT | keeps N targets chosen by random, oldest or player | Linden: pick 1 by oldest | widened |
| FBW-25 | one per group | SELECT | keeps one target from each group, the oldest | Maple: one per group, add 30 | new (2026-12-25) |
| FBW-1 | add | DO | adds AMOUNT to TO (vitality by default, scaled by multiplier) | Oak: add 10 | kept |
| FBW-2 | boost | DO | aura: adds AMOUNT to the target's multiplier | Birch: boost 0.5 | kept |
| FBW-3 | change | DO | changes what a target is; needs a setting below | Rowan: change remove | kept |
| FBW-13 | remove | DO setting of change | tree becomes snag; snag or card disappears | Rowan: remove; add 20 | kept |
| FBW-12 | create child | DO setting of change | new card bred from source and target, sent TO a place | Linden: create child to store | kept |
| FBW-23 | create copy | DO setting of change | new card copied from the target card | W11: create copy to hand | new |
| FBW-4 | activate | DO | target fires its `every` rules now and its `on activate` rules | Elder: on remove, activate | kept |
| FBW-5 | modify | DO | changes a setting of the target; needs a setting below | Willow: modify timer −1 | kept |
| FBW-14 | timer | DO setting of modify | target's `every N` changes by AMOUNT, minimum 1 | Willow: modify timer −1 | kept |
| FBW-24 | tags | DO setting of modify | target gains tags (values or `mine`) | W3: modify tags blight + mine | new |
| FBW-15 | read V × k | AMOUNT | amount is value V times k; for a dead tree the value is the years it lived | Fig: add read age × 10; Cypress: add read age × 3; a bred tree that counts dead trees: add read years lived × 3 | widened |
| FBW-17 | to C | TO | the counter or place that receives the step | Alder: add 1 to soil | widened |

Merged out: FBW-16 `mature M` = `reaches age M`. Now values: `neighbor planted` (event `planted`), `deadwood` (kind `snags`).

### Composite checks (built from the 24, no new word)

| Behaviour | Built as |
|---|---|
| plant | create copy to board, then remove the card |
| draw | create copy from in pool to hand |
| sacrifice | remove seed, add 1 to energy |
| mature M | reaches age M |
| snag rot | add 1 to age on snags, reaches age N: remove |
| soil bonus | always, range 0, boost read soil × 0.25 |
| self reach | range 0 |
| blight spread | two-reach world sentence W4 (O1) |

## 4. Sentences

Format: `ACTOR | WHEN | CONDITION | REACH | KIND | FILTER | SELECT | DO`.

### Trees (reaction preset set, doc 09)

| Tree | Sentence |
|---|---|
| Oak | tree, every 2, —, range 1, trees, tags broadleaf, all, add 10 |
| Birch | tree, always, —, range 1, trees, —, all, boost 0.5 |
| Aspen | tree, on planted, —, roots, trees, —, all, activate |
| Linden | tree, every 2, —, range 1, trees, —, pick 1 by oldest, create child to store |
| Rowan | tree, on death, —, range 1, snags, —, all, remove; add 20 |
| Willow | tree, always, —, range 1, trees, —, all, modify timer −1 |
| Strangler Fig | tree, every 2, —, range 1, trees, tags broadleaf, pick 1 by random, remove; add read age × 10 |
| Yew | tree, every 1, self reaches age 4, range 2, trees, —, all, add 15 |
| Alder | tree, every 2, —, range 1, cells, —, all, add 1 to soil |
| Elder | tree, on remove, —, range 1, trees, —, all, activate |
| Hawthorn | tree, on activate, —, range 1, trees, —, all, add 5 |

Linden's lifespan cost is not in its sentence: W7 charges it (O2).

### Trees, group set (2026-12-25)

Design: `.cursor/plans/design/2026-12-25-forest-bloom-tree-groups.md`. The simulator plays it with `presetSet: 'groups'`. Numbers are first values. Strangler Fig strangles since 2026-12-25: before, it killed a random neighbor at once. A tree with no year left dies inside the chain (W2 does not wait for year end), and it leaves a clean dead tree.

**Walnut stands in Willow's place** since 2026-12-25, and the old poison ends: W3 and W4 do not run in the group set. So the group set needs 21 of the 24 words. `modify`, `timer` and `tags` as a step stay for the older sets.

| Group | Tree | Sentence |
|---|---|---|
| Broadleaf | Oak | tree, every 2, —, range 1, trees, tags pioneer, all, add 20 |
| Broadleaf | Hawthorn | tree, on activate, —, range 1, trees, tags flowering, all, add 20 |
| Broadleaf | Maple | tree, every 2, —, range 1, trees, —, one per group, add 30 |
| Conifer | Yew | tree, every 1, —, range 2 cross, trees, —, all, add read age × 3 |
| Conifer | Sequoia | tree, every 2, —, range 0, trees, —, all, add read age × 10 |
| Conifer | Cypress | tree, on birth, —, range 1, trees, —, all, add read age × 3 |
| Flowering | Linden | tree, every 2, —, range 1, trees, —, pick 1 by oldest, create child to store |
| Flowering | Rowan | tree, on death, —, range 1, snags, —, all, remove; add 20 |
| Flowering | Strangler Fig | tree, every 2, —, range 1, trees, tags broadleaf or conifer, pick 1 by oldest, add −2 to lifespan; add read age × 10 |
| Pioneer | Birch | tree, always, —, range 1, trees, —, all, boost 0.5 |
| Pioneer | Aspen | tree, on planted, —, roots, trees, —, all, activate |
| Pioneer | Walnut | tree, every 1, —, range 1, trees, —, all, activate; add −1 to lifespan (L16: each woken tree acts first, then pays) |
| Pioneer | Alder | tree, every 2, —, range 1, cells, —, all, add 1 to soil |
| Pioneer | Elder | tree, on remove, —, range 1, trees, —, all, activate |

### World (fixed, same every game)

| ID | Sentence |
|---|---|
| W1 | world, every 1, —, in board, trees, —, all, add 1 to age |
| W2 | world, every 1, target reaches age read lifespan × lifeScale, in board, trees, —, all, remove |
| W3 | world, on death, target not reaches age read lifespan − 2, event, snags, —, all, modify tags blight + mine (older sets only) |
| W4 | world, every 1, —, in board, snags, tags blight, all, then range 1, trees, tags mine: remove; modify tags blight + mine (older sets only) |
| W5 | world, always, —, in board, trees, —, all, boost read soil × soilBonus |
| W6 | world, every 1, self reaches age breedAge and cooldown not reaches 1, in board, trees, —, pick 1 by oldest, create child to store; add breedCooldown to cooldown |
| W7 | world, on birth, —, event, trees, —, all, add −1 to lifespan; add breedCooldown to cooldown (births from a tree sentence only) |
| W8 | world, every 1, —, in board, trees, —, all, add −1 to cooldown |
| W9 | world, every 1, —, in store, cards, —, all, add 1 to age |
| W10 | world, every 1, —, in hand, cards, —, all, remove |
| W11 | world, every 1, —, in pool, cards, —, pick handSize by random, create copy to hand |
| W12 | world, every 1, —, range 0, —, —, —, add −read energy to energy; add −read placements to placements |
| W13 | world, every 1, —, in board, snags, —, all, add 1 to age; reaches age snagRot: remove |
| W14 | world, on death, —, event, snags, —, all, add read age to soil (deaths from a tree sentence only, group set only) |

### Player

| ID | Sentence |
|---|---|
| P1 plant | player, on choose, energy reaches read placements, in hand or in store, cards, store cards need age reaches 1, pick 1 by player, create copy to board at a chosen empty cell; remove; add −read placements to energy; add 1 to placements |
| P2 sacrifice | player, on choose, target reaches age 1, in store, cards, —, pick N by player, remove; add energyYield to energy |
| P3 end season | player, on choose, —, —, —, —, —, no step (law L1 starts season end) |

## 5. Laws (hidden from the player, fixed)

| ID | Law |
|---|---|
| L1 | Season = play phase (player sentences, each placement a chain) then season end (world and tree `every` sentences, then deaths, then breeding, then the end chain). Player choosing P3 starts season end. |
| L2 | Chains resolve in waves: collect all fires against an unchanged board, then apply. |
| L3 | Apply order inside a wave: add, boost, modify, activate, create child, remove. |
| L4 | A step whose target changed or left during the wave fizzles. |
| L5 | A listener answers each (event type, source, affected) once per chain scope: one placement chain, or the season-end run. |
| L6 | A tree never hears its own `planted`. |
| L7 | Wave cap 200 per chain. |
| L8 | Multiplier = 1 + boosts + soil term; it scales only `add` to vitality. |
| L9 | `every N` countdown clamps to the current N; minimum N is 1. |
| L10 | `create child`: each slot from one parent, repair for aura verbs, one-step mutation with mutationChance. |
| L11 | Breeding pairs per season: each tree at most once; pairs ordered by age sum, then lower order. Visible part: `pick 1 by oldest` (O3). |
| L12 | A rejected player sentence changes nothing. |
| L13 | The parts of a reach add up; a cell counts once. |
| L14 | The group follows the job: it is read from the first step of a tree's sentence, never inherited on its own, never mutated. |
| L15 | Every child can act: a mix whose job, its first step, can never change anything becomes the whole sentence of the parent that gave the job. |
| L16 | Waking for a price: a tree woken by a sentence that also takes years acts first and pays after. No act, no price. |
| L17 | Merged breeding, in place of L10 and L15: one coin picks the body, which gives when, where, whom, life and its abilities. Another ability joins at starting size if it can act, two at most. Then each number rolls once: 1 in 10 a step up, 1 in 10 a step down, else it stays. An ability both parents have rises twice as often. Life ends at 12 years, reach at 2 cells, ability numbers two steps past the strongest drawn tree. |
| L18 | A birth takes one partner, the oldest target, and waking on a timer costs each woken tree one year after it acted, or the years the tree takes anyway. |
| L19 | A birth costs both parents a tenth of their whole life, a forced birth too. A tree that would die of it cannot breed. In place of the cost in W7. |
| L20 | A tree that clears and wakes: the waking takes the living trees in its reach, after it cleared a dead one. Nothing cleared, nobody woken. |
| L21 | A tree that clears and gives birth takes no partner: of the dead trees it cleared, the one that lived longest goes to the store as an exact copy. It pays for this as for a birth. Too old to pay, it only clears. |
| L22 | Birth that holds all the time makes no child itself: it lets the living trees in its reach, itself too, breed with each other at the year's end. Both stand in the reach of the same tree. Birth and boost join only a tree whose sentence holds all the time. |
| L23 | Two trees breed when they touch in a plus, one step up, down, left or right, or by L22. After a child both rest 2 years, whatever their kind. |

L14 to L23 hold for the group set only. In the older sets a child mixes as in L10, and only a forced birth costs its parents, one year (W7).

**L20 is not in the set**, its tree did not pass the test ([recipe 1](../../../.cursor/plans/design/2026-12-25-forest-bloom-recipe-clear-and-wake.md)): only the switch `recipes: ['wake']` makes such a tree.

**L21 is in the set** since 2026-12-25, its tree passed the test ([recipe 2](../../../.cursor/plans/design/2026-12-25-forest-bloom-recipe-clear-and-birth.md)). `recipes: []` plays the set without it. Its sentence says `create copy to store`.

**L22 and L23 are in the group set** since 2026-12-26 (owner, [design](../../../.cursor/plans/design/2026-12-26-forest-bloom-cards-pay-and-linden-hub.md)). Linden is that tree: until then it bred by itself every 2 years. `breedShape: 'square'` gives the 8 cells of L11 back. A birth inside a chain (L18, L19) now happens in no tree of the set.

**L17 to L19 are in the group set** since 2026-12-25 ([design](../../../.cursor/plans/design/2026-12-25-forest-bloom-merging-abilities.md)). They stand in place of L10, L15 and the cost in W7. The simulator still plays the older rule with `breedRule: 'coins'`, and there L15 holds.

## 6. Discussion board

| ID | Item | Status |
|---|---|---|
| O1 | Blight spread as two-reach world sentence, no new word | decided 2026-12-17 |
| O2 | Lifespan cost only for births from tree sentences | decided 2026-12-17 |
| O3 | Pair order is law L11, visible `pick 1 by oldest` | decided 2026-12-17 |
| RS-1 to RS-6 | Reach shapes square, cross, diagonal by arm; up to 3 parts; L13; presets stay square; shape mutation behind `shapeMutation`, off | decided 2026-12-17 |
| D1 | Named phrases (approach C, e.g. `sacrifice` as a card) | deferred until playtest |
| D2 | Engine runs world sentences from data, numbers must match doc 11 | later gate |
| D3 | Sweep shapeMutation on vs off (seeds 1 to 10, doc 11 setup) before any default change | next gate |
