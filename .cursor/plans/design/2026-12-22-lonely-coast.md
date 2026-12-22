# Lonely Coast: giants-first procedural world

**Status:** approved by owner 2026-12-22. Version 1 built 2026-12-23; look not accepted yet, research to follow.
**Tags:** [Owner] = the owner said or approved it. [Call] = Claude's choice, open to correction.

## Intent

- [Owner] Explore procedural generation of a reasonable, beautiful map for a walked-through 3D world that can be endless.
- [Owner] The world has enormous old structures. The scene should make the player feel **lonely and small**.
- [Owner] Seen in first person.
- [Owner] Look reference: [Instagram reel](https://www.instagram.com/reel/DdbCC7KG_Ac/), tagged as AI video. It is a look target only: no consistent 3D world exists behind it.

What repeats in the 12 still frames checked: a close flower meadow, ruins in the middle distance, giants faded by haze; bridges, aqueducts and columns rising from the sea; plants over pale stone; coast everywhere; few colours (blue, green, cream, small flower accents).

## Goals

1. **Beautiful:** the owner walks for ten minutes and feels small and alone.
2. **Reasonable:** every giant passes the sense checks below.
3. **Endless:** the coast continues without visible seams, and the same seed always gives the same world.

**Non-goals for version 1:** quests, enemies, people, items, saving, sound, terraces, cities, waterfalls, floating or hanging objects, caves, mobile, matching the video's detail.

**Anti-goals (failure even if it runs):** giants so frequent they become ordinary; scenery that cannot be reached; an attractive screenshot that feels dull to walk through.

## Approaches

| Way | Trade-off | Result |
|---|---|---|
| **A. Giants first:** place giants, shape land around them, add detail last | Controls views, scale and emptiness. Land can look staged | **Picked by owner** |
| B. Land first: make land, then find sites for giants | Most natural land. Good views happen by luck | Not picked |
| C. History first: simulate a civilization, then ruin it | Deepest sense. Most work, hard to make endless | Not picked. One idea borrowed: build whole, then break |

## World

[Call] The world is one coast, endless in **both directions along the shore**. Sea lies on one side. On the other, meadow rises to a ridge too steep to climb. Giants therefore sit in a line and stay reachable on foot. An endless plane of islands would need boats or many bridges, so it waits.

```text
   ridge, too steep to climb   /\/\/\/\/\/\/\/\/\/\/\/\
   meadow                      . . . . . . . . . . . .
   shore      headland ___                  ___ headland ____
                          \      bay       /
                           \______________/
   sea                    ==================   bridge crosses the bay
```

- Walking round the bay shows the bridge from the side for minutes. Crossing it is the shortcut.
- The shore route always exists, so a broken bridge never traps the player.

## Generation

```mermaid
flowchart TD
    S[Seed and cell number] --> G[1. Place giant: bay, headlands, bridge line]
    G --> L[2. Shape land: shore, headland rise, ridge]
    L --> N[3. Add small noise, faded out near bridge ends]
    N --> B[4. Build whole bridge: deck, piers, arches]
    B --> R[5. Break it: missing parapets, arches, spans]
    R --> D[6. Scatter grass, flowers, rocks, trees]
    G --> C[Sense checks]
    L --> C
    R --> C
```

Each cell depends only on the seed, its own number and its direct neighbours. The order in which the player visits cells cannot change the result.

### Starting values

All are [Call], kept in one config file for tuning.

| Value | Start | Reason |
|---|---|---|
| Cell length along shore | 3000 m | One possible giant per cell |
| Chance of a giant in a cell | 70% | Empty stretches keep giants rare |
| Bridge length | 900 to 1600 m | Minutes to cross |
| Deck height above sea | 90 to 140 m | Towers over a person |
| Deck width | 24 m | Wide and empty |
| Distance from headland to ridge foot | 400 to 700 m | Room to walk, still bounded |
| Eye height | 1.7 m | Honest human scale |
| Walk and run speed | 3 and 7 m/s | Distance is felt |
| View distance | about 5000 m | The next giant can show as a haze shape |

The starting cell always has a giant. The player starts in a meadow with that bridge in view.

## Sense checks

Automated tests over many seeds and cells:

1. Both bridge ends meet land, with no step the player cannot climb.
2. Every standing pier starts below the seabed or ground and reaches the deck.
3. No deck span floats: each keeps a standing pier or land at both ends.
4. The bridge crosses water for most of its length.
5. A walkable route follows the shore past every giant.
6. Each headland can be climbed on foot to the deck.
7. Terrain height and slope match on both sides of every cell border.
8. The same seed and cell give identical output in any visit order.

## Feeling small

| Tool | Use |
|---|---|
| Haze | Far giants fade to blue silhouettes |
| Known sizes | Grass, flowers and trees at real size beside huge piers |
| Emptiness | At most one giant per cell, with empty cells between some |
| Slow approach | Real walking speed, no map, no marker, no on-screen text while walking |
| Light | Low sun, long shadows near the player, glitter on the sea |

## Player and tools

- Mouse look, WASD, Shift to run. Gravity and ground following, including on the deck. No jump.
- Slopes above about 40 degrees block walking.
- Falling into the sea returns the player to the last safe ground.
- A hidden debug panel changes the seed, moves fast and jumps to the next giant. It is for testing and is off by default.

## Build notes

- [Call] New folder `prototypes/lonely-coast/`: Vite, TypeScript, Three.js and vitest, as in `prototypes/sandworm-driver-demo/`. No other new dependency.
- Generation code stays free of Three.js, so tests run without a browser. Rendering only reads its output.
- Land loads in chunks with coarser meshes far away. Rendering is shifted to stay near the origin, because large coordinates cause jitter on an endless walk.
- Repeated plants and stones use instancing.
- Target: 60 fps at 1080p on the owner's PC.
- Left to the builder: noise function, chunk sizes, shaders, exact arch shape, tuning within the config.

## Done when

1. Sense checks pass.
2. A walk across at least three cells shows no seam, hole or jitter.
3. **Owner gate:** the owner walks for about ten minutes and says whether it feels lonely and small.

A yes opens the next step: more giant types and ruins. A no means changing spacing, scale, haze or light before adding content.
