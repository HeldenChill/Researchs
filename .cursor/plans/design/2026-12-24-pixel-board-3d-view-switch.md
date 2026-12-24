# Pixel board: Flat and 3D view switch

Date: 2026-12-24. Status: **built and merged to main 2026-12-25.** Owner: "3D is good. Keep it".

## Why

The 3D spike (`breach-trees-3d.html`) shows the pixel board as turnable three.js land and trees. The owner wants to keep comparing it with the flat board, in the one page already in use.

## Goals

- `breach-trees.html` gets a view choice. Flat is what loads, and looks exactly as before.
- Switching changes only the picture. Board, cards, score, year and Undo history stay.
- 3D is built only when chosen.

## Not doing

- Turn polish: arrow keys after a turn, jagged tile lines, touch tuning, trees closer to the flat art.
- 3D cards, numbers or effects.
- Remembering the chosen view.
- New trees, rules or scoring.

## Constraints

- One offline HTML file, no new dependency.
- No new row in the side panel. The spike added one, and it pushed the panel over a board cell on narrow screens: cell 6 at 800 px wide, cell 0 on a phone. `cards-check.mjs` fails on the spike page for this reason.
- The project CPU budget: one browser check at a time.

## Approaches

| Approach | Gets | Costs |
|---|---|---|
| **View switch (picked by the owner)** | Keep comparing, flat board untouched | Every new tree or effect is made twice |
| 3D replaces flat | One board to maintain | Needs turn polish first, flat board is gone |
| Polish the spike only | Main page untouched | Two pages drift apart |

## Views

```mermaid
stateDiagram-v2
  [*] --> Flat
  Flat --> ThreeD : choose 3D
  ThreeD --> Flat : choose Flat
  ThreeD --> ThreeDFlat : choose 3D flat
  ThreeDFlat --> ThreeD : choose 3D
  ThreeDFlat --> Flat : choose Flat
  Flat --> ThreeDFlat : choose 3D flat
```

## Calls made for the owner, change any

- One dropdown, three choices: **Flat**, **3D**, **3D flat** (3D board with the flat trees).
- It sits in the row of **Cards | All trees**, the only place with room at every window size.
- One turn button, **↺** (first view). The spike's ⟲ ⟳ buttons do not fit in that row. Drag, `Z`, `X` and `R` stay.
- Switching while a move is being told ends the telling, as a tap does. **Replay** shows it in the new view.
- Without WebGL the page stays flat, the 3D choices grey out and one line says why.
- The spike page and its entry file are removed once the switch passes.
- The page grows from about 124 KB to about 670 KB, because three.js is inside.

## Left to the builder

Names inside the modules and test helpers.
