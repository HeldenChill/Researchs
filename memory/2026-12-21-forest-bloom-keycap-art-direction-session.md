---
name: forest-bloom-keycap-art-direction-session
description: 2026-12-21 Forest_Bloom mechanical-keyboard art direction — keycap = tree, SA flat cel style picked, keycap grid page; owner likes direction, result "not good" yet
metadata:
  type: project
---

# Forest_Bloom keycap art direction (2026-12-21)

**Historical 3D study.** Resume with the [December 22 Keypop handoff](2026-12-22-forest-bloom-keypop-session.md). The same grid filename now opens the later SVG prototype. The decisions, artifacts and open questions below describe December 21. Branch `research/game-product`. Nothing committed at the time.

## Decisions by owner
| ID | Decision |
|---|---|
| KB-1 | Keyboard should carry game meaning, not only a reskin. |
| KB-2 | Real key press = inspect a cell (show info), not play. |
| KB-3 | Board is a grid (6×6 for now), not a keyboard layout. No letters on caps. |
| KB-4 | Style 1 (**SA profile, PBT, flat cel shading**) is best. Keycaps must be tall like SA/MT3. |
| KB-5 | Shading from a Flat Kit-like cel model, not CSS textures. |
| KB-6 | **Switch is not dirt.** Plain switch, no brown. Cell floor not brown either. |
| KB-7 | Light allowed where it fits: soil shown as per-cell warm backlight (brighter = richer). Proposal, owner said "not good" overall without naming the part. |

Keycap = tree (only on tree cells). Empty cells show a bare switch.

## Artifacts (all uncommitted)
| Path | What |
|---|---|
| `docs/explorations/forest-bloom-word-game/keycap-grid.html` | **Latest.** SA keycap grid: rails as cell bounds, hover frame, plain cream switches, caps on 9 tree cells, amber emissive backlight = soil, spring press + thock, side info panel. |
| `docs/explorations/forest-bloom-word-game/keyboard-3d-styles.html` | Style board: 12 styles (1 SA, 2 MT3, 10 Flat Kit-model variants: sunset hue shift, toon steps, low-poly facets, moonlit, candy, inked comic, desert gradient, pastel extra layer, jade, autumn). |
| `prototypes/keycap-flat/src/flat.js` | Own GLSL cel shader (cel single or steps, extra layer, height gradient, rim, flat specular, emit, opacity, wood stripes), ink outline (inverted hull), `capGeo` (ring-stack keycap with dish sph/cyl/deep/dome/flat, groups skirt/top). |
| `prototypes/keycap-flat/src/grid.js`, `grid-page.html` | Grid page source. |
| `prototypes/keycap-flat/src/main.js`, `page.html` | Style board source. |
| `prototypes/keycap-flat/build.mjs` | `node build.mjs [entry] [page] [out]`; esbuild from `forestbloom-explainer`, three 0.186 from `sandworm-driver-demo/node_modules`. |
| `.cursor/plans/design|implement/2026-12-21-forest-bloom-keyboard-theme.md` | Earlier 2D SVG keyboard section design + plan (superseded by 3D direction). |
| `prototypes/forestbloom-explainer/src/keyboard-model.mjs`, `keyboard-input.mjs`, `test/` (7 tests), keyboard section in `grid.html` → `grid-merge-study.html` | Earlier 2D version; owner called it ugly. Still in the merge study page. |
| `grid-merge-study.html` Anchors | Fixed clipped Contained/Continuous panels (`fit` scale .62). |

## Open next
- Find what "not good" means on the keycap grid: backlight colour, rails, camera, cap colours, or board material. Ask with screenshots side by side.
- Owner-chosen soil cue still open (backlight is proposal).
- Known minors: faint stripe artifacts at cap bases (outline hull through open cap bottom); soil glow mostly orange vs dark.
- Bundle 736 KB because flat.js re-exports all of three; import named classes to shrink.
- Flat Kit itself is a paid asset in `D:/UnityProject/ChocoBento/Assets/FlatKit`; we reimplemented the model, did not copy code.

Related: [[2026-12-19-forest-bloom-art-direction-session]], [[2026-12-20-forest-bloom-soil-simulation-session]].
