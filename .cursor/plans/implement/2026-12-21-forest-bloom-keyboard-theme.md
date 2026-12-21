# Forest_Bloom Keyboard Theme Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a "keyboard" section to the grid merge study where keycaps are trees, switches are soil, a scripted chain auto-plays, and a real key press inspects that key.

**Architecture:** Pure model in `src/keyboard-model.mjs` (layout, adjacency, chain schedule, spring height), unit-tested with `node --test`. Rendering and input in `src/grid-motion.js`, reusing its SVG helpers and `player()` loop. Page built by `npm run grid`.

**Tech Stack:** Plain JS, SVG strings, esbuild bundle via `build.mjs`, Node 24 `node:test`.

**Spec:** `.cursor/plans/design/2026-12-21-forest-bloom-keyboard-theme.md`

## Global Constraints

- Working dir: `prototypes/forestbloom-explainer`. HTML source: `docs/explorations/forest-bloom-word-game/grid-merge-study.html` (edit the source, then rebuild).
- Data labelled on page: "Example values, not simulation output."
- No new dependencies.
- Respect `prefers-reduced-motion` (existing `reduced`): no autoplay when set.
- Key input never calls `preventDefault` except for layout letter keys, and never acts when Ctrl, Meta or Alt is held or focus is in `input`, `select`, `textarea` or `button`.
- Section id `keyboard`, placed after `#anchors`; nav gains a "Keyboard" link.
- Do not commit unless owner says so (project rule); commit steps below are OWNER GO.

## Review Focus

1. Browser shortcuts (Ctrl+R, Ctrl+F, Tab, Space) still work: guarded in Task 3 test `ignores modifiers and non-layout keys`.
2. Pressing a key with no tree (empty switch) still shows soil info, not an error: Task 1 test `empty key inspect`.
3. Holding a key (auto-repeat) does not re-trigger the dip animation: Task 3 handler ignores `e.repeat`; runtime checklist.
4. Spring never goes below 0 or above 1 when spent exceeds stored: Task 1 test `spring clamps`.
5. Chain with a cycle of neighbours terminates: Task 1 test `chain visits each tree once`.

---

### Task 1: Keyboard model

**Files:**
- Create: `src/keyboard-model.mjs`
- Test: `test/keyboard-model.test.mjs`

**Interfaces:**
- Produces:
  - `ROWS: string[][]` = `[['KeyQ'..'KeyP'], ['KeyA'..'Semicolon'], ['KeyZ'..'Slash']]` (10 codes each).
  - `cellOf(code: string) -> {row:number, col:number} | null`
  - `neighbours(code: string) -> string[]` staggered: `(r,c±1)`, `(r-1,c)`, `(r-1,c+1)`, `(r+1,c-1)`, `(r+1,c)`, in-bounds only.
  - `TREES: Record<code, {species:string, words:string[], points:number, life:number, potential:number, recovery:number}>` — 9 hand-written trees; `potential` in 0..1, `recovery` per beat.
  - `SOIL: Record<code, {potential:number, recovery:number}>` for every layout code (trees copy theirs; empty keys get example values).
  - `chainSchedule(start: string) -> {code:string, beat:number, from:string|null}[]` BFS over neighbours that have trees; each tree once.
  - `springHeight(potential:number, spent:number, recovery:number, beatsSince:number) -> number` = `clamp(potential - spent + recovery*beatsSince, 0, potential)`.
  - `inspect(code: string) -> {code, label, tree: TREES entry | null, soil: SOIL entry} | null`

- [ ] **Step 1: Write failing tests** in `test/keyboard-model.test.mjs`:
  - `cellOf('KeyQ')` deep-equals `{row:0,col:0}`; `cellOf('Slash')` `{row:2,col:9}`; `cellOf('Space')` is `null`.
  - `neighbours('KeyS')` sorted deep-equals `['KeyA','KeyD','KeyE','KeyW','KeyX','KeyZ'].sort()`. Reasoning: S=(1,1): row ±1 → A,D; up (0,1)=W, (0,2)=E; down (2,0)=Z, (2,1)=X.
  - `neighbours('KeyQ')` sorted = `['KeyA','KeyW']` (top-left corner: no row above, down (1,-1) out, (1,0)=A).
  - `chain visits each tree once`: for a start in TREES, codes in result are unique, every `from` is an earlier code, beats non-decreasing, first entry `{beat:0, from:null}`.
  - `spring clamps`: `springHeight(.6,.9,0,0)===0`; `springHeight(.6,.2,.1,10)===.6`; `springHeight(.6,.4,.05,2)` ≈ `.3` (`.6-.4+.1`).
  - `empty key inspect`: pick a layout code not in TREES; `inspect(code).tree===null` and `.soil` defined. `inspect('Space')===null`.
