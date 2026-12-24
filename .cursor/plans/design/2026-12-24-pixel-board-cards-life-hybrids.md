# Pixel board: life, real hybrids, cards and points

Approved by the owner on 2026-12-24 ("approve"). Page: [breach-trees.html](../../../docs/explorations/forest-bloom-word-game/breach-trees.html). Plan: [same name in implement](../implement/2026-12-24-pixel-board-cards-life-hybrids.md).

## Why

The owner: "look into Into The Breach and create UI for other things in Game (Card, Point, GameJuice..) and add all missing animation (tree die, tree breed, tree root disappear, tree grow) and hybrid visual system too". Standing rules: the picture explains, not text. One visual has one meaning. Variants sit in one playable page so the owner can compare.

## What Into the Breach teaches

Seen in screenshots and articles, not in motion.

| There | Here |
|---|---|
| A weapon's tooltip is a small animated demo. The developers rate it far above text ([source](https://www.gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-)) | Every card plays its own rule on a tiny board |
| Panels with a double frame and an angled title tab ([screens](https://interfaceingame.com/games/into-the-breach/)) | Same structure, own colors: moss and bark |
| Pips for power and health | Pips for the seeds the next planting costs |
| Weapon slots at the bottom with big art and the key in the corner | Hand of three with Q, W, E |
| Cool ideas are cut when they are not clear | One meaning for every place in a hybrid's cell |

## Goals

1. **Life.** Trees grow, die, breed and spread roots in motion. The cause of a death is visible without text.
2. **Hybrids.** Children carry the simulator's real mixed rule. Their look says which parent gave what.
3. **Cards and points.** Hand, store, seed cost, year and score as one interface.
4. **Juice.** Cards have weight, seeds travel, the score rolls.

## Not included

Simulator, vocabulary or balance changes. Year targets (undecided). Points shown before planting (offered earlier, not answered). Any change to the nine score looks. The grove demo.

## Now and target

```mermaid
flowchart LR
  subgraph Now
    A1[Pick any of 11 trees] --> B1[Plant] --> C1[Score] --> D1[Every death flies off] --> E1[Board swaps in one frame]
  end
  subgraph Target
    H[Hand of 3 and store] --> P[Card flies to cell, seeds pay] --> S[Score as today] --> D[Death by cause] --> B[Parents breed, seed flies to store] --> G[Trees grow, stumps sink] --> H
  end
```

## Life

| Moment | Picture | Length |
|---|---|---|
| Planted | Card lands, dust, sprouts spring up | 0.4 s |
| Grow | Trees duck, change size at the lowest point, spring up with leaves. Ripple from the back corner | 0.4 s each |
| Old age | Trees turn gray and crumble from the top, dust falls | 0.7 s |
| Killed by a tree | Roots creep from the killer, climb the victim, squeeze, it snaps | 0.8 s |
| Blight | Purple climbs from the ground, trees sag and melt | 0.6 s |
| Stump gone | Its roots pull in, it sinks | 0.4 s |
| Root network | Creeps from the tree outward while it is pointed at or wakes others, then pulls back from the tips | 0.4 s out, 0.3 s back |
| Breed | Parents lean together, pollen in both colors, a two-colored seed pops up and flies to the store | 0.9 s, next one 0.35 s later |

## Hybrids

A rule has four parts and the simulator takes each from either parent: **when**, **where** (reach), **whom** (filter and pick), **does**. Family tags come from either parent too. 71% of 2,200 simulated children mix both parents, 5% carry a mutation.

| Look | How it says it |
|---|---|
| Mixed cluster (Claude's pick) | Fixed places in the cell. Front, big: does. Left: when. Right: where. Back: whom. Color: family |
| Graft | Crown of the parent that gave does, on the trunk and low branches of the parent that gave when, gold tape at the joint |
| Rule badges | Trees of the does parent, and a plate at the foot with when, where and does as icons |

- A dropdown switches the look. Cards always show all four parts with the parent that gave each. A mutated part has a white spark.
- If both parents have the same part, the look credits the parent that is not already shown by "does".
- A child whose parts all come from one parent is that parent's kind. It looks and is named that way.

## Cards and points

- Approved rules (seed energy, 2026-12-17): three fresh cards each turn, no refill, first planting free, then 1, 2, 3 seeds. Children go to the store, never onto the board. Seeds never expire. One turn is one year here.
- Trees breed on the board (FBG-14): two touching trees, both older than half their life (4 of 8), then three years of rest. Linden breeds on its own rule.
- Payment takes the oldest seeds. Seeds about to be spent are marked before planting. A pin on a seed keeps it.
- Switch **Cards / All trees**. All trees is the free picker of today, for testing.
- Big card for the chosen or pointed tree: title tab, tiny looping demo made from the real rule, four parts, one short line.
- Plates: year, score, best move.

## Juice

Card lifts under the pointer, can be thrown or dragged, lands with dust and thump. Hand is dealt one by one. Seed flies to its place in the store. Score rolls up. All use the page speed and are off with reduced motion.

## Approaches

| Approach | Trade-off | Result |
|---|---|---|
| A. Grow the current page, new parts in their own files | Real rules, nine looks and checks stay | **Picked** |
| B. New page for the interface | Free layout, but a second board to keep true | No |
| C. Motion Canvas scenes for the motion | Nice authoring, but no play inside a scene. The page keeps using its easings | No |

## Calls made by Claude

| Topic | Call |
|---|---|
| First board | Its points stay the same, so the +1,353 example still holds. Its two color crosses stay |
| Start store | Two real hybrids, so the looks can be seen at once |
| Q, W, E | Cards. 1 to 9 stay with the score looks |
| "Whom" | Added as a fourth part, because it is inherited apart from "where" |
| Breeding age | Half of life, as in the presets |
| Look at rest | No idle motion. The page draws only when something changes |
