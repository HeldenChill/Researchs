---
name: lonely-coast-session
description: Lonely Coast handoff. Endless procedural coast with giant ruined bridges, version 1 plus lighting rework, owner not satisfied with the look, deep visual research next.
metadata:
  type: project
---

# Lonely Coast: procedural world session (2026-12-22 to 2026-12-23)

**Resume here.** Version 1 and a five-step lighting rework are built and committed on branch `feat/lonely-coast`. Not pushed or merged. After seeing the new lighting the owner said "not so good but left it be like that, we will research deeply later". Keep the build as it is. **Next: deep visual research in a new session, before any more shader tuning.**

[Hub](../docs/explorations/lonely-coast/README.md) · [Design](../.cursor/plans/design/2026-12-22-lonely-coast.md) · [Plan](../.cursor/plans/implement/2026-12-22-lonely-coast.md) · [Lighting research and result](../docs/explorations/lonely-coast/lighting-research.md) · Playbook v3.46

**See it:** in `prototypes/lonely-coast`, run `npm run dev -- --port 5190`, open `http://localhost:5190/?seed=1`. Click, WASD, mouse, Shift. Backquote opens the test panel.

## What the owner said

| When | Words or decision |
|---|---|
| Goal | Explore how to generate a "reasonable, beautiful map": walked-through 3D world, can be endless, "big enormous old structure", "make me feel lonely and small" |
| Look reference | An AI-made Instagram reel, linked in the design. It shows a mood; no consistent 3D world exists behind it |
| View | First person |
| Method | Approach A, giants first. Design and plan approved, built inline |
| After version 1 | "lighting is wrong, shader is wrong too. Research about them" |
| After the research note | Approved all five steps, sun on the land side |
| After the rework | "not so good but left it be like that, we will research deeply later" |

The owner has **not** said what is still wrong, and has not answered whether the world feels lonely and small. Both stay open.

## What exists

- Endless coast along x, sea toward +z, ridge toward -z. Cells of 3000 m, at most one bridge in each, 70% chance. Same seed, same world.
- Order: place giant, shape land around it, build the whole bridge, break it, scatter plants. World and player code never touches Three.js.
- Rendering: one HDR image, tone mapped once. `render/air.ts` holds the sun direction, sky and haze used by everything. `SunLight` from Three.js gives two blended shadow maps to 1400 m. `GTAOPass` gives contact shading within 200 m.
- All tuning numbers for world, light and haze are in `src/config.ts`. Surface colours are in the `render/` files.
- 60 of 60 tests pass. About 180 fps at 1080p on an RTX 3070.

## Start of the next session

1. Ask the owner to point at what looks wrong, with screenshots of the current build beside the reference. Do not guess again.
2. Research the whole look, not only light: what makes the reference read as large, old and quiet.
3. Test directions on one fixed view before touching the endless world.

Assistant's guesses at the weak points, **not confirmed by the owner**:

- Bare ground between grass tufts is one flat colour; nearby grass reads as spikes.
- Trees and rocks are simple low-poly shapes beside detailed stone. The styles do not match.
- The ridge is a large smooth surface, now in shade, with little structure.
- Stone lacks large-scale wear: stains, missing blocks, plants growing from it.
- Sky, haze and sea are close in blue, so the picture has little depth of colour or focus.
- No mood was chosen: a clear midday sky may work against "lonely".

Options never compared: painted or stylised look instead of realistic; low sun or fog; captured textures or models (needs the owner's approval for assets); another renderer or Unity.

## Assistant's calls, open to change

Endless along one coast only. Bridges only. No map, story or sound. No collision with trees and rocks.

## Not verified

- Mouse look: the headless browser refuses mouse capture.
- The ten-minute walk and the feeling: owner only.
- The five lighting steps were built together. Only the start and the end were compared, so the effect of each step alone is unknown.
- No independent code review. The assistant reviewed its own work.

## Browser checks

The Chrome extension was not connected. `prototypes/lonely-coast/tools/view.mjs` drives a separate headless Chrome with a temporary profile. Development builds expose `window.lonely` (world, walker, input, stage), which can move the player, read pixels and switch lights off. Example at the top of the file.

General lessons from this session are in the [playbook, v3.46](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md#lonely-coast-2026-12-23).
