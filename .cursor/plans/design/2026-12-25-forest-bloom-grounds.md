# Forest_Bloom: grounds, cells that change the tree on them

**Status:** **approved by the owner on 2026-12-25** ("approve"). [Plan](../implement/2026-12-25-forest-bloom-grounds.md).
**Comes from:** the owner on the [seed shop](2026-12-25-forest-bloom-core-run-and-shop.md): "concentrate on Shop", soil "do not have anything", then "a completely different cell have special ability", then "A, and we can do other normal dirt too".

## Why

Every run starts with 36 equal cells. Soil is one number that does one thing, 1 soil = 0.25× more for the tree on it. No starting tree feeds it. The shop sells one land item, always the same. So where to plant is decided by neighbors only, and the shop has no surprise.

| Decided by the owner | When |
|---|---|
| Special cells with their own abilities, new words allowed, checked against all words we have | 2026-12-25 |
| Way A: the ground changes the tree on it. It does not act by itself | 2026-12-25 |
| Plain dirt too: some buff, some give more mult, some suit one type of tree | 2026-12-25 |
| Lasting upgrades on cells, natural land that means something, ground readable under trees | 2026-12-20 |
| Soil has no ceiling. Boosts are added, never multiplied. 35 core words at most | earlier |

Everything else here is **Claude's call** and open to change. All numbers are first guesses.

## Goals

- Where to plant matters from the first card.
- Every shop shows ground you did not expect, and you can picture what it does to your forest.
- You can tell from the picture which cells are special.

**Not goals:** ground that acts by itself, ground that changes on its own every year, new trees, bad ground, free play.

**It fails if** the board becomes a list to read, one ground is always the right buy, or a chain gets harder to follow.

## Two kinds

```mermaid
flowchart LR
  G[Ground of a cell] --> P[Plain dirt]
  G --> S[Special ground]
  P --> P1[Changes one number of the tree]
  P1 --> P2[Uses words we already have]
  S --> S1[Breaks one rule for the tree]
  S1 --> S2[Each one is a new word]
```

- A cell has at most **one** ground. A new one replaces the old one.
- The soil number stays as it is now and is separate. It can lie under any ground.
- The 9 special grounds are 9 new words: 24 + 9 = 33. Plain dirt needs no new word, only `boost`, `timer` and `add` in a new place.

### Plain dirt

| Dirt | The tree on it |
|---|---|
| **Loam** | broadleaf: +1× |
| **Sand** | conifer: +1× |
| **Meadow** | flowering: +1× |
| **Ash** | pioneer: +1× |
| **Clay** | gets 3 more years of life |
| **Sunny** | its clock is 1 year shorter, never under 1 |
| **Rich ground** (exists) | any tree: +1×, as 4 soil. Once per cell |

Plain dirt was going to be +2×. Tried on one board, that made Ash under Aspen (× 2.33) stronger than the special ground Twin (× 2.00). So it is +1×.

### Special ground

| Ground | What it says on the card | Rule it breaks |
|---|---|---|
| **Frost** | The tree here does not get older. | Every tree ages |
| **Memory** | The tree here scores as if it also had the years of all trees that stood here before. | Age starts at 0 |
| **Seedbed** | When the tree here dies, you get its seed back. | Death is the end |
| **Twin** | The tree here does its job twice. | One job per chain |
| **Warm** | The tree you plant here wakes at once. | Only Aspen hears a planting |
| **Wild** | The tree here belongs to all four groups. | One group per tree |
| **Burrow** | Two cells, far apart, are next to each other. | Neighbors must touch |
| **Echo** | What happens here is heard on the whole board. | Trees hear only what is near |
| **Well** | Brings 2 soil. The soil here also helps the 8 cells around. | Soil helps one cell |

## Exact rules

