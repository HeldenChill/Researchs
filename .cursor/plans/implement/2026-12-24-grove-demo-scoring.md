# Grove demo scoring Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Do not spawn subagents. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Planting and **Next year** in the grove demo score with the real simulator, and the player sees the waves, the numbers and the total.

**Architecture:** `scoring.js` copies the demo board into a simulator state, runs it, and returns steps: the fires and the board after each run. `score-play.js` turns the fires of one step into SVG for a given time. `grove.js` owns the score, plays the steps and makes each step's board the real one when its numbers land.

**Tech Stack:** three.js, esbuild, Puppeteer, existing `score-fx.js` lettering. No new dependency.

**Spec:** [.cursor/plans/design/2026-12-24-grove-demo-scoring.md](../design/2026-12-24-grove-demo-scoring.md)

## Flow

```mermaid
flowchart TD
  T[touch or year] --> F[finish what is still playing]
  F --> M[remember board, dirt, score]
  M --> E[scoring.js plant or year]
  E --> P[play step by step]
  P --> C[commit step board, add points]
  C -->|more steps| P
  C -->|last step| S[say what happened]
```

## Global Constraints

- No change in `prototypes/forestbloom-sim`. Shape D: `scoring: 'd'`, 0.25 per soil.
- Demo lives: old at 6, dead at 8, a stump stands one year. Breeding costs no life here.
- Everything only while `strict()` is true. The other looks and the switch in its off position keep their picture.
- [CPU budget](../../../memory/2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first): short checks only, no sweeps.
- Edit `src/`, never the built page. No commit unless the owner asks.

## Review Focus

1. A click, key or **Next year** while numbers still fly: the first action lands in full, then the second one runs.
2. **Undo** while numbers fly: back to the board, dirt and score before that action.
3. Reduced motion: result at once, same score.
4. Look, season or switch changed while numbers fly: no lost points, no error.
5. Phone width: score and numbers stay inside the window.

### Task 1: Simulator bridge

**Files:** Create `prototypes/keycap-flat/src/scoring.js`. Test `prototypes/keycap-flat/scoring-check.mjs`. Modify `prototypes/keycap-flat/src/true-rules.js`.

**Interfaces:**
- Board cell: `null`, `{dead:true,blight?,tags?}` or `{s,m,age,wait?}`. `soil`: 36 numbers, 0.25 multiplier each.
- `plant(board,soil,i,s,seed)` and `year(board,soil,seed)` return `{steps,gained,born}`.
- Step: `{fires,gained,board,soil}`. Fire: `{i,wave,base,own,value,by}`, `wave` from 0, `by` = indexes of its wakers in the same `fires`. `born`: pairs of cell indexes bred by Linden.

- [x] Write `scoring-check.mjs`: Birch at 32 on the start board gains 1353.125 in 2 waves; Aspen 14 dry and Oak 15 good, Birch planted at 20 gives Oak 35, total 52.5; inputs are not changed; 40 random boards equal the simulator's own `placeStep` and `endSeason` in points, trees, stumps and soil; Fig on a young Oak leaves a blight stump that is gone after the next year; Alder raises soil by 1 under touching trees.
- [x] Run `node scoring-check.mjs`, expect a missing module error.
- [x] Build `scoring.js`. A missing `wait` is derived from age: `every - age % every`.
- [x] In `true-rules.js` put points and years into `doing`, read from `rules`. Birch's `hit` also counts waking trees, because in Shape D their multiplier works on what comes back.
- [x] Run the check, expect OK.

### Task 2: Play and page

**Files:** Create `prototypes/keycap-flat/src/score-play.js`. Modify `src/grove.js`, `src/grove-page.html`. Test `grove-check.mjs`.

**Interfaces:**
- Consumes Task 1.
- `timeline(fires,lead)` returns `{out,back,land,end}` in ms. `frame(fires,times,t,pointOf,goal,size)` returns SVG text.
- In `grove.js`: `fed` (soil), `score`, `play(steps,done)`, `finish()`, `commit(step)`, `setDirt(next)`.
- Page: `#total` holds the score, `#pops` is the SVG layer.

- [x] Extend `grove-check.mjs`: planting beside Aspen shows the same total as `plant()` from Task 1; undo returns it to 0; a year equals `year()`; a tap keeps the score; score hidden with the switch off; with motion on, a second action during play keeps both gains and undo during play returns the first score; 390 px has no sideways scroll.
- [x] Run it against the old page, expect failure on `#total`.
- [x] Build the play layer, blight stump color, dirt repaint and texts.
- [x] Build the page with `node build.mjs src/grove.js src/grove-page.html ../../docs/explorations/forest-bloom-word-game/grove-land.html`, run both checks, expect OK.
- [x] Look at screenshots: wave out, numbers back, landing, year, blight stump, 390 px.
- [x] Compare the other looks and the switch off with the page before this change, pixel for pixel.

### Task 3: Notes

- [x] Add a scoring section to [the art session note](../../../memory/2026-12-24-forest-bloom-art-concepts-session.md) and correct its next steps.

## Rulings during the build

- Built on `main` without commits: the work needs the uncommitted art files. Review was a self-review, because project rules allow subagents only on request.
- Timers of the first board follow from each tree's age. The first **Next year** is worth 298, not about 390 as said before approval.
- Blight reaches touching trees with a shared tag in the same year as the kill, as in the simulator, so Fig often kills itself.
- Order in a year: timers score, trees age and die, then reactions to the deaths score.
