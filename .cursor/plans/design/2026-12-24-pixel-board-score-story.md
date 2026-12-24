# Pixel board: a score and a year you can follow

Approved by the owner on 2026-12-24 ("yes, approve"). Page: [breach-trees.html](../../../docs/explorations/forest-bloom-word-game/breach-trees.html). Design and steps in one file because the change is small.

## Why

The owner: "i do not understand anything when play" and "the score now doesn't visualize in a easy to understand way". In the grove demo 12 numbers appear at once, multipliers have no reason, and trees vanish with no cause.

## Goals

- One kind of tree pays at a time and a sum grows. The multiplier is built piece by piece, each piece with its reason. The last line stays on screen.
- Deaths are told one by one, with a line from killer to victim. Trees that die of old age are told together.
- A tap on the board skips the telling. Reduced motion shows the finished lines at once.

## Not included

Any change to rules, points, balance or the simulator. Preview of points before planting. A smaller starting board (next step, separate).

## Flow

```mermaid
flowchart LR
  subgraph Now
    A1[Plant or Next year] --> B1[Simulator] --> C1[All trees hop] --> D1[Board jumps to the result, no score]
  end
  subgraph Target
    A2[Plant or Next year] --> B2[Simulator] --> S[tally.js turns the result into beats]
    S --> W[Wake] --> P[Pay, one kind at a time] --> M[Multiplier, piece by piece] --> T[Total] --> K[Deaths with killer] --> E[New board]
  end
```

## Approaches

| Approach | Trade-off | Result |
|---|---|---|
| A. Count up by kind | Teaches what each kind does. Slower | **Picked** |
| B. Receipt list | Exact, but reading instead of feeling | Its lines stay on screen after A |
| C. Preview on free cells | Helps to choose, never says why | Later |

## Calls made by Claude

| Topic | Call |
|---|---|
| Rounding | Shown numbers are cut from the running sum, so they always add up to the shown total |
| Longer chains | Every tree that woke paying trees gets its own small count, the farthest first |
| Killer | Read from the simulator's log for removals, and from blighted stumps that touch and share a tag for blight |
| Points in "Fig killed Linden, +N" | The points of that kill only. They are already in the sum |

## Steps

1. Checks first: hand-worked sums and causes, then random boards (numbers add up, multiplier pieces add up, every lost tree has one cause).
2. `scoring.js`: add `parts` to each fire and `deaths` to each step. Existing fields stay.
3. `tally.js`: result to beats, no drawing.
4. `breach.js`, `breach-page.html`: play the beats, score, list of lines.
5. Browser check with motion on, off and on a phone. Look at pictures.

## Change after the owner played it

Owner: "not good, get feeling from keyboard". The order of the story, its numbers and the list stay as approved. The timing, movement and sound now follow the Keypop demo with its Slam style: trees pay one by one, the multiplier snaps on and smashes, and the payout flies into the score. What each moment does is in the [session note](../../../memory/2026-12-24-forest-bloom-art-concepts-session.md#keyboard-feel).

## Eight looks to compare

Owner: scoring must be seen, not read. Asked for a dropdown with 5 to 10 scoring animations, to test many times. This replaces the word list as the main telling. The list stays only as look 9 and for reduced motion. The looks and their shared clock are in the [session note](../../../memory/2026-12-24-forest-bloom-art-concepts-session.md#score-looks).

The owner then reported errors in the Rising tiles picture. They were fixed the same day and answered with "ok, good". No look is picked yet.
