---
name: forest-bloom-keypop-session
description: Forest_Bloom visual handoff for 2026-12-22. Keypop offline grid, hybrid marks, ability views, scoring and five switch colors.
metadata:
  type: project
---

# Forest_Bloom · Keypop · 2026-12-22

> **Later the same day:** the art direction moved to trees on dirt. Read the [grove handoff](2026-12-22-forest-bloom-grove-art-session.md) first. This note stays valid for scoring feedback. The Keypop work described here is now committed (`65466c6`, `ac5d810`), and the repository path is `D:/Projects/Research`. A fifth tab, Figures, was added and is uncommitted.

**Resume here for scoring feedback.** The owner reviewed the five-switch version, said “ok, it quite good now” and ended the session. Keep this baseline. No new feature, winning motion style or balance change was selected. Branch `research/game-product`. The work is uncommitted, including new source and test files. Check the working tree before editing.

**Fastest way to see it.** Open [Gameplay](../docs/explorations/forest-bloom-word-game/keycap-grid.html#gameplay) locally. The Windows URL is `file:///G:/Projects/Researchs/docs/explorations/forest-bloom-word-game/keycap-grid.html#gameplay`. Click **Five switches**. Leave **Skip setup** checked for quick comparisons. Press **1, 3, 6, 8** to replay the same example with different motion. Gameplay opens on Big combo with Slam selected. For a single hit choose **Multiplier** and play. Refresh an already open file after rebuilding.

## What the owner chose

- Continue the [keyboard exploration](2026-12-21-forest-bloom-keycap-art-direction-session.md) with simple cartoon keycaps and geometric symbols. A chain reaction can carry the theme on its own. Avoid ornate miniature forests, literal trees on every cap, and generated images for these comparisons. Give the owner working offline HTML to judge. Keep feedback brief. Use local browser checks when a browser connection stalls.
- Keep the 6×6 grid, bare switches in empty cells and no letters. The owner liked the new ten-profile board and asked to preserve it while adding decorations, hybrids, ability trials and gameplay in separate tabs. The earlier SA preference belongs to the prior 3D study. The current SVG grid starts on Bubble. No final profile was locked.
- The first ability trials compared A, C and A+C. The owner rejected the changed camera. Preserve the **Hybrids camera** across Abilities and Gameplay, including rotation. Current defaults are yaw −0.17 and pitch 0.94 radians. The current four views supersede the earlier 3D grid description.
- Use Balatro as a reference for the satisfaction of building a combo. The owner liked the revised numerals before liking the animation. Keep the lettering while testing movement. After the last iteration, the owner liked the result enough to pause here.

## Four views in one file

| Tab | What to preserve |
|---|---|
| [Keycaps](../docs/explorations/forest-bloom-word-game/keycap-grid.html#keycaps) | Ten profiles. Bubble, SA, Cherry, DSA, G20, Dot, Mochi, Pudding, Pixel, Hex. Four palettes, outline choices, faces, sparse or full board, rotation, sound and neighbor ripple. This ripple is a visual exercise. |
| [Hybrids](../docs/explorations/forest-bloom-word-game/keycap-grid.html#hybrids) | Pick and swap two parents. Pair, Badge or Split combines their marks. Raised, Print or Inset controls finish. Original, Soft, Ink or Off controls outlines. The decorated board starts with Birch × Aspen, Raised, Pair and Soft. |
| [Abilities](../docs/explorations/forest-bloom-word-game/keycap-grid.html#abilities) | Pulse for reach, Badges for ability beside identity, Map for comparison. Hold Space for a temporary map. Inspect a key for a sample rule. Keep identity, action, trigger and reach distinct. Hybrid samples illustrate a parent's rule. |
| [Gameplay](../docs/explorations/forest-bloom-word-game/keycap-grid.html#gameplay) | Snap from hand, activate in waves, earn, remove, clear, return scores, multiply and collect once. Play, pause, replay, step, scrub, 0.5× / 1× / 2×, acceleration, sound and reduced motion. Leaving pauses playback. |

The 11 proposed visual IDs are Oak heart, Birch star, Aspen bolt, Linden flower, Rowan moon, Willow drop, Fig gem, Yew triangle, Alder plus, Elder crown and Hawthorn spark. Ability symbols cover Vitality, Boost, Activate, Breed, Speed up, Remove and Soil. These examples do not define the full roster or inheritance rules.

## Scoring decisions and rejected trials

The [approved design](../docs/superpowers/specs/2026-12-22-keypop-gameplay-design.md) and [implementation plan](../.cursor/plans/implement/2026-12-22-keypop-gameplay.md) describe the first six examples. Subsequent owner feedback added a seventh and refined the presentation.

1. The small labels and weak combo finish were hard to feel. Keep custom outlined SVG numerals, mint gains, switch-colored factors, gold results, a distinct final hit and sound timed to contact. Independent keys can wake together. Stagger arrivals at one receiver so each addition reads. Values travel back along the activation chain. Credit the root once when it reaches Vitality.
2. Ten scoring trials led to **1 Slam, 3 Bolt, 6 Clash, 8 Comet**. Preserve these numbers and shortcuts. Bounce, Orbit, Coins, Stack, Pulse, Reels and the Original comparison were retired from Gameplay. The ten keycap profiles remain available.
3. The initial 1.76 s multiplier was too slow for repeated use. At 1× the first hit takes **560 ms**, later ones **420 ms**. Chain acceleration leaves these beats and the payout alone. The explicit speed control still applies.
4. Keep the cap seated. The owner rejected lifting every multiplying key, an equals label and a lingering equation. Show **1.5× 30** in that order. The switch lights, the factor snaps beside the value with a click and flash, the value stretches, and both merge into a single gold **45**. Attachment occurs at 21% of the beat and merge at 60%. Shake the board and numbers together briefly on merge. Keep controls still and soften repeat hits. Respect reduced motion.
5. The latest request strengthened local glow at attachment and merge. Switch type drives the light, factor, ribbon and panel color. Keep output legible without color. The owner wanted to see more than three multipliers. **Five switches** guarantees the sequence on demand. There is no random occurrence rate in the demo.

## Replay checks

| Example | Observable result |
|---|---|
| First points | 20 |
| Multiplier | 1.5× 30 becomes 45 |
| Branching | Two Oaks send 20 and 30 to Aspen. The switch turns 50 into 75. |
| Broken switch | Fig removes a young Oak, leaving a purple blighted switch. 30 points. |
| Cleanup | A gray broken switch is cleared to a reusable socket. 60 points. |
| Big combo | Four waves. 60 becomes 90, then 20 and 40 bring the payout to 150. |
| Five switches | Rose 1.5× 30 → 45, Sky 2× 20 → 40, Violet 2.5× 30 → 75, Mint 3× 30 → 90. All four return to Aspen for 250. Amber 4× 250 → **1,000**. |

**Scope.** Scripted triggers with calculated scores. Color names, factors, Birch powering switches, reach and example rules are demo choices. The Abilities Birch example still describes a 50% neighbor boost. The five-switch case deliberately exercises larger factors. The mapping of permanent soil and regional upgrades, real switch frequencies, official balance and final art remain open. See the [design and simulation handoff](2026-12-20-forest-bloom-dead-paths-session.md). No simulator or core vocabulary changes. No Pass 3 approved. For any future simulation work follow the [CPU budget](2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first). Stop on an owner heat warning.

## Source and verification

Edit [the prototype source](../prototypes/keycap-flat/src/) and regenerate the single HTML file. `grid-page.html` and `grid.js` own layout and navigation. `shapes.js`, `marks.js` and `abilities.js` own projection, symbols and inspection. `resolution.mjs` builds the event list and switch types. `gameplay.js` renders from time and handles controls. `score-fx.js`, `score-motions.js` and `score-audio.js` handle glyphs, effects and Web Audio. This page uses projected SVG and Motion Canvas easing. The separate 3D style board has a different entry point.

From the repository root in PowerShell, use the explicit grid arguments. The default build targets the other page.

```powershell
Push-Location -LiteralPath 'prototypes/keycap-flat'
node build.mjs src/grid.js src/grid-page.html ../../docs/explorations/forest-bloom-word-game/keycap-grid.html
node resolution-check.mjs
node grid-check.mjs $env:TEMP
Pop-Location
```

The last build and both checks passed. Browser coverage included seven totals across the four styles, distinct glows, four arrivals, one payout, shortcuts, replay, pause, scrub, tab exit, motion reduction, mute, touch and desktop/phone layouts. The resolution check also covers three multipliers in 1,400 ms. Screenshots went to the temporary folder. Automated audio checks cover triggering and mute. Subjective sound quality and player comprehension remain unmeasured.

**Next session.** Show the current interaction first and follow the owner's next question. A useful optional check is whether someone watching the board alone can identify the multiplying switch, the subtotal it changed and the final credit. [Playbook v3.45, section 4](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md#keypop-2026-12-22).
