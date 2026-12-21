# Forest_Bloom keyboard theme (short design)

Date: 2026-12-21. Status: approach 1 picked by owner; plan requested.

## Intent
Try a second way to express Forest_Bloom logic: a mechanical keyboard where each part carries game meaning. Not a reskin. Test whether the reading works before using real simulation data.

## Mapping (proposal, owner may correct)
| Keyboard part | Game meaning |
|---|---|
| Keycap (shape, colour, legend) | Tree: species, words, points |
| Switch spring height | Soil stored Potential |
| Press travel | Activation draws Potential; dry soil bottoms out |
| Actuation click | Trigger threshold passed |
| Plate traces | Adjacency / reach: who wakes whom |
| Per-key light | Points and multiplier travelling |
| Bare switch | Empty cell, soil can recharge |
| Stabilizer | Multi-cell tree (later, not v1) |

## Behaviour
- Small keyboard block (rows Q-P, A-;, Z-/ subset). Each key = cell.
- Scripted chain auto-plays on loop: caps dip, traces light, springs compress then slowly recover.
- Real key press (or mouse click) = inspect: on-screen cap dips, side panel shows tree words, points, lifespan, soil Potential, recovery.

## Approaches
1. **Picked.** New section in `grid-merge-study.html`, scripted example, reuse `grid-motion.js` helpers. Fast, comparable.
2. Driven by `forestbloom-sim` soil v1. True numbers but bundling and open soil rules (pass 5) tangle the demo. Later step if 1 reads well.
3. Standalone page. Duplicates helpers, loses comparison.

## Goals / non-goals / anti-goals
- Goal: a viewer can tell, from the board alone, which soil is rich vs worn and which tree woke which.
- Non-goal: real balance numbers, player play input, stabilizers.
- Anti-goal: keyboard pretty but meaning unreadable; key input stealing page keys (Space/Tab, browser shortcuts).

## Builder calls (mine)
- Section placed after Anchors, id `keyboard`.
- Scripted data: 8-10 trees, hand-written, labelled "example, not simulation output".
- Respect `prefers-reduced-motion`; play/pause control.
