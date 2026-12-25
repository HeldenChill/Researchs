# Forest_Bloom: does soil need a ceiling?

**Status:** 2026-12-25. Written after the owner's yes to "a short design for a soil ceiling". **Decided: A, soil stays without a ceiling (owner, 2026-12-25).** Nothing is built. Whether a rich cell is hard to make for a person is watched while playing the [pixel page](2026-12-25-forest-bloom-pixel-page-group-set.md).
**Comes from:** two runaway games, 45 soil in a cell (network, seed 35) and 520 in the best year (network, seed 114, stress part), in the [report](../../../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md#recipe-2-clear-and-birth).

## 1. Answer

**Leave soil without a ceiling (A).** I called it "the open problem" after two games. That was too strong, and it went past a decision you had already made:

> "No limits: growth may explode, and one very rich soil cell may exist, but it must be very hard to make." ([2026-12-17](../../../memory/2026-12-17-forest-bloom-combo-scoring-session.md#1-what-the-owner-wants))

The same day a limit per cell, a flattening curve and soil levels were turned down (CS-3). So the question is not which ceiling, but **whether a very rich cell is still very hard to make**. For bots it is. For a player who tries, it is work, and only playing can show how much.

## 2. How soil works now

```mermaid
flowchart LR
  A["Alder on its own clock"] --> S["Soil of the cell, never goes down"]
  B["Alder or its children, woken by others"] --> S
  C["Fig kills a tree: 1 soil per year it lived"] --> S
  S --> M["Any tree there scores a quarter more per soil"]
  M --> K["Points that flow through it in a chain are multiplied too"]
```

Each of the three sources gives about a third. The loop that made the richest cell is the second one: bred trees that wake their whole group and feed the ground, again at every waking.

## 3. How hard is a rich cell today?

The set as it is, with clear + birth. 60 new games per row, seeds 401 to 460, 80 years each. 40 soil means × 11, 100 means × 26.

| Bot | Richest cell, middle game | Highest of all games | Games with 40 | Games with 100 |
|---|---|---|---|---|
| Network | 25 | 59 | 4 | 0 |
| Saver | 24 | 54 | 9 | 0 |
| Farmer | 55 | 85 | 50 | 0 |
| Network, plants its strongest seed | 25 | 53 | 8 | 0 |
| Saver, plants its strongest seed | 25 | 78 | 9 | 0 |

- **0 of 300 games reach 100.** In the stress part, where every Rowan brings the dead back, 1 of 120 does, in year 74.
- **The 579 of seed 114** (its last year) needed a whole line of bred trees that wake each other. They fed one cell up to 30 times in a year. In the other games it was 8 at most.
- **On purpose:** nine trees with Walnut's body and Alder's soil, in a 3 by 3 block, give the middle cell 8 soil a year, 56 in the 7 years they live. So 100 takes two rounds, 18 bred trees of one kind. Network plants about 40 bred seeds in a whole game.

## 4. Approaches

These three bots never look at soil. So every rule can be scored on exactly the same games, and the differences below hold no luck. 40 games per bot, seeds 401 to 440.

| | What the player sees | Score against today: network, saver, farmer | Seed 114, 316 million today |
|---|---|---|---|
| **A. No ceiling** (my advice) | The ground gets darker, without end | 1, 1, 1 | 316 million |
| **B. Once a year:** a cell takes only the biggest gift of the year | The cell drinks once, later gifts run off | × 0.82, × 0.86, × 0.55 | 8.1 million |
| **C. A full cell:** at most 20 soil, × 6 | The darkest ground is full | × 0.94, × 0.95, × 0.61 | 2.7 million |

- **A** keeps your decision. Its price is high games: 3 of these 120 score more than 10 times the middle game, with B or C none does. A cell like that of seed 114 was not seen in the 300 games of the set.
- **B** has no limit, so it fits your words too, and it stops the loop at its source. But two Alders beside a cell are then no better than one, and the planned block gives 7 soil instead of 56. It takes from every game to stop a rare one.
- **C** costs ordinary games least and is the easiest to show in a picture. You turned a limit per cell down before. I bring it up only for these two reasons.

**Tried on the same games, not proposed:**
- Alder's soil only on its own clock, not when woken: × 0.61, × 0.71, × 0.39. It breaks "a woken tree does its job again".
- Soil multiplies only the points of the tree standing on it, not those flowing through: × 0.50, × 0.53, × 0.22. That changes the scoring you approved.
- No soil at all leaves × 0.21, × 0.22 and × 0.06. Soil carries most of the score, so any rule about it is a big one.

## 5. If you pick B or C

- One world law, no new word. B: "A cell takes soil once a year, the biggest gift counts." C: "A cell holds 20 soil at most."
- Behind a switch, test first, then 200 new seeds per bot with pass rules fixed before the first game, as for recipe 2.
- The [CPU budget](../../../memory/2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first) holds.

## 6. What this cannot show

- **How often a player who aims for it gets a rich cell.** No bot tries. The block in section 3 was put on an empty board by hand, so how long breeding those trees takes is not measured.
- Whether a game that explodes is fun or spoils the rest.
- Players do look at soil. They would plant differently under B or C, so their loss may be smaller or larger than the table says.
- The counts come from a scratch copy of the simulator with a counter on every soil gain. The copy is not in the project. The first table can be counted again from the project's own simulator.
