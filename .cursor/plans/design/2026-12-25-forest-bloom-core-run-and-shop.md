# Forest_Bloom: one full game, with a seed shop

Status: **approved by the owner on 2026-12-25** ("approve", then "implement it in demo too"). [Plan](../implement/2026-12-25-forest-bloom-core-run-and-shop.md).

## Why

The pixel page has 14 working trees, cards, breeding and scoring, but no goal, no end and no growth between turns. "Next year" goes on forever. The owner wants a core game from start to end.

**Decided by the owner**

| Decision | When |
|---|---|
| The score total must reach a rising target, or the run ends (FBG-5) | 2026-12-16 |
| Rounds with targets, about 6 trees at the start, the others unlocked during the run | 2026-12-25, "yes" |
| A shop like Balatro's when a target is reached | 2026-12-25 |
| Seeds are the money | 2026-12-25 |
| Scoring lessons (four tiny boards) come later | 2026-12-25 |

Everything else here is **Claude's call** and open to change. All prices are first guesses.

## Goals

- One person can play from an empty board to a win or a loss.
- After a loss the player knows how far the target was.
- Every shop asks a real question: plant this seed, or spend it?

**Not goals:** new trees, new words, new art, final balance.

**It fails if** breeding becomes the only way to win, the shop needs a lot of reading, or one early lucky chain wins the whole run.

## The run

```mermaid
flowchart LR
  S[Empty board, 6 trees in the pool] --> P[Round: 4 turns]
  P --> T{Total reaches the target?}
  T -->|no| L[Run ends]
  T -->|yes| G[Get 3 seeds]
  G --> H[Shop]
  H --> P
  T -->|yes, round 5| W[Win]
```

- One turn is one year on the page, as now. 5 rounds of 4 turns make 20 turns.
- The forest, the soil and the seeds stay from round to round.
- A round always lasts 4 turns. Turns left after the target is reached are for growing and breeding.
- Undo does not go back past the end of a round.

**Pool:** the trees your three cards are drawn from. Today it is all 14, always.

| Start pool | Group | Why |
|---|---|---|
| Aspen | pioneer | Starts chains, the only tree that hears a planting |
| Birch | pioneer | Makes its neighbors' points bigger |
| Oak | broadleaf | Points from pioneers |
| Maple | broadleaf | Points from having different groups around it |
| Linden | flowering | Makes births, so it makes money |
| Sequoia | conifer | Points alone, grows with age |

All four groups are there, so Maple works from the start. The first hand always holds Aspen. After that the chance to draw one is about 42% a turn, against 20% with all 14.

## The shop

It opens after the fourth year has ended, so every seed is awake and can pay.

```
 ROUND 2 REACHED                          SEEDS 7
 ------------------------------------------------
  [ Alder ]   [ Rowan ]   [ Rich ground ]  [ 4 cards ]
   2 seeds     2 seeds       3 seeds         5 seeds

  Remove a tree: 2     New offers: 1      NEXT ROUND >
 ------------------------------------------------
  your seeds:  (o)(o)(o)(o)(o)(o)(o)     pinned stay safe
```

| Offer | What it does | Price |
|---|---|---|
| 2 trees | Adds one to your pool. A tree you already have can come up: a second copy is drawn more often | 2 each |
| 1 land upgrade | **Rich ground:** pick a cell, it gets 4 soil. Every tree there multiplies by 1 more. Once per cell | 3 |
| 1 rule | **4 cards** a turn, or **second planting free**. Each once per run | 5 |
| Remove a tree | Takes one out of the pool, once per shop. The pool keeps at least 5 | 2 |
| New offers | New trees and land. The rule stays | 1, then 1 more each time |

**Paying** works like paying for a planting now: the page takes seeds from the store, never a pinned one. One seed is worth one, plain or bred, so the player pins the good ones.

**Reaching a target pays 3 seeds,** drawn from your pool. They are real seeds and can be planted. A player who never breeds can still buy something in every shop.

**Why these prices:** in older bot games on a bigger board, births came to about 3 or 6 per 4 turns, depending on the bot. With the 3 seeds that is roughly 6 to 9 seeds, minus what plantings cost. That should pay for one or two things, not for all.

## Approaches

| | Way | Trade |
|---|---|---|
| 1 | After each target, pick 1 of 3 rewards | Smallest. No saving, no price, no link to breeding |
| **2, picked by the owner** | Shop, seeds are the money | Nothing new to learn, every seed has three uses. Risk: breeders get rich |
| 3 | Shop with a new coin | Easier to balance. One more number, and breeding has no link to the shop |

**Where it is built:** in the [pixel page](../../../docs/explorations/forest-bloom-word-game/breach-trees.html), behind a new **Start run** button. Free play stays as it is. A separate page would copy the board, cards and scoring.

## How the targets are set

Bots cannot tell if it is fun, but they can stop a target from being impossible.

1. A simple bot plays the real page rules: 6×6 board, 20 turns, the start pool, the planting price. First without a shop, then with a shop where it buys the first thing it can pay.
2. Its totals after turns 4, 8, 12, 16 and 20 give the first targets.
3. Aim: about 9 of 10 bot runs pass round 1, and about half win the run.
4. Also counted: seeds in hand at each shop, for a bot that breeds and one that does not. If the one that does not breed almost never wins, the 3 seeds go up.

One worker, under the [CPU budget](../../../memory/2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first).

**Changed later the same day:** the owner found the start too hard. Rounds 1 and 2 now last 6 years, targets are 80, 600, 2,500, 9,300, 14,000. [Numbers and reason](../../../memory/2026-12-25-forest-bloom-core-run-session.md#easier-start-2026-12-25). The table below is the first version.

**Measured 2026-12-25,** two simple bots with the page's rules, `node run-bot.mjs` in `prototypes/keycap-flat`. Targets come from seeds 1 to 60 (120 games) and were judged on seeds 61 to 160.

| After round | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| **Target** | 80 | 2,100 | 5,200 | 9,300 | 14,000 |
| Still in, of 100, bot that plants bred seeds | 89 | 80 | 71 | 63 | 53 |
| Still in, of 100, bot that does not, and never plants Linden | 97 | 84 | 76 | 60 | 50 |

- Breeding is not the only way to win, so the reward stays at 3 seeds. Both bots have about 3 or 4 seeds at a shop, less than the 6 to 9 guessed above, because they also pay plantings with them.
- The bots look one year ahead and buy from left to right. A person may do much better or worse. One of 100 runs reached 315,762 points, so a lucky chain can still win a run early.

## On the screen

- The target is a bar that fills with the score, with the turns left as four dots.
- The shop uses the cards, seeds and pixel style already on the page.
- End screen: the total against the target, the round reached, the best move, **New run** and **Free play**.
- In a run the plates for the year and the best move and the New game button are hidden: with them the top row covered cells of the board.

## Left for later

Interest, selling, packs, region upgrades, special rounds, the scoring lessons, and one of the five event feedback sets in the game.

## For the builder

- Run rules go into one pure file beside `hand.js` and `forest.js` in `prototypes/keycap-flat/src`, with one small check file. The page only draws them.
- `hand.js` deals from all of `KINDS`. It must deal from the pool, and its hand size and price must follow the bought rules. Free play keeps today's numbers.
- Rich ground writes to the `soil` array the page already has. No change in the simulator.
