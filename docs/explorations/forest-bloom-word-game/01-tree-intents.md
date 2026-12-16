# 01. Tree intents

Plan Task 1. Tree ideas in play language only; words come in 02. Source for section 1: `G:/Unity/Project/Forest_Bloom/docs/ForestBloom-System-Spaces-And-Operators.md` sections 11, 12, 14, 16, 17 (read-only, Forest_Bloom `main` at `17245ad`).

## 1. What Forest_Bloom already has, and where it goes

Forest_Bloom's continuous simulation is not kept (FBG-2), but its ideas are the owner's. Each one becomes a tree intent, a word candidate for 02, an operator for 04, or is dropped.

| FB source | What it does today | Becomes | Reason |
|---|---|---|---|
| Water gene (EmitWater), founder Blue | Emits moisture for thirsty self and neighbours | **Tree intent:** Willow | Wet soil helps neighbours work faster: a clear neighbour effect |
| Heat gene (EmitHeat), founder Red | Heats cells near opposing factions | Dropped | Needs factions and opponents; a one-player forest has no enemy side |
| Toxin gene (EmitTox), founder Grass | Poisons soil near opponents | Dropped for now | Also opponent-based. Kept as an idea for a later "competitor" tree (real walnut poisons neighbours) if death combos need more sources |
| Detox gene (AbsorbTox), founder Purple | Removes toxin | Dropped | Only meaningful with a toxin field; snag clean-up takes the "clean up" role |
| Support gene (paid growth), founder Yellow | Pays to grow needy neighbours | **Tree intent:** Birch | A nurse tree that makes neighbours stronger: the multiplier role |
| Growth gene (own growth), stages Seedling to Harvestable | Own growth; reproduction needs growth 0.60 | **Word candidate:** a maturity gate (a tree's rule starts only after N seasons) | Gives young and old trees different roles; test in 02 if any tree needs it |
| Spore gene (EmitSpore), founder Purple | Readiness for births | **Tree intent:** Linden | The pollinator; breeding is FBG-3 |
| Transport gene (root transport) | Moves moisture and nutrient along open root bridges | **Tree intent:** Aspen | Roots link trees into a network: the relay role |
| Founder Green | Strong own growth, modest water | **Tree intent:** Oak | The plain feeder that turns neighbours into Vitality |
| Founder Grass | Toxin, no bridges, spreads | Dropped as a tree | It is a hazard, not a player tree. Hazards are out of scope (spec non-goals) |
| V coupling (14.1) | Safety spreads between root partners | Dropped | V is an internal axis; axes are not kept |
| C sharing (14.2) | High-capacity neighbour keeps another alive | Dropped | Merged into Birch's multiplier role |
| Paid support (14.3) | Donor funds neighbour growth | Birch (above) | Same as support gene |
| Root transport (14.4) | Soil moves between bridged pairs | Aspen (above) | Same as transport gene |
| Wilt death (5 steps of low C) | Death by starvation | Replaced by fixed lifespan (FBG-4) | One clear death rule the player can see |
| Mate search, 12 inheritance groups, mutation 0.05 | Child genome from parents | **Operator** for 04 | Breeding is an operator, not a word (project rule). The whole-group inheritance carries over as "each slot from one parent" |
| Birth needs an adjacent empty cell | Child placed on board | Changed | FBG-3: the seedling goes to the hand, not the board |

## 2. Six trees

| Tree | Role | What it does, in play language | What the player plans around | Life |
|---|---|---|---|---|
| **Oak** | Feeder | Every 2 seasons, gives Vitality for each broadleaf tree next to it | Surround it with broadleaf trees | Long |
| **Birch** | Multiplier | Makes the trees next to it give more (their Vitality is multiplied) | Put it in the middle of your feeders | Short (pioneer) |
| **Aspen** | Relay | When it fires, it sets off every tree joined to it by roots | Build a root line from Aspen through your best trees | Medium |
| **Linden** | Pollinator | Every 2 seasons, pairs with a flowering tree in range 2 and makes a seedling of the two | Keep a flowering partner near; choose which genes you want | Medium |
| **Rowan** | Decomposer | When a tree next to it dies, it clears the snag and turns it into Vitality | Plant it near short-lived trees so deaths pay | Long |
| **Willow** | Shaper | Trees next to it act faster: their timer drops by 1 season | Put it beside slow, strong trees (Oak) | Medium |

Main act per verb: `add` Oak, `boost` Birch, `activate` Aspen, `change` Linden (create seedling) and Rowan (remove snag), `modify` Willow. Breeding: Linden. Snag use: Rowan. No Combolands building name is used.

## 3. Combo web

```mermaid
flowchart LR
    Willow -->|faster timer| Oak
    Birch -->|multiplies| Oak
    Aspen -->|roots fire| Oak
    Aspen -->|roots fire| Linden
    Linden -->|seedling| Hand[Player hand]
    Hand -->|placed| Oak
    Birch -->|short life, dies| Rowan
    Oak -->|Vitality| Vit[Vitality]
    Rowan -->|snag cleared, Vitality| Vit
```

The intended first combo: Aspen fires Oak through roots, Birch multiplies Oak, Willow makes Oak fire more often, and Birch's short life feeds Rowan. A bred child of Oak and Linden could carry Oak's feeding with Linden's flowering tag.

## 4. Owner gate G1

Approve or change the six trees. The answer is recorded as FBG-8 in the README.
