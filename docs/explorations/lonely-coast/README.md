# Lonely Coast

Exploration of a reasonable, beautiful procedural world: an endless coast where giant ruined bridges should make the player feel lonely and small.

[Design](../../../.cursor/plans/design/2026-12-22-lonely-coast.md) · [Plan](../../../.cursor/plans/implement/2026-12-22-lonely-coast.md) · [Code](../../../prototypes/lonely-coast/)

![Start view, seed 1](spawn-seed-1.jpg)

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
| Automated tests | 54 of 54 pass |
| Frame rate, 1080p, RTX 3070 | 181 fps at the start and on a deck; 174 fps with fast movement, slowest frame 22 ms |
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
