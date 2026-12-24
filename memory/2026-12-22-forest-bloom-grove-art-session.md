---
name: forest-bloom-grove-art-session
description: Forest_Bloom art handoff for 2026-12-22 (second session). From keycap figures to trees on dirt, three game-inspired looks kept, three games added to Game Product.
metadata:
  type: project
---

# Forest_Bloom · Trees on dirt, three looks · 2026-12-22

> **Superseded 2026-12-24.** The Yggdrasil look became the owner's favorite and now carries the Simple trees look, on the same page. Resume from [Simple trees and True to rules](2026-12-24-forest-bloom-art-concepts-session.md). This work is now on `main` (`9dd37a4`).

The owner looked at the three looks and said "ok, let them be like current". Keep all three as built. The owner picked no winner, and did not take up the mix Claude proposed (Yggdrasil trees on Terra Nil dirt). Do not build the mix unless asked. Ask which look to continue with, or follow the owner's next question.

**See it.** Open [grove-land.html](../docs/explorations/forest-bloom-word-game/grove-land.html) or the private artifact https://claude.ai/artifact/8ozJ22yJqigi9KsKSLKnTN (slug `3f3f7e0b-3aea-41f8-ab9b-6686c80d4c6d`, version `1797907465-2f69` at session end). Use the switch at the top.

**State.** Branch `research/game-product`. Everything from this session is uncommitted. Commit only when the owner asks.

## How the direction moved

| Step | What was tried | Owner's answer |
|---|---|---|
| 1 | Critique of the Keypop caps. Something special was missing. | The missing thing is **shape**: real artisan keycaps carry a figure or a picture wrap. |
| 2 | **Figures** tab in [keycap-grid.html](../docs/explorations/forest-bloom-word-game/keycap-grid.html#figures): Wrap, Figure, Both. | Reconsidered. Wants **trees and dirt** again, as simple and clear as the keycaps, without figures. |
| 3 | [shape-trees.html](../docs/explorations/forest-bloom-word-game/shape-trees.html): one bold shape and one color per tree, dirt as separate buttons. | **Rejected.** "The tree's body is quite misalign." "I am not like your design." Asked for games that place trees in cells well, to study them. |
| 4 | Looked at reference games (screenshots, not played). | Likes **Dorfromantik**. Asked for the three best-looking games in Game Product first. |
| 5 | Dorfromantik look in a new artifact. | Asked for the other two games' looks in the same artifact. |
| 6 | Terra Nil and Yggdrasil added beside it. | "Ok, let them be like current." |

## The three looks

Same 6×6 square board, same 11 trees, same dirt map, so only the look changes. One cell is one grove: a big tree on the cell center with small trees of the same kind around it. The same tree next door fills the border and the groves join.

| | Dorfromantik | Terra Nil | Yggdrasil |
|---|---|---|---|
| Trees | Smooth crowns, dark base, light top | 340 small leaves per crown, 13 young trees | Lumpy crowns, ink outline, visible trunk, roots, branches |
| Dirt: dry, good, rich | Pale cracked, brown, dark with grass | Dead gray, brown soil, bright green | Orange, ochre, deep green with pen strokes |
| Land | Painted slab on a pastel background | Stepped edge, foam, water | Floating rock island, boulders, clouds |
| Claude's reading | Calmest. Dirt levels least clear. | Dirt easiest to read. Thick forest hides it. | Single trees easiest to tell apart |

Also there: Summer, Autumn, Winter, Dusk; Grove or One tree; From above; Undo; drag, wheel, pinch; arrow keys and Enter. Planted trees stay when the look changes.

The readings in the last row are Claude's opinion. No player test was done.

**Not in this study.** Breeding and hybrid looks, soil that changes during play, scoring, abilities. The dirt map is fixed sample data. No simulator, vocabulary or balance change. No hexagons: the game keeps its square grid.

## Source and checks

Edit `prototypes/keycap-flat/src/grove.js` and `grove-page.html`, then build from the repository root in PowerShell:

```powershell
Push-Location -LiteralPath 'prototypes/keycap-flat'
node build.mjs src/grove.js src/grove-page.html ../../docs/explorations/forest-bloom-word-game/grove-land.html
Pop-Location
```

- In `grove.js`: `styles` holds what separates the looks (young trees, reach, camera, colors). `dorf`, `terra`, `ygg` hold four seasons each. `treeGeometry` builds a tree; `leafy` adds leaves; `lumpy` adds lumps. `fields`, `steps`, `washes` paint the ground. `buildLand` makes the edge, water, island and clouds.
- `figures.js` (Figures tab), `trees.js` and `trees-page.html` (rejected shape trees) and `toy3d.js` (shared parts) also belong to this session.
- Checked in headless Chrome: planting, undo and keyboard in all three looks, look switching, no page errors, no sideways overflow at 390 px. Terra Nil and Yggdrasil were viewed in every season, One tree and From above; Dorfromantik in the same modes before the look switch was added. The capture scripts were temporary and are not in the repository.
- The Keypop page was rebuilt after `toy3d.js` was split out. `resolution-check.mjs` passes. `grid-check.mjs` failed now and then because it waited for an element that the previous tab already had; the wait is fixed and three runs passed.
- Drawing speed on the owner's PC, phone touch by hand, and sound are not measured.

## Other artifacts, all private

- Keypop with Figures: https://claude.ai/artifact/EttVJwaPeggLF8vo1rmkSe
- Shape trees (rejected, kept as a record): https://claude.ai/artifact/6K6m46a1k7FQoQtNLNRAJJ

## Game Product additions

Now 203 games (19 typical, 184 mixes) and 99 words.

- **Dorfromantik** (Puzzle + Builder) was already there. Dates and studio corrected, new word `tile placement`. Its old "analysis" video covered the board game, so The Escapist's review replaced it.
- **Terra Nil** (Strategy + Builder) is new, with `reverse city builder`.
- **Roots of Yggdrasil** (Roguelike + Builder) is new, with `drafting`.
- Sources are in [fact-check.md](../docs/game-product/fact-check.md). All videos were checked through YouTube oEmbed.
- Gates: check-index OK, poker tests 25/25, research smoke 64/64, game smoke 21/21. Count checks in `tools/smoke.html` were raised to match the new data.
- Strategy + Builder now has four games. The fourth card can hide behind the open info panel (known issue).

## Access notes

- Steam pages and its API do not open from this PC. GOG, itch, YouTube thumbnails and Wikipedia do.
- Yggdrasil's official screenshots are on its [itch page](https://mvchancey.itch.io/roots-of-yggdrasil-demo).

Related: [Keypop handoff](2026-12-22-forest-bloom-keypop-session.md) · [Game Product research](2026-12-21-game-product-research-session.md) · [design and simulation](2026-12-20-forest-bloom-dead-paths-session.md) · [Playbook v3.46](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md#grove-2026-12-22). For any simulation work follow the [CPU budget](2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first).
