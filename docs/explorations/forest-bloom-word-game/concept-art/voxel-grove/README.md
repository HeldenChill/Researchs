# Forest Bloom · Voxel grove

Open [index.html](index.html) offline. Select a species below the viewer, or choose two parents to combine. Drag to rotate. Use Growth to inspect six stages. Save GLB exports the displayed tree at the selected stage, without a display tile.

[Originals](roster.png) · [Example crosses](inheritance.png) · [Island view](island.png) · [Editable trees](grove.blend) · [Editable island](island.blend)

## Visual proposal

The 11 originals follow the [reaction roster](../../../../../prototypes/forestbloom-sim/src/presets.js) and [theory vocabulary](../../12-vocabulary-grammar.md). Hazel and the soil examples remain experiments.

| Tree | Identifying feature | Role |
|---|---|---|
| Oak | Wide green boughs and solid dome | Scores broadleaf neighbors |
| Birch | White striped stem and tilted yellow spray | Boosts neighboring multipliers |
| Aspen | Exposed root cross and narrow lime column | Wakes a connected root network |
| Linden | Paired peach buds forming a heart | Creates a child with a neighbor |
| Rowan | Low fork and scarlet clusters | Clears snags on death events |
| Willow | Matching turquoise curtains | Shortens timers |
| Strangler Fig | Root arch with violet overhang | Scores the age of a removed broadleaf |
| Yew | Dark skirt with a stepped spire | Scores each season from age four |
| Alder | Copper roots and rising terraces | Cultivates soil |
| Elder | Low candelabra with cream tips | Wakes neighbors when a snag clears |
| Hawthorn | Thorn tips above red arms | Scores on activation |

## Inheritance

The first parent contributes 12 lower cubes. The second supplies the top eight. Its first cube meets the centered top of the trunk assembly. Swapping parent order makes a second silhouette for every pair. Color comes from the same parent as each cube. These are art proposals independent of the simulator's rule inheritance, tags and mutation.

Following the Unity prototype's cube counts, the six stages use 1, 2, 4, 8, 12 and 20 cubes. The crown appears only at 20. Early growth can hide the second parent and some trunks resemble stumps. Test that distinction before tying these visuals to live gameplay. At 0.12 cell per cube, every shape remains inside its cell at any yaw. The catalog uses enlarged models for comparison. The island uses gameplay scale.

## Files and verification

The models folder contains 11 originals and three crosses. Each GLB contains one static mesh with vertex colors, a ground-level pivot and Y up. The Blender scenes keep cubes separate and bevel the edges. The GLBs use flat faces. For Unity, the material must display vertex colors. No FlatKit import or runtime binding has been tested.

In the research repository, run `node build.mjs` from this directory. It checks roster membership, face connectivity, footprint, unique coordinates and full silhouettes, then writes the GLBs and studio.json. With Blender 5.2, run `blender --background --factory-startup --python studio.py` and repeat with `island.py`. The island script uses the adjacent Ember Tide environment builder. The browser preview and its GLB export work without those build dependencies.
