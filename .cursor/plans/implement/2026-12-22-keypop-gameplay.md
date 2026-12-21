# Keypop Gameplay Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Do not spawn subagents. Steps use checkbox syntax for tracking.

**Goal:** Open six scoring demonstrations from Gameplay in keycap-grid.html.
**Architecture:** Build deterministic steps from authored wave inputs. Render the current step from elapsed time so rotation, replay and pausing preserve results.
**Tech Stack:** Offline HTML, SVG, Motion Canvas easing, esbuild and Puppeteer.
**Spec:** [Approved design](../../../docs/superpowers/specs/2026-12-22-keypop-gameplay-design.md)

## Global Constraints

Keep the existing camera, navigation and scenarios. No simulator runs or new dependencies.

## Review Focus

Check replay after collection, leaving during a flight, pause during acceleration, small viewport controls and cleanup following death.

### Task 1. Resolution
- [x] In prototypes/keycap-flat/resolution-check.mjs assert six totals, parallel scoring and a single final payout.
- [x] Build src/resolution.mjs under the same folder. Export scenarios containing board, hand, steps and total. Verify via node prototypes/keycap-flat/resolution-check.mjs.

### Task 2. Interactive scene
- [x] Extend grid-check.mjs to open #gameplay, step all scenarios, replay, change tabs and check phone widths.
- [x] Connect grid-page.html and grid.js to src/gameplay.js. Draw motion from the same projection as Hybrids and cancel playback on exit.
- [x] Bundle via node build.mjs src/grid.js src/grid-page.html ../../docs/explorations/forest-bloom-word-game/keycap-grid.html from prototypes/keycap-flat. Run grid-check.mjs and inspect desktop and mobile screenshots.