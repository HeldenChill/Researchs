# Grove demo scoring

Approved by the owner on 2026-12-24 ("approve"). Small change to the [grove demo](../../../docs/explorations/forest-bloom-word-game/grove-land.html), look **Simple trees**, switch **True to rules** on. Every other look and the switch in its off position stay as they are.

## Why

The owner asked: "add calculate scoring in it for me". The demo already shows what each tree reaches. It does not show what a planting or a year is worth.

## Goals

- Planting scores the chain it starts. **Next year** scores the timer trees and what the year's deaths wake.
- The number comes from the real simulator, with the approved "score flows back" method (Shape D, SF-6 to SF-8): value = (own points + what it absorbed) × own multiplier × number of wakers, split equally between the wakers. Trees nobody woke pay into the total.
- The player sees waves go out, numbers come back, and one total land.

## Not included

Seed costs, store cards, hands, year targets, sound, point preview before planting, any change to the simulator.

## Approaches

| Approach | Trade-off | Result |
|---|---|---|
| Run the simulator's wave engine inside the page | The board must be copied into a simulator state and back. Cannot drift from the game | **Picked** |
| Write the formula again in the page | Less copying, but drifts from the game | Rejected |
| Show one number when a tree is tapped | Smallest, but no chain and no total | Rejected |

## Flow

```mermaid
flowchart LR
  subgraph Now
    A1[Plant] --> B1[Show what Aspen reaches]
    C1[Next year] --> D1[Age and deaths by demo code]
  end
  subgraph Target
    A2[Plant] --> S[Copy board to simulator state]
    C2[Next year] --> S
    S --> R[Simulator runs the waves]
    R --> W[Copy board back]
    R --> V[Play waves, numbers, total]
  end
```

## Claude's calls, shown to the owner before approval

| Topic | Call |
|---|---|
| Dirt | dry ×1, good ×1.25, rich ×1.5. Same as 0, 1, 2 soil in the simulator at 0.25 each. Sample values |
| Alder | Adds 1 soil, so dry turns good and good turns rich. Past rich still counts and is said in the text |
| Lives | Demo samples: old at 6, dead at 8, a stump stands one year. One **Next year** is one timer step |
| Real effects | Fig kills, Rowan clears stumps, a young tree killed leaves a blight stump that spreads to touching trees with a shared tag. Blight stumps have their own color |
| Children | Counted as pairs in the text, as today. The store is not built |
| Tap | Only looks, never scores |
| Undo | Restores board, dirt and score |

## Known from a test run on a copy of the starting board

- 22 of 121 tree and cell choices score at planting, all beside the only Aspen. Best 1,353: Birch at cell 32, sum 541.25 × 2.5.
- Without replanting the forest dies out in about 7 years.

## Left to the builder

Number size, timing of the waves, where the total sits on narrow screens.
