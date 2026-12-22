# Lonely Coast: what is wrong with light and shaders

**Date:** 2026-12-23. **Status:** all five steps applied the same day, sun on the land side; see [Result](#result). Owner's verdict: "not so good", kept as is until deeper research. The findings below describe the version before the fix. The rendering code is in `prototypes/lonely-coast/src/render/`.

![Four live tests](lighting-tests.jpg)

Top left: current. Top right: sun switched off. Bottom left: sun 6, sky light 0.7. Bottom right: the same, with the sun moved to the land side. In the last test the painted sun was not moved.

## Current flow

```mermaid
flowchart LR
    SUN[Sun light] --> LAND[Land, bridge, plants]
    HEMI[Flat sky light, too strong] --> LAND
    LAND --> TONE[Tone mapping]
    TONE --> FOG[Fog, one fixed colour]
    FOG --> OUT[Screen]
    SKY[Sky, hand-picked screen colours] --> OUT
    SEA[Sea, hand-picked screen colours] --> OUT
```

Sky and sea skip the lights and the tone mapping, so the picture is made of two unrelated systems.

## Findings

| # | Problem | Evidence | Certainty |
|---|---|---|---|
| 1 | Sky light drowns the sun | Sun 3.3 to sky 2.2 is 1.5 to 1. Quilez suggests about 1.0 to 1.5 for sun and 0.2 for sky, at least 5 to 1. Grass changes only from 119,158,59 to 61,115,35 with the sun off | Measured |
| 2 | The sun is behind the bridge | At the start view the pier is 132,128,105 with or without the sun. With the sky light off it is 2,2,3 | Measured |
| 3 | Sky and sea ignore the lights | Both look unchanged when either light is switched off. Their shaders write screen colours directly | Measured and in code |
| 4 | Fog is wrong three ways | One colour in all directions; blended after tone mapping; land uses depth along the camera axis, sea uses true distance, so they disagree toward the screen edges | In code and in the Three.js source |
| 5 | Giants cast no far shadow | Shadows reach 100 m around the player. The sun stands 29 degrees high, so a 120 m bridge should throw a shadow of about 220 m. The sea receives none | In code; a live test with longer reach showed no visible change from the view tried |
| 6 | No bounce light or contact shading | Shaded walls are flat. No occlusion under arches, grass or trees | In code |
| 7 | Sun disc is too large | About 3.6 degrees wide; the real sun is about 0.5. A huge sun makes the world look small | Calculated from the shader |
| 8 | Grass is lit as flat ground | Blade normals all point up; no light through blades and only slight darkening at the root | In code |

## What the references say

- [Quilez, outdoor lighting](https://iquilezles.org/articles/outdoorslighting): three lights. A strong yellowish sun with shadows, a weak blue sky with occlusion, and a weak warm bounce from opposite the sun with occlusion. Surface colours stay near 0.2 or darker. All of it is computed in linear light, with display conversion last.
- [Quilez, fog](https://iquilezles.org/articles/fog/): fog turns from blue to yellow toward the sun, and gets denser near the ground.
- [Three.js cascaded shadows](https://threejs.org/docs/pages/CSM.html): several shadow maps, sharp near and coarse far. In the installed version, `setupMaterial` replaces `onBeforeCompile`, which the stone and plant shaders already use, so it cannot be added as is.
- [Unity-Grass](https://cainrademan.github.io/Unity-Grass/): blades darken toward the root and take the ground's normal with distance.
- The installed Three.js includes `Sky` with sun-lit clouds, `OutputPass` and `GTAOPass`. No new dependency is needed.

## Proposed target

```mermaid
flowchart LR
    AIR[One sun and one atmosphere] --> SKY[Sky]
    AIR --> LIGHTS[Sun, weak sky, warm bounce]
    AIR --> FOG[Fog by distance, height and sun angle]
    LIGHTS --> ALL[Land, bridge, plants, sea]
    SKY --> HDR[Linear HDR image]
    ALL --> FOG
    FOG --> HDR
    HDR --> OUT[Tone mapping once, then screen]
```

| Step | Change | Fixes |
|---|---|---|
| 1 | Draw everything to one linear HDR image; tone map once at the end | 3, 4 |
| 2 | One shared atmosphere function for sky, fog and sea reflection; small bright sun | 3, 4, 7 |
| 3 | Rebalance to sun, sky and bounce; darken surface colours; move the sun | 1, 2, 6 |
| 4 | Two shadow maps, near and far; the sea receives shadows | 5 |
| 5 | Contact shading; grass root darkening and light through blades | 6, 8 |

## Result

![Before, after, shore and shadow on the sea](lighting-after.jpg)

Top left: before. Top right: after, same view. Bottom left: from the shore. Bottom right: the bridge's shadow on the sea, seen from the deck.

| Step | What was done |
|---|---|
| 1 | One linear HDR image, tone mapped once at the end |
| 2 | `render/air.ts` holds the sun direction, sky colour and haze for the sky, land, plants and sea. The sun disc is close to its real size |
| 3 | Sun to sky is 5.9 to 1, plus a weak warm bounce. Darker surface colours. The sun is over the land, 37 degrees high |
| 4 | `SunLight` from the installed Three.js: two shadow maps that blend, reaching 1400 m. No custom shadow code. The sea receives them |
| 5 | Contact shading from `GTAOPass`, faded out between 60 and 200 m because far depth is too coarse; grass roots darkened and blades tilted; leaves pass light when the sun is behind them |

Measured at the start view: with the sun off, the lit side of the pier drops from 180,172,158 to 95,102,110; before, it did not change. The shaded side stays at 105,110,118. The shallows now follow the sun too. The painted sky does not: it is fixed to match this sun.

The steps were built together, not compared one by one as planned. Only the start and the end were compared.

Two traps in Three.js r186:

- `GTAOPass` crashes when given a depth texture in its constructor. Call `setGBuffer` afterward.
- With multisampling, a surface seen exactly edge-on is shaded outside its triangle, so its vertex colour goes below zero and draws a black dash. `centroid varying` fixes it.

## Sun position

The owner chose the land side on 2026-12-23. It lights the stone and matches the reference reel. The ridge falls into shade, and the glitter path leaves the start view.