- [ ] **Step 2: Run** `node --test test/` → FAIL (module missing).
- [ ] **Step 3: Implement** `src/keyboard-model.mjs` per Interfaces. `label` = printed key char (`Semicolon`→`;`, `Slash`→`/`, `KeyX`→`X`). Ensure TREES form at least one chain of length ≥5 from `KeyS`.
- [ ] **Step 4: Run** `node --test test/` → all PASS.
- [ ] **Step 5 (OWNER GO): Commit** `feat(forest-bloom): keyboard theme model`.

### Task 2: Keyboard section render and autoplay

**Files:**
- Modify: `docs/explorations/forest-bloom-word-game/grid-merge-study.html` (nav link; new `<section id="keyboard">` after `#anchors` with `<svg id="board" viewBox="0 0 900 330">`, `<aside id="keyinfo" aria-live="polite">`, play button `id="playKeys"`, range `id="keysTime"`, note line with the example-values label; CSS for two-column layout, one column under 760px).
- Modify: `src/grid-motion.js` (import model; add `keyboard(t)`; register `player('playKeys','keysTime',keyboard,1000,6000,speed,[])`).

**Interfaces:**
- Consumes: Task 1 exports; existing `group, rect, dot, line, label, ease, ramp, arch, player, speed`.
- Produces: `keyboard(t:number)` paints `#board`; `drawKey(code, press:number, glow:number) -> string` (press 0..1 cap travel); `showInfo(code)` fills `#keyinfo`.

Visual rules (from spec mapping):
- Key pitch 84, stagger offsets row 1 by 21, row 2 by 42.
- Switch: stem rect under cap; visible stem height = `springHeight(...)` × 22 px; colour shifts from soil brown `#7a5534` (rich) to pale `#c8b9a3` (worn).
- Cap: tree keys coloured by species, legend = first word; empty keys show bare switch, no cap.
- Press: cap translateY = `press*` (stem height); bottoming out (spring < .15) draws a hard dark rim.
- Chain: at each schedule beat, cap dips (arch over .35 beat), trace line from `from` to `code` lights (orange), points chip rides the trace.
- After the chain, springs recover by `recovery` per beat for the remaining time.

- [ ] **Step 1:** Add HTML section and CSS. `npm run grid` → writes file, no build error.
- [ ] **Step 2:** Implement `drawKey`, `keyboard(t)`, player registration. Rebuild.
- [ ] **Step 3: Verify** headless screenshot (Chrome `--headless=new --screenshot`, served via local `python -m http.server`): 30 keys visible, ≥9 caps, stems of different heights; second shot at `#keysTime` mid-chain shows lit traces. Record PASS/PENDING per item.
- [ ] **Step 4 (OWNER GO): Commit** `feat(forest-bloom): keyboard section render`.

### Task 3: Inspect by key press

**Files:**
- Modify: `src/grid-motion.js`
- Create: `src/keyboard-input.mjs`; Test: `test/keyboard-input.test.mjs`

**Interfaces:**
- Produces: `inspectCode(e: {code, key, ctrlKey, metaKey, altKey, repeat, target:{tagName}}) -> string | null` — returns layout code to inspect or null.

- [ ] **Step 1: Write failing tests** `ignores modifiers and non-layout keys`: `{code:'KeyS'}` (other fields falsy, tagName 'BODY') → `'KeyS'`; with `ctrlKey:true` → null; `metaKey` → null; `altKey` → null; `code:'Space'` → null; `code:'Tab'` → null; `repeat:true` → null; tagName `'INPUT'`, `'SELECT'`, `'TEXTAREA'`, `'BUTTON'` → null.
- [ ] **Step 2: Run** `node --test test/` → new tests FAIL.
- [ ] **Step 3: Implement** `inspectCode`. In `grid-motion.js`: `document.addEventListener('keydown', ...)` → if code, `preventDefault()`, `showInfo(code)`, dip that cap for 180 ms (keyup releases); mouse click on a key group does the same. Panel shows: key label, species, words, points, life; soil Potential bar, recovery/beat; empty key: "No tree. Soil recharging."
- [ ] **Step 4: Run** `node --test test/` → all PASS; `npm run grid` OK.
- [ ] **Step 5: Runtime checklist** (tick only when observed, else PENDING + reason):
  - [ ] Press S: cap dips, panel shows S tree.
  - [ ] Hold S: dips once, no flicker.
  - [ ] Ctrl+F opens browser find; Tab moves focus.
  - [ ] Press empty key: soil-only panel.
  - [ ] Reduced-motion on: no autoplay; inspect still works.
  - [ ] Width 600px: board then panel stacked, nothing clipped.
- [ ] **Step 6 (OWNER GO): Commit** `feat(forest-bloom): keyboard inspect input`.
