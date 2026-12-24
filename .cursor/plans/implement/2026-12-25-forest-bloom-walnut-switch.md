# Walnut Switch Implementation Plan

> **For agentic workers:** execute inline with superpowers:executing-plans, task by task (project rule: no subagents unless the owner asks). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Walnut, a tree that wakes its neighbors every year for a year of their life, playable as a switch and measured in 72 games.

**Architecture:** The price travels with the wake event. A woken tree carries it into its own act and pays after acting, inside the same wave. Walnut is exported beside the presets but is not in the group set. The switch adds it and turns old poison off.

**Tech Stack:** Node 24, `node:test`, no dependencies.

**Spec:** [2026-12-25-forest-bloom-poison-hurry.md](../design/2026-12-25-forest-bloom-poison-hurry.md)

## Global Constraints

- Walnut: `every 1, range 1, trees, all: activate; add −1 to lifespan`. Life 8, breeds from 4, rests 3. Group Pioneer, read from the job.
- L16: a tree woken by a sentence that also takes years acts first and pays after. No act, no price.
- Group set only. Old sets, the pixel page and the breeding rule do not change.
- [CPU budget](../../../memory/2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first): one worker, one part at a time.
- Pass rules and predictions are written before the first game.

## Review Focus

1. Two Walnuts, or Walnut and Elder, wake one tree in the same wave: it acts once and pays once.
2. A tree in its last year acts, then dies, and Rowan hears it in the same chain.
3. In the player's chain, trees Aspen already woke pay nothing.
4. A child with Walnut's job always keeps the price, and children of a tree that paid get the full life.
5. Nothing changes for rules that only wake, or only take years: the 219 tests and the saved games stay the same.

```mermaid
flowchart LR
  subgraph Now["Today"]
    A1["Rule wakes and takes years"] --> B1["Year taken at once, also from trees that do not act"]
    B1 --> C1["A tree in its last year dies before it acts"]
  end
  subgraph Target["Target"]
    A2["Rule wakes, price on the wake event"] --> B2["Woken tree acts"]
    B2 --> C2["Pays after acting"]
    C2 --> D2["No year left: dies in the chain"]
  end
```

---

### Task 1: The price of being woken, Walnut, and the switch

**Files:** Modify `src/waves.js`, `src/presets.js`, `experiments/tree-groups/balance.mjs`. Test `test/groups.test.js`, `experiments/tree-groups/balance.test.mjs`.

**Interfaces:**
- `emit(state, type, source, affected, cell, origin = 'auto', by = null, toll = 0)`: years the woken tree pays.
- Chain log entry gains `toll` (years paid) and `died: true`, only when they happen.
- `export const WALNUT` in `src/presets.js`, not part of `GROUP_PRESETS`.
- `newGame({ set: 'groups', change: 'walnut' })`: 15 trees, `cfg.killPoison === false`. `silent: 'Walnut'` works with it.

- [x] **Step 1:** Tests, one per Review Focus line 1 to 4, plus: a woken neighbor acts and `worn` is 1; Birch and a tree already due keep `worn` undefined; the sentence validates and the group is Pioneer; the switch has 15 trees and the plain set 14.
- [x] **Step 2:** Run both files with `npm run test:paced -- <files>`. Expected: the new tests fail because `WALNUT` is missing.
- [x] **Step 3:** Implement. In `runWaves`, a rule with an `activate` step does not plan its `lifespan` step; its years go into `emit` as `toll`. `listenersOf` puts `toll` on the fire, the highest one when several wake the tree in one wave. After the apply loop, each fire that acted pays with `takeYears`; when none are left, `killTree(…, 'removed')` and a `death` event with its own entry as waker.
- [x] **Step 4:** Run again. Expected: all pass.
- [x] **Step 5:** Replay saved Fig games (scratch script). Expected: same scores.
- [x] **Step 6:** Commit.

### Task 2: 72 games and the result

**Files:** Create `experiments/tree-groups/walnut.mjs`, `evidence/walnut.jsonl`. Modify `REPORT.md`, the design, doc 12 (only if it enters the set), session memory, `CLAUDE.md`.

- [x] **Step 1:** `walnut.mjs` with parts `on`, `silent`, `report`. Farmer 20, scorer 8, network 8 per part. Pass rules of the design section 8 and predictions in its head comment.
- [x] **Step 2:** Play `on`, then `silent`. Expected: 36 rows each, no second overrun.
- [x] **Step 3:** Report against the four rules, seed by seed, geometric mean with 95% interval.
- [x] **Step 4:** Full suite in serial parts. Expected: no failure.
- [x] **Step 5:** Record the result, tick this plan, commit. Walnut enters the set only after the owner says so.
