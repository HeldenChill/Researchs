# Forest_Bloom: cards pay for planting, Linden is a breeding hub

Status: **approved by the owner on 2026-12-26, built the same day, not played by the owner yet.** [Session note](../../../memory/2026-12-26-forest-bloom-cards-pay-session.md). Builds on the [core run and shop](2026-12-25-forest-bloom-core-run-and-shop.md) and the [grounds](2026-12-25-forest-bloom-grounds.md). Built task by task, see the [plan](../implement/2026-12-26-forest-bloom-cards-pay-and-linden-hub.md). The numbers below come from a scratch copy.

## Why

The owner played the easier start: "it quite good now, but still have some problem".

| Owner's words | What it means here |
|---|---|
| "the ability to breeds of Linden is too absurd, it too strong" | Linden's ability ignored the 3 years of rest, so each planting that woke it gave a child. It made 20 of the strongest bot's 27 children a run |
| "it will like a hub to help tree in it region can breed with each other" | Linden loses its birth ability. It lets the trees around it breed with each other |
| "remove the Next is Free", "the seed is card itself" | One currency: cards. No seed icon, no "Next is" plate |
| "choose what card will be seed of it, like play a hand in balatro" | The player picks the tree first, then the cards it absorbs. The marks must say which is which |
| "A" | The first tree of every year absorbs 0 cards, then 1, 2, 3 |
| "Plus, each 2 year can breed after mature, 3x3" | Trees breed in a plus shape, every 2 years once grown. Linden's region is 3×3 |

**It fails if** a player plants the card they meant to absorb, a card they wanted to keep is taken without asking, or nobody has a reason to plant Linden.

**Not goals:** abilities from absorbed cards, new trees, new art for trees.

## Breeding

```mermaid
flowchart LR
  subgraph Now
    A1[Aspen hears a planting] --> L1[Linden wakes] --> C1[A child each time, no rest]
    S1[Two grown trees touch, 8 cells] --> C2[A child, then 3 years of rest]
  end
  subgraph New
    S2[Two grown trees touch in a plus, 4 cells] --> C3[A child at year end, then 2 years of rest]
    H[Two grown trees in the 3x3 of one Linden] --> C3
  end
```

- **Unchanged:** a tree must be past its breeding age, has one child at a time, and each parent pays a tenth of its whole life.
- **Linden:** works all the time, like Birch. All trees in its 3×3, itself included, can breed with each other. Both parents must stand in the region of the same Linden.
- **Every other ability** keeps its own reach. Only breeding uses the plus.
- **Passing it on:** Linden's ability joins only a tree that also works all the time, so Birch. Exception, kept as approved: Rowan with Linden's ability sends back the seed of a dead tree.
- **Burrow** still makes its two ends neighbors, for breeding too.

**What gets weaker:** Aspen can no longer wake Linden, so children come at the year's end and not in the middle of a chain. Cypress, which hears a birth, then acts mostly at the year's end.

### Approaches for the shape

Children in 4 years after adding one Linden to boards from bot games (140 or 150 boards, 3 years of rest):

| Shape of breeding | No Linden | 3×3 | 5×5 | |
|---|---|---|---|---|
| Square, as now | 1.75 | 1.78 | 2.14 | 3×3 does nothing: trees that close already touch |
| **Plus** | 1.32 | **1.73** | 2.14 | **Picked by the owner, with 3×3.** Linden matters, its region stays small |

## Paying with cards

**Price:** 0, 1, 2, 3 cards for the first, second, third and fourth tree of a year. Three dealt cards give two trees. Each year starts again at 0, in every round and in free play.

**Who can pay:** every card in the row, dealt or stored, except the tree being planted and a card born this year. Dealt cards that are left are lost at the year's end, as now. Stored cards stay.

```mermaid
stateDiagram-v2
  [*] --> Nothing
  Nothing --> Tree : click a card, it is PLANT
  Tree --> Ready : price 0, or enough cards absorbed
  Tree --> Tree : click another card, it is ABSORBED
  Ready --> Planted : click a free cell
  Ready --> Nothing : click the PLANT card again
  Tree --> Nothing : click the PLANT card again
  Planted --> Nothing
```

```
   PLANT              ABSORBED            not chosen
  +-------+  absorb   +-------+           +-------+
  |  OAK  | <-------- | BIRCH |           | MAPLE |
  | [x]   |   1 of 1  | dark  |           |       |
  +-------+           +-------+           +-------+
   lifted high         lifted a bit        stays down
```

