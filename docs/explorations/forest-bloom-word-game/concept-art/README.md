# Forest Bloom · Ember Tide

**Art direction reopened · 2026-12-19.** The owner found the current concept unsatisfactory. These studies are archived for comparison. The reason remains open. Start with the [session review](../../../../memory/2026-12-19-forest-bloom-art-direction-session.md) before drawing another tree or expanding the roster.

| Study | Close-up | On the board |
|---|---|---|
| 20-cube roster | [11 species and their crosses](voxel-grove/index.html) | [Populated island](voxel-grove/island.png) |
| Yew with 6,578 voxels | [Detailed model](voxel-grove-hd/yew/Yew.png) | [Detailed Yew in play](voxel-grove-hd/yew/board.png) |
| Yew with 440 voxels | [Simplified model](voxel-grove-mid/yew/Yew.png) | [Simplified Yew in play](voxel-grove-mid/yew/board.png) |

[Open both views of the last trial](voxel-grove-mid/yew/preview.html) if chat previews fail.

The owner singled out [Ember Tide](ember-tide.png) as a preferred visual reference on 2026-12-19. The image is a mood study. Board dimensions, lighting during play and any gameplay role for the campfire remain open.

![A flowering pine between its parents on a small island lit by a campfire. Mint surf outlines the stepped coast against deep blue water.](ember-tide.png)

## Original hypotheses for the 3D study

- Keep open water around the whole island. Follow square cell edges with soft corners along the shoreline.
- Preserve the cool blue water, mint surf, dark faceted foliage and small pool of amber light. Test the project's FlatKit materials under this lighting.
- Show breeding through recognizable parts. The young tree inherits the pine's tiered crown and the broadleaf's peach blossoms.
- Keep one tree per square planting cell. Try subtle grass variation at rest and clearer cell edges during placement. Check visibility on a crowded board.

The [earlier gallery](flatkit-islands/index.html) includes an [editable 12 × 12 Blender study](flatkit-islands/F-crosspollination.blend) for spacing.

## Populated island study

[Concept painting](ember-tide-grove.png) · [Measured render](ember-tide-12x12.png) · [Blender scene](ember-tide-12x12.blend) · [Build script](build_ember_tide.py)

The painting explores the mood and tree families. Its grid is approximate. The editable Blender scene uses a 12 × 12 footprint with 100 land cells and 44 water cells. The stepped coastline is one layout proposal. The scene places 32 trees and 12 sprouts in distinct cells. The campfire serves as a light source. No simulation rules changed.

![Ember Tide with a fruiting pine to the left, a flowering pine in front and a flowering willow to the right.](ember-tide-12x12.png)

Each tree has a parent object with separate trunk, foliage and ornament meshes. The flowering pine and flowering willow repeat the broadleaf's peach flowers. The fruiting pine borrows golden fruit from the drooping tree. Blender materials approximate the intended shading. Unity FlatKit validation remains open.

<details><summary>Built-in ImageGen prompt for the populated concept</summary>

Reference image [Ember Tide](ember-tide.png)

Use case: stylized-concept. Image 1 is the chosen Forest Bloom art direction. Make a single new landscape 3:2 polished game render showing the SAME world at a later stage, zoom out to a bigger, populated island in play. Maintain the exact restrained deep petrol blue water, sparse specks of blue light, soft luminous mint shoreline with tiny ripple arcs, lush teal and green grass, faceted shadowed pine tree shapes, little amber campfire on crossed logs in a warm clearing, smooth soft pools of light, peach flowers. Mimic the reference's clean, softly lit cel-shaded 3D meshes, cozy stillness. No new art style.
Key change: this is a very legible SQUARE GRID game island. Expand from the tiny island to a twelve by twelve square lattice with water taking out stepped bites from the corners. Show every land plot as a square patch of grass with narrow, clearly readable, continuous darker green seams running vertically and horizontally across the whole island even under trees. One uninterrupted ground level, slight tonal variation. Each coast step exactly one cell wide with softly rounded corners. Irregular island silhouette. View from higher above than reference, orthographic facing straight along grid axes, top edge running horizontally, no perspective. Whole island comfortably inside frame with deep ocean on every side. Increase island size to 76 percent of canvas width. 
A planted forest of roughly 32 small trees in asymmetric groups with gaps of empty cells and clearings. One trunk per occupied tile, standing at tile center; most crowns one tile wide. Scatter just a few very small two-leaf sprouts. One little campfire at center, clear space around it. Distinct recognizable family groups. Center front close to fire: keep the parent's dark plain tiered pine, the smaller hybrid tiered pine bearing the peach five-petal blossoms, and the round green broadleaf bearing those same peach flowers, as in reference. Left grove has a drooping willow with hanging golden pear-shaped fruit and its hybrid fruit-bearing dark conifer, with matching gold pears. Right grove features blue-green willows, one hybrid willow with the pink flowers. Some unadorned deep green trees at rear. Keep emphasis on simple graphic silhouettes, restrained color accents visible even at gameplay scale. No writing, icons, UI, buildings, people, animals, paths, stars in sky, or frame. No horizon.

</details>