| Ground | Details |
|---|---|
| Loam, Sand, Meadow, Ash | Read the group of the tree's own job. Added to the multiplier like soil and Birch. Birch and Alder have no points of their own and wake nobody, so Ash gives them nothing |
| Clay | The years are given when the tree is planted, or at once to the tree standing there when the dirt is bought. The tree keeps them if the ground is replaced later. Its seeds do not inherit them |
| Sunny | Nothing for trees that act every year, always, or on an event. Cards and panel show the shorter clock |
| Frost | The clock runs on. Years taken by Fig, Walnut or births still count, so it can die. A tree younger than its breeding age never grows into it |
| Memory | Counts the years of every tree that died on this cell since the run began, also from before the ground was bought. Only for points that read age, from any tree that reads it. Not for life, breeding, "the oldest", or the soil a Fig leaves |
| Seedbed | Any death: age, Fig, price of waking. An exact copy, free, sleeps until next year like every seed. It counts as a birth, so Cypress hears it |
| Twin | Both jobs happen in the same wave with the same callers. A price for being woken is paid once. Birch gives its boost twice |
| Warm | Same meaning as "wake" everywhere: trees with a clock or "when woken". Only at planting. The clock is not changed |
| Wild | Only how other trees see it. Its own job stays. Maple: other trees are counted first, a Wild tree then fills one empty group, its own first. Fig may take it |
| Burrow | You pick two cells that do not touch. Each tree reaches the tree on the other cell with everything except "itself". Also for roots, breeding and hearing. The cells around do not reach through. Replacing one end ends both |
| Echo | Planting, death, clearing, birth. A birth happens at both parents. Listeners still act only in their own reach |
| Well | Its own tree gets the soil too. Two Wells add up. Brings 2 soil since the measuring (Claude, 2026-12-25): a run has hardly any other soil, so the first Well never did anything |

## Where grounds come from

```mermaid
flowchart LR
  A[Run starts] --> B[3 patches of plain dirt, 3 cells each]
  B --> C[Round]
  C --> D[Shop: 1 plain and 1 special ground]
  D --> E[Pick a cell, empty or with a tree]
  E --> C
```