- **The price is on the PLANT card:** one empty card slot for each card it needs. A slot fills when a card is chosen. This replaces the "Next is" plate.
- Clicking an ABSORBED card frees it. With all slots full, another card takes the place of the one chosen first.
- A click on a cell with empty slots plants nothing: the slots shake and the page says how many cards are missing.
- On planting, absorbed cards go into the PLANT card, then it lands. A quarter of a second at most.
- A card can still be dragged to the board. Keys pick in the same order as clicks.
- **Pins go.** Nothing is taken without the player's choice, so there is nothing to protect.

### Approaches for choosing

| | Way | Trade |
|---|---|---|
| **1, picked** | First click is the tree, the next ones are absorbed | The owner's idea. Few clicks, the order carries the meaning |
| 2 | Choose all cards, then say which one is planted | One more step for each tree |
| 3 | The page proposes which cards to absorb, a click changes it | Fewest clicks, but cards go that nobody chose. That is today's problem |

## The shop

- Prices show small card backs. The word "seed" goes from the page: children, rewards and payments are cards.
- **Same way to pay:** click an offer, it turns gold and shows its slots. Click the cards to absorb. Click the offer again to buy. A ground is bought with the click on its cell instead. Removing a tree and new offers are paid the same way.
- A target still pays 3 cards.
- **Rule "second planting free"** becomes "the second tree absorbs 0 too", so 0, 0, 1, 2. With the old 0, 0, 2, 3 it would only save one card.

## Grounds under a Linden

Twin, Sunny and Warm do nothing for Linden, because it has no clock and no job to repeat. The page darkens cells that gain nothing from a ground: `helps` in `forest.js` already does so for Sunny and Warm, Twin has to be added. The other grounds work as before.

## Targets have to change

All new rules together, 23 runs for each stand-in, two trees a year:

| | Round 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| Target now | 80 | 600 | 2,500 | 9,300 | 14,000 |
| Middle score, plants almost at random | 863 | 4,740 | 6,138 | 7,877 | 10,823 |
| Middle score, compares four moves | 2,443 | 8,378 | 12,640 | 16,032 | 21,418 |

With the targets of today, the second one wins 91 of 100 runs. So the game would become too easy.

- **Aim:** the start stays as easy as in the version the owner called "quite good": about 8 to 9 of 10 stand-ins pass rounds 1 and 2. After that it gets harder, and the bots that search win about half of the runs.
- Years per round stay 6, 6, 4, 4, 4.
- The stand-ins held about 8 cards at each shop, against 3 to 6 today. They never planted a third tree, a person will. If the bots that do still hold more than 6, prices go up. The reward stays.

### New targets (2026-12-26)

Of all runs this share is still in after each round. Seeds 1 to 60 for the stand-ins, 1 to 25 for the bots that search. Not judged on other seeds.

| | Round 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| **New target** | **300** | **2,500** | **8,000** | **18,000** | **35,000** |
| Plants almost at random | 95% | 90% | 37% | 7% | 2% |
| Compares four moves | 100% | 98% | 88% | 50% | 17% |
| Searches, breeder | 96% | 96% | 96% | 92% | 72% |
| Searches, plain | 96% | 96% | 96% | 92% | 64% |

- A little easier than the aim, because the owner found the first version too hard at the start.
- Prices stay: at the shops in the middle the breeder holds 4 to 5 cards, the plain one 7.
- A run gives 13 to 15 children.
- **The searching bots planted a Linden 13 times in 340 plantings.** Oak 44, Birch 71, Aspen 45, Maple 66, Sequoia 43. **Corrected in the evening of 2026-12-26:** 13 of 340 mixed two bots, and one of them (`plain`) may never plant a Linden. The other one, `breeder`, plants about 4 a run, in all of 25 runs.

## Order of work

1. Rules: breeding, Linden, price, shop. With tests, no change on the page.
2. **Study page:** three looks for PLANT and ABSORBED on real cards, clickable, and how the plus and Linden's region show on the board. **The owner picks before anything goes into the game.**
3. The game page: choosing, shop, words, Linden's card and help texts.
4. Bots learn the new price, new targets, checks by clicks.

## For the builder

- Only the group set changes. Older sets and their experiments keep square breeding and 3 years, through settings in `config.js`.
- Linden keeps the word "create child" but with "always". The code already calls that ability `birth`, so Rowan's recipe goes on working.
- `laterMates` in `forest.js` tells who can breed later. It must follow the same shape as `boardBreed`: put the test for "can these two breed here" in one function that both use.
- `hand.payers` picks cards by itself today. It goes: `spend` and `pay` get the chosen cards and refuse a wrong number, a card twice, the planted card or a card born this year.
- Reports in `experiments/tree-groups` were measured with the old Linden. Mark them, do not rerun them.
- [CPU budget](../../../memory/2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first) for every run.

**Claude's calls, not the owner's:** pins go, the shop is paid the same way, "second planting free" becomes 0, 0, 1, 2, Rowan's recipe stays, the grounds under Linden, and the aim for the targets.
