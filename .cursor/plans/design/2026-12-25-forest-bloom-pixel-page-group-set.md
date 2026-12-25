# Forest_Bloom: the pixel page plays the group set

**Status:** 2026-12-25. Asked for by the owner ("A, then write a plan to upgrade the pixel html demo"). **Approved by the owner and built the same day** ("approve, inline"). All births of a year fit into 2 seconds. Owner on 2026-12-25: "ok, it good now". The four questions of section 1 are still open.
**Plan:** [implementation plan](../implement/2026-12-25-forest-bloom-pixel-page-group-set.md)
**Page:** [breach-trees.html](../../../docs/explorations/forest-bloom-word-game/breach-trees.html), source in `prototypes/keycap-flat`.

## 1. Why

The [pixel page](../../../docs/explorations/forest-bloom-word-game/breach-trees.html) still plays the 11 old trees: Willow, the Fig that kills at once, poison, breeding by coins. Everything decided since stands only in the simulator: [four groups and 14 trees](2026-12-25-forest-bloom-tree-groups.md), the [strangling Fig](2026-12-25-forest-bloom-fig-kill-ideas.md), [Walnut](2026-12-25-forest-bloom-poison-hurry.md), [merged breeding](2026-12-25-forest-bloom-merging-abilities.md) with rare growth and a price, [clear and birth](2026-12-25-forest-bloom-recipe-clear-and-birth.md), and soil without a ceiling.

**Goal:** the owner plays these rules on the page and can tell from the picture what happened. Bots could not answer these questions:

1. Can you see why points came, who took years from whom, and what a dead tree was?
2. Does the breeding price feel right? A tenth of a life often costs no whole year.
3. Do you place trees side by side on purpose, to get a certain child?
4. How often do you get a very rich cell when you try? This was left open with the soil decision.

## 2. How it works now and after

**Current.** The page has its own copy of the rules around the simulator. Red parts are wrong for the group set.

```mermaid
flowchart LR
  C["Card: kind, color, four parts by coin"] --> B["scoring.js: old set, every tree lives 8 years"]
  B --> S["Simulator"]
  S --> R["Read back: first ability only, poison deaths"]
  R --> T["tally.js: story of the points"]
  T --> P["Page: 11 drawings, 3 shades of soil"]
  classDef bad fill:#6d2a2a,stroke:#ff7a5c,color:#ffffff
  class C,B,R,P bad
```

**Target.** A card and a cell carry the simulator's own tree. The page only draws what the simulator reports.

```mermaid
flowchart LR
  C["Card: the simulator's own tree"] --> B["forest.js: group set, own life per tree"]
  B --> S["Simulator, unchanged"]
  S --> R["Read back: points, years taken, seeds, dead trees, soil"]
  R --> T["tally.js: story of points and years"]
  T --> P["Page: 14 drawings, life strip, 7 shades of soil"]
  G["Grove demo"] --> O["Old scoring.js, left as it is"]
```

## 3. Ways to build it

| Way | For | Against |
|---|---|---|
| **A. The page plays the group set only (picked)** | One set of rules, least code. The page and the simulator cannot drift apart | The old set can no longer be played on the page, only from git |
| B. A dropdown with old and new set | Compare both | Every drawing, sign and check twice, for a set you already replaced |
| C. A second page | The old page stays | Two pages to repair from now on |

The older [grove demo](../../../docs/explorations/forest-bloom-word-game/grove-land.html) shares two rule files with the page. It keeps them, the page gets its own.

## 4. What you will see

**One meaning per color, for things that happen**

| Color | Means |
|---|---|
| Gold | Points, and what is counted |
| Orange | More points: Birch |
| Light blue | Waking |
| Blue | Soil |
| Pink heart | Breeding |
| Orange-red vines | Fig takes years |
| Purple | Walnut's price: a year for being woken |

**Trees**
- **14 trees.** New drawings: Maple (wide, pointed leaves), Sequoia (tall, thick trunk), Cypress (tall, narrow), Walnut (broad, dark nuts).
- **Color = group = job.** Broadleaf green, conifer dark blue-green, flowering pink, Pioneer silver-white. So Fig turns pink, Hawthorn green, and Birch, Aspen, Alder and Elder silver.
- **Age.** Each tree grows and gets old by its own life, 4 to 12 years. The dry look means its last two years, for a short-lived tree its last year.

**Years of life**
- A small **strip under the tree**: one mark per year left, a shorter mark for a part of a year.
- It shows on the cell you point at and on cells its rule touches. During a turn it shows on every tree that loses years, and the lost mark falls off in the color of the cause: vines, purple or pink. Not always on, 36 strips would bury the forest.