- **At the start:** 3 patches of 3 touching cells, each patch another plain dirt, 9 of 36 cells. Another land every run. No special ground.
- **In the shop:** the one land offer becomes two, one plain and one special. "New offers" changes both.
- **Price:** plain 1 seed, Rich ground 3 as now, special 3, but Warm and Memory 2. (Plain was 2 and those two were 3 before [the measuring](#measured-with-bots-2026-12-25).)

```
 ROUND 2 REACHED                                    SEEDS 7
 ------------------------------------------------------------
 [ Alder ]  [ Rowan ]  [ Ash      ]  [ TWIN      ]  [ 4 cards ]
  2 seeds    2 seeds    pioneers      tree does      5 seeds
                        get +1×       its job twice
                        1 seed        3 seeds
```

While you pick a cell, the board shows the cells that gain nothing darker. For Memory each cell shows its years.

## How it looks

The look is **the owner's choice**. First a small study page: all 15 grounds as pixel tiles, with and without a tree, in 2 or 3 looks, with a switch.

- Ground must be seen under a grown tree, so its mark sits at the rim of the tile, not in the middle.
- Plain dirt changes only the tile. Special ground also has a bright rim.
- The soil number stays visible on every ground.
- When a special ground breaks its rule, its rim flashes once. Nothing flies, no extra sign over the board.
- Ground names are explained words: point at one, read one sentence.

**Approved 2026-12-25, look Calm.** The first cells were too noisy and not in the theme. Now every ground is drawn with the brush of the plain dirt: one flat color, few marks, three soft layers in the cut that run on from cell to cell. Plain dirt has color and strokes only, special ground has a shape on top and in the cut. Level with the other dirt, its own material through the whole depth where the board ends.

## Measured before writing

One hand-made board (Aspen joined to Oak, Maple and Sequoia, a Birch is planted), in a throwaway copy of the simulator. **One board, so this shows that the rules work and roughly how strong they are, not balance.** The dirt rows were run at +2×.

| Ground | Score of that planting |
|---|---|
| Twin under Aspen | × 2.00 |
| Twin under the planted Birch | × 1.60 |
| Twin under Maple | × 1.40 |
| Ash under Aspen, at +2× | × 2.33 |
| Loam under Maple, at +2× | × 1.80 |
| Sand under Sequoia, at +2× | × 1.44 |
| Well under Aspen with 4 soil | × 1.80 |

A Fig that kills an 8-year-old Oak leaves 8 soil. On a Well that is +2× for all 8 cells around.

## Approaches

| | Way | Trade |
|---|---|---|
| **A, picked by the owner** | Ground changes the tree on it | One short sentence per cell, nothing extra fires. Needs small changes in many rules |
| B | Ground acts by itself, like a tree with a clock | More variety from the words we have. Two rules per cell, busier chains |
| C | Joker places beside the board | Closest to Balatro. Place does not matter, soil stays empty |

## Order of building

1. **Study page** with the looks. The owner picks.
2. **Plain dirt,** start patches, both shop offers, and the five smallest special grounds: Frost, Warm, Echo, Well, Twin. Playable.
3. **Memory, Seedbed, Wild, Burrow.** Burrow last, it touches the most rules.
4. **Measure,** then set the round targets again. Today's 80 to 14,000 were made without grounds.

## How we know it works

- **Nothing else changes:** a board without grounds gives exactly the same games as today.
- **One small check per ground,** its rule and its limits from the table above.
- **Strength:** the two bots play the same games with and without each ground, placed on the cell that gives them most. Written down before the first game: under 1.05× the middle score = too weak, over 3× = too strong. Fix the number or the price, then measure once more.
- **Also counted:** what a ground connects, not only points.
- **Bots do not plan around ground,** so a ground they use badly can still be good for a person. Only play can tell if it is fun.
- One worker, under the [CPU budget](../../../memory/2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first).

## For the builder

- **Simulator:** each cell gets `ground`, `link` (other end of a Burrow) and `past` (years lived there). Empty by default. Keep the questions about ground in one small file and call it from the places below.

| Place in `prototypes/forestbloom-sim/src` | Grounds |
|---|---|
| `multiplier`, `effectiveN`, `selectTargets`, `auras` in `rules.js` | group dirts, Well, Twin on Birch, Sunny, Wild, Burrow |
| `listenersOf`, `hears`, `rawAmount`, the collecting loop in `waves.js` | Echo, Burrow, Memory, Twin |
| `ageAndBlight`, `killTree` in `season.js` | Frost, Memory, Seedbed |
| `inRange`, `rootsOf`, `placeTree` in `board.js`, `reachCells`, `boardBreed` | Burrow, Clay |

- **Clay** needs no rule for life: start the tree with `worn` at -3. Check that nothing shows it as lost years.
- **Page bridge** `prototypes/keycap-flat/src/forest.js` repeats some rules for its explanations: `touches`, `reachOf`, `near`, `laterMates`, `points` and `parts` in `run`. They must know the grounds too. `births` finds a returned seed only through the tree that cleared it, so Seedbed needs its own way.
- Pass ground and past years as one optional last argument to `plant` and `year`. Left out = today's rules, so free play and old checks stay as they are.
- Both belong to what Undo and Replay restore, next to `soil`.
- **Shop** in `run.js`: `land` becomes `plain` and `special`. The start land comes from the run's own luck, so the same run gives the same land.
- **Drawing:** `tile` in `land.js` is used by the flat board, the 3D board and the cards. Put grounds there once.

## Measured with bots (2026-12-25)

One ground laid free after round 1, on the cell that gave most when the next round was played for each of up to 8 cells. Then the same game goes on without any other ground. 20 seeds (201 to 220), two bots, 40 games per ground, against the same games without it. Rows in `prototypes/keycap-flat/run-ground.jsonl`.

| Ground | Mean score | Range of the mean | Ground | Mean score | Range of the mean |
|---|---|---|---|---|---|
| Well (brings 2 soil) | × 1.50 | 1.32 to 1.69 | Ash | × 1.08 | 1.02 to 1.13 |
| Twin | × 1.22 | 1.11 to 1.35 | Loam | × 1.06 | 0.98 to 1.15 |
| Frost | × 1.21 | 1.05 to 1.38 | Clay | × 1.06 | 0.96 to 1.18 |
| Rich | × 1.18 | 1.09 to 1.28 | Memory | × 1.04 | 1.02 to 1.07 |
| Echo | × 1.17 | 1.08 to 1.27 | Meadow | × 1.04 | 0.99 to 1.10 |
| Wild | × 1.11 | 0.99 to 1.24 | Sand | × 1.03 | 0.99 to 1.07 |
| Seedbed | × 1.10 | 0.99 to 1.22 | Sunny | × 1.02 | 0.95 to 1.09 |
| Burrow | × 1.09 | 0.98 to 1.21 | Warm | × 1.00 | 0.91 to 1.11 |

- None is over 3×. Chains stay as long as without a ground: 5.1 to 5.5 trees answer in one, against 5.3.
- Five are under 1.05×. Their price went down, their rule stays. A lower price does not change this table, so it was not measured again.
- Bots choose the planting with the most points now. They do not plan for Warm or Memory, so a player may get more out of those two.
- A first measuring is not used: the bot looked one year ahead without playing, so it never laid Memory or Well, and Burrow in only 4 of 80 games.

**Targets stay `80, 2100, 5200, 9300, 14000`.** With grounds and the new prices, 100 fresh runs per bot (seeds 61 to 160):

| Bot | After round 1 | 2 | 3 | 4 | Won |
|---|---|---|---|---|---|
| Plants bred seeds | 92 | 82 | 74 | 63 | 57 |
| Does not | 97 | 86 | 77 | 57 | 50 |

A new fit on seeds 1 to 60 gave `130, 1600, 4900, 8900, 12000`. The old ones already let about half of the runs win, which is the goal, so they were kept.

## Left for later

Special ground in free play, regions that work as a whole, bad ground, trees that change ground, selling ground.
