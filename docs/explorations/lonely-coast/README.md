# Lonely Coast

Exploration of a reasonable, beautiful procedural world: an endless coast where giant ruined bridges should make the player feel lonely and small.

[Design](../../../.cursor/plans/design/2026-12-22-lonely-coast.md) · [Plan](../../../.cursor/plans/implement/2026-12-22-lonely-coast.md) · [Light and shaders](lighting-research.md) · [Code](../../../prototypes/lonely-coast/)

![Start view, seed 1](spawn-seed-1.jpg)

**Status, 2026-12-23:** paused as is. The owner finds the look "not so good" after the lighting rework and wants deep visual research later. [Session handoff](../../../memory/2026-12-23-lonely-coast-session.md).

## Run

```powershell
cd prototypes/lonely-coast
npm install
npm run dev -- --port 5190
```

Open `http://localhost:5190/?seed=1`. Click, then WASD and mouse, Shift to run. The backquote key opens a test panel: seed, fast movement, next giant.

## Method

Giants first: place the bridge, shape land around it, build it whole, break it, then add plants. Sense checks run as tests.

## Observed on 2026-12-23

| Check | Result |
|---|---|
| Automated tests | 60 of 60 pass |
| Frame rate, 1080p, RTX 3070 | After the lighting fix: 180 fps at the start, 181 on a deck, 177 with fast movement over 800 m, slowest frame 19 ms |
| Walk | Script followed the shore through most of three cells, crossing the borders at 0, 3000 and 6000 m: always on the ground; screenshots show no seam |
| Whole bridge, 1521 m | Crossed end to end |
| Broken bridge | Fell from 112 m to the sea, returned to the deck edge's safe ground |
| Position -3,000,000 m | Draws without visible jitter |
| Mouse look | PENDING: the headless browser refuses mouse capture |
| Feels lonely and small | PENDING: owner's ten-minute walk |

## Lessons

- Known sizes create scale. Cut-stone courses and paving did more for "small" than extra height.
- A weak random hash gave giants in 60% of cells instead of 70%. Check frequencies, not only looks.
- Three.js shares a compiled shader between materials whose `onBeforeCompile` text matches. Set `customProgramCacheKey`.
- A hard minimum height makes flat plates. Use a soft floor.

## Known limits

- The player walks through trees and rocks.
- Up to 2 m of jagged deck edge can be stood on although the stone there is broken away.
- One giant type. No sound.
- Contact shading does not reach large spaces such as the underside of an arch.