| What happens | What you see |
|---|---|
| Fig acts | Vines climb the oldest host, squeeze, let go. Two marks fall. Its age flies to Fig as points |
| Fig takes the last years | The strangling you know. Blue drops sink into the ground, the ground gets richer |
| Walnut wakes a neighbor | Purple runs over, the neighbor jumps and scores, one purple mark falls |
| Woken in its last year | It scores, then melts in purple. The melting comes from the old poison |
| Two trees breed | As today, plus a part of a mark falls from both parents |
| Rowan clears | The stump sinks under an axe sign, points fly |
| Clear and birth | The stump sinks, and its own seed rises from it and flies to the store |
| Cypress hears a birth | It scores after the seed pops up, as the next step of the chain |

**Dead trees** show what they were: leaves of their kind lie around the stump. Point at one, and the tree stands there as a ghost with the years it lived.

**Soil** gets 7 shades instead of 3: 0, 1, 2, 4, 8, 16 and 32 or more. From 4 on small blue flowers grow, more with each shade, because blue is the color of soil in the scores. The card says the number, such as "Rich dirt, +4×".

**Bred trees.** A child has the body of one parent. Sometimes an ability of the other joins. The three looks stay, with a new and simpler content:

| Look | Shows |
|---|---|
| Mixed cluster | Trees of the body, and one tree of the other kind in front, in its own color |
| Graft | The body's crown on the other kind's low branches, held by gold tape |
| Rule badges | When, where, and one or two abilities |

A child that got no ability looks like its body, because it is one. On the card you still see both parents.

**Cards**
- One or two ability signs, with their numbers. New signs: vines (Fig), axe (Rowan), purple lightning (Walnut).
- Life strip under the picture. A small green arrow up or red arrow down where a number differs from the drawn tree.
- The three bred-card ways, the pixel hand and the small moving rule stay.

**Breeding, before it happens.** Point at a tree that will breed at the end of this year: a heart stands between the two, and the panel shows the **two possible children**. Which of them comes, and whether a number rolls, stays luck.

**New game.** A new button: empty board, dry ground, three cards, no seeds, a new shuffle each time. The page still opens on a grown forest, now with all 14 trees, and "Show example" still plays Birch beside Aspen. It gives 2,341 points in three steps, and the last step is Cypress hearing Linden breed.

## 5. Counted before deciding

Three bots on the page's own 6 × 6 board, 8 games each, 80 years, 1,920 years in all:

| Per year | Usual | 9 of 10 years at most | Most |
|---|---|---|---|
| Seeds born | 0 to 1 | 2 to 4 | 23 |
| Pieces that fly for points | 4 to 9 | 13 to 19 | 38 |
| Steps in a chain | 1 to 2 | 2 | 5 |
| Equal seeds in the store | 0 | 0 to 1 | 13 |
| Soil in the richest cell | 13 to 25 | 31 to 57 | 71 |

What follows from it:
- **No stacking of equal seeds.** I had promised it for this page. Numbers roll now, so equal seeds are rare.
- **Many births are told at once.** 23 seeds one after the other would take 8 seconds. All births of a year get at most 2.
- **Seven shades are enough.** With three, every cell from 2 to 71 soil looks the same.

## 6. My calls, correct them if wrong

- The board stays 6 × 6. The bots of the report played on 8 × 8, so scores cannot be compared.
- One press of "Next year" = one season of the simulator, as today.
- The first page keeps two bred seeds to look at: Rowan with Linden's birth, and Oak with Aspen's waking. A new game starts without seeds.
- One flying piece per counted tree, as large as its points. Today an old tree sends one piece per year of its age, which would take seconds for Yew.
- The current page is overwritten. It stays in git.

## 7. Not in here

- Scores shown before planting. Offered on 2026-12-24, not answered.
- New score looks, card ways or hybrid looks. All stay, you compare them when you like.
- Rules and numbers. The simulator is not touched.
- Merge or push. The branch stays as it is.

## 8. Known risks

- **Too much at once.** Points, years, seeds and soil in one turn. The turn tells them one after another, speed and skip stay.
- **Silver trees and white frames** may look alike. Checked on snapshots in all three views.
- **The 3D view needs four new trees and all new marks too.** It gets them in the same steps, so it never shows a wrong tree.
- What only you can say: whether the picture explains itself. The checks see that it is drawn, not that it is understood.
