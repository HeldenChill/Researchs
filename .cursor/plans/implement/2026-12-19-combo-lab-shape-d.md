# Combo Lab Shape D Score Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The Combo Lab scores every reaction with shape D ("score flows back", SF-6 to SF-8) and shows the D total next to CS-1 and today's simulator total.

**Architecture:** A new flag `cfg.fireOnce` in the simulator's wave engine makes each tree fire at most once per run. The flag is off by default, so the simulator does not change. The lab turns it on, records each fire's wakers in the same wave (m = their count), and a pure function `scoreD` folds the values back from the last wave to the first. The page animates two phases: waves going out (each tree shows its multiplier) and score coming back (the last wave first).

**Tech Stack:** TypeScript + esbuild (`prototypes/forestbloom-explainer`), plain JS simulator with `node --test` (`prototypes/forestbloom-sim`).

**Spec:** `memory/2026-12-19-forest-bloom-score-formula-session.md` (SF-5 to SF-9, worked example). Tracker board: `docs/explorations/forest-bloom-word-game/soil-tracker.html`.

## Global Constraints

- Soil term unchanged: tree multiplier = 1 + boosts (Birch +0.5) + 0.25 × soil (`src/rules.js` `multiplier`). No soil properties, deposit, transfer or convert.
- SF-6: a tree woken by m trees in the same wave fires **once**, and its multiplier gets **× m**. Every convergence counts.
- SF-7 (V1): tree value = (own points + everything it absorbed) × its multiplier. The reaction's Vitality = the sum of the first-wave values.
- SF-8: a tree woken by m trees splits its value equally between them.
- Reactions: one planting = one reaction, and each season-end timer cause is its own reaction (the lab's existing split).
- With the flag off, the simulator is unchanged: all `forestbloom-sim` tests stay green, and no expected value changes.
- Owner answer (2026-12-19): D plays as the main animation. The summary line compares D, CS-1 and today.

## Review Focus

1. A tree that is woken again in a later wave (ping-pong) does not fire again. Pinned in Task 1 (`fire once ends ping-pong`).
2. A reaction whose planted tree never fires (Willow) still scores from the first-wave fires. Pinned in Task 3 (example board).
3. With no combo, D equals CS-1. The single Oak on a timer: 30 × 2 = 60 in both. Pinned in Task 3.
4. A first-wave fire from the timer queue has no wakers, so m = 1 and there is no split. Pinned in Task 2 (`root has no wakers`).
5. Known limit, not fixed: during the season run, `state.answered` is shared by every timer reaction, so a tree woken in timer reaction 1 cannot fire in timer reaction 2. Report the count of affected fires on the grown boards in Task 3 Step 4 for the owner.

## File map

| File | Change |
|---|---|
| `prototypes/forestbloom-sim/src/waves.js` | `listenersOf`: key = `${t.id}` when `state.cfg.fireOnce` |
| `prototypes/forestbloom-sim/test/waves.test.js` | 1 test |
| `prototypes/forestbloom-explainer/src/lab/scored.ts` | Create: `scoreD` |
| `prototypes/forestbloom-explainer/src/lab/engine.ts` | `newBoard(seed, once)`, `Fire.wakers/m/value/absorbed`, `Reaction.d`, `Script.d/cs1` |
| `prototypes/forestbloom-explainer/src/lab/check.ts` | D pins; old pins kept with `once = false` |
| `prototypes/forestbloom-explainer/src/lab/main.ts` | Two-phase animation, ledger columns, summary line |
| `docs/explorations/forest-bloom-word-game/ForestBloom-Combo-Lab.html` | Rebuilt by `npm run lab` |

```mermaid
flowchart LR
  P[Plant or timer] --> W[runWaves with fireOnce]
  W --> R[record: fires, wakers in same wave, m]
  R --> D[scoreD: last wave first]
  D --> A[Phase 1 out: show multipliers]
  A --> B[Phase 2 back: values flow to wakers]
  B --> S[Summary: D, CS-1, today]
```

---

### Task 1: Fire-once flag in the wave engine

**Files:** Modify `prototypes/forestbloom-sim/src/waves.js:32`. Test `prototypes/forestbloom-sim/test/waves.test.js`.

**Interfaces:** Produces `cfg.fireOnce: boolean` (default undefined, which means T6).

- [ ] **Step 1: Write the failing test** after `activate loop ends`:

```js
test('fire once ends ping-pong', () => {
  const count = (s) => { const c = {}; for (const e of s.chainLog) c[e.listenerId] = (c[e.listenerId] ?? 0) + 1; return Object.values(c); };
  const t6 = loopBoard(); runSeason(t6, null);
  assert.ok(Math.max(...count(t6)) > 1, 'T6 lets a relay fire again');
  const once = loopBoard({ fireOnce: true }); runSeason(once, null);
  assert.ok(count(once).length > 0);
  assert.equal(Math.max(...count(once)), 1);
});
```

If `runSeason` clears `chainLog` before it returns, wrap `state.chainLog.push` the way the lab does in `engine.ts` `record`. Do not change the assertions.

- [ ] **Step 2:** `node --test test/waves.test.js`. Expected: FAIL on `Math.max(...count(once))` (actual greater than 1).
- [ ] **Step 3:** In `listenersOf`, set `const key = state.cfg.fireOnce ? `${t.id}` : <current key>`.
- [ ] **Step 4:** `npm test` in `forestbloom-sim`. Expected: all pass (123 + 1).
- [ ] **Step 5:** Commit `feat(forest-bloom): fireOnce flag for wave engine (SF-6)`.

### Task 2: `scoreD` pure function

**Files:** Create `prototypes/forestbloom-explainer/src/lab/scored.ts`. Test: add to `src/lab/check.ts` (top, before the board checks).

**Interfaces:**
- Produces `export interface DNode { step: number; points: number; mult: number; wakers: number[] }` and `export function scoreD(nodes: DNode[]): { value: number[]; absorbed: number[]; total: number }`.
- `m = max(1, wakers.length)`. `value[i] = (points + absorbed[i]) × mult × m`. Each waker j gets `value[i] / m` added to `absorbed[j]`. Process steps in descending order. `total` = sum of `value` over nodes with no wakers.

- [ ] **Step 1: Write the failing checks:**

```ts
import { scoreD } from './scored';
// Spec worked example R -> A -> B, 10 points each, x1.5, x2, x1.5: B 15, A 50, R 90.
eq(scoreD([{ step: 1, points: 10, mult: 1.5, wakers: [] }, { step: 2, points: 10, mult: 2, wakers: [0] }, { step: 3, points: 10, mult: 1.5, wakers: [1] }]).value, [90, 50, 15], 'D chain');
// Convergence: C woken by A and B in the same wave, 10 points x1 -> m 2, value 20, each waker absorbs 10, roots 10 + 10 each.
const cv = scoreD([{ step: 1, points: 0, mult: 1, wakers: [] }, { step: 1, points: 0, mult: 1, wakers: [] }, { step: 2, points: 10, mult: 1, wakers: [0, 1] }]);
eq([cv.value, cv.total], [[10, 10, 20], 20], 'D converge');
eq(scoreD([{ step: 1, points: 30, mult: 2, wakers: [] }]).total, 60, 'root has no wakers');
```

- [ ] **Step 2:** `npm run lab:check`. Expected: build error, `scored` not found.
- [ ] **Step 3:** Implement `scoreD` in `scored.ts`.
- [ ] **Step 4:** `npm run lab:check`. Expected: the three D checks pass. The board checks still print `ok`.
- [ ] **Step 5:** Commit `feat(forest-bloom): shape D score function`.

### Task 3: Lab engine records wakers and scores D

**Files:** Modify `src/lab/engine.ts`, `src/lab/check.ts`.

**Interfaces:**
- Consumes `scoreD`, `cfg.fireOnce`.
- Produces `newBoard(seed = 1, once = true)`. Every board helper (`exampleBoard`, `singleBoard`, `grownBoard`) takes a trailing `once = true` and passes it on. `Fire` gains `wakers: number[]` (script fire indices), `m: number`, `mult: number` (= `own`, the simulator multiplier), `value: number`, `absorbed: number`. `Reaction` gains `d: number`. `Script` gains `d: number` (sum of `Reaction.d`). The existing `vitality` stays CS-1 and is renamed in the summary only.

- [ ] **Step 1: Write the failing checks.** Move the existing example, single and farmer pins to `once = false` boards (values unchanged: 1235 / 360, 60 / 60, farmer equality). Then add:

```ts
const one = season(singleBoard());
eq([one.d, one.vitality], [60, 60], 'D equals CS-1 with no combo');
const exD = plant(exampleBoard(), 'Willow', 0, 5);
if (exD.fires.some((f) => f.step > 1 && !f.wakers.length)) throw new Error('fire without waker');
if (new Set(exD.fires.map((f) => f.id)).size !== exD.fires.length) throw new Error('tree fired twice');
console.log('example D', exD.d, 'CS-1', exD.vitality, 'today', exD.today);
```

In the grown-board loop, also print `D` and the count of fires that the shared `answered` set blocked across timer reactions (Review Focus 5), if `record` can see it cheaply. Otherwise print `n/a`.

- [ ] **Step 2:** `npm run lab:check`. Expected: FAIL, `one.d` undefined.
- [ ] **Step 3:** Implement:
  - `CFG` gets `fireOnce: once` through `newBoard`.
  - In `record`, the wakers of a fire = every fire in wave − 1 whose tree sent a `heard` event matching this tree. This uses the same match as the current `parent` search, but collects all matches instead of the first. Deduplicate them by tree. `parent` stays the first waker.
  - After the loop, call `scoreD` once per reaction on its fires. Use `mult = own` (already includes soil and Birch) and `points = fire.points`. Write `value`, `absorbed`, `m` back to each fire. `Reaction.d = total`.
  - Delete the CS-1 comment line at the top. Add `// Shape D (SF-6 to SF-8, 2026-12-19): values flow back to wakers; CS-1 kept for comparison.`
- [ ] **Step 4:** `npm run lab:check`. Expected: `ok`. Copy the printed example D / CS-1 / today line and the grown-board D lines into the commit body for the owner.
- [ ] **Step 5:** Commit `feat(forest-bloom): lab records wakers and scores shape D`.

### Task 4: Page shows two phases and the comparison

**Files:** Modify `src/lab/main.ts`, `lab.html` (only if a new element or header is needed). Rebuild `ForestBloom-Combo-Lab.html`.

**Interfaces:** Consumes `Fire.wakers/m/mult/value/absorbed`, `Script.d`, `Script.vitality` (CS-1), `Script.today`.

- [ ] **Step 1:** In `show`, phase **out**: keep the current wave-by-wave loop (link, glow, ring), but each fire flies `×{n(f.mult * f.m)}` (with `m` shown as `× m` when m > 1) instead of points. The totals stay at 0.
- [ ] **Step 2:** Phase **back**: loop the stages in reverse. For each fire, fly `n(f.value)` from the fire to each waker (`view.link` reversed, `f.value / f.m` each). For a fire with no wakers, fly it to `$('vitality')` and add it to the shown total. `say(\`Step ${f.step}: ${f.name} gives ${n(f.value)}\`)`.
- [ ] **Step 3:** Ledger: the points column stays. The boost column becomes `× mult` (`× m` shown when m > 1). The last column becomes `(points + absorbed) × mult = value`.
- [ ] **Step 4:** Summary line: `D ${n(s.d)} Vitality. CS-1 would give ${n(s.vitality)}, today’s game ${n(s.today)}.` `forest += s.d`.
- [ ] **Step 5:** `npm run lab:check`, then `npm run lab`. Expected: `ok`, then the HTML is rebuilt.
- [ ] **Step 6 (runtime, cannot be ticked by tests):** Open the built HTML in a browser. Check that the example scene plays out and then back, the summary shows three numbers, undo and the Run bot still work, there are no console errors, and reduced motion still ends with correct totals. Mark anything not observed as PENDING with the reason.
- [ ] **Step 7:** Commit `feat(forest-bloom): combo lab plays shape D out and back`. Update the session memory (`memory/2026-12-19-...`) next step: D built, numbers for owner review.
