# Forest_Bloom reach shapes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (project rule: inline, no subagent-driven-development). Steps use checkbox (`- [ ]`) syntax. Tick only when observed; otherwise PENDING with the reason.

**Goal:** `range` takes a shape (square, cross, diagonal) and a reach can combine up to 3 range parts (law L13), in vocabulary, engine, breeding and explainer, with every current result unchanged.

**Architecture:** One new pure module `src/reach.js` owns shape geometry (`covers`, `reachCells`, `reachParts`); engine call sites that read a tree's reach (`selectTargets`, `auras`, `hears`) switch to it. Board rules that use a fixed neighbourhood (blight, board breeding, sprout cell, bots) keep `inRange(…, 1)`. Shape mutation sits behind `cfg.shapeMutation` (default false) and adds no RNG draws when off.

**Tech Stack:** Node ESM, `node --test`; explainer TypeScript + Motion Canvas 3.17 + esbuild.

**Spec:** `.cursor/plans/design/2026-12-17-forest-bloom-reach-shapes.md` (approved 2026-12-17; RS-1 to RS-6, L13).

## Global Constraints

- Shapes: `square` = every cell with max(|dx|,|dy|) ≤ r; `cross` = dx = 0 or dy = 0, within r; `diagonal` = |dx| = |dy|, within r. Self cell (0,0) never a target. Default shape `square`.
- Shape only on `range` with r in 1, 2, 3; `range 0` and `range all` take no shape; `roots`, `in`, `event` take no shape or parts.
- A reach holds 1 to 3 parts. L13: "The parts of a reach add up; a cell counts once."
- Engine genome forms (both valid): `{ range: n, shape? }` and `{ parts: [{ range: n, shape? }, …] }`. Old `{ range: n }` reads as one square part.
- Existing presets stay square. All 104 current tests stay green with unchanged expected values; `test/fixtures` unchanged.
- `cfg.shapeMutation` default `false`; when false, `mutate` and `breed` consume exactly the same RNG draws as today.
- Word count stays 23. Shape names exactly `square`, `cross`, `diagonal`.
- Branch `feat/forestbloom-economy`; no push, no merge.

## Review Focus

1. Overlapping parts (`range 2 cross` + `range 1 square`) must give each cell once, so a tree adds +10 once, not twice; pinned by Task 1 `union dedupes` and Task 2 `two-part Oak scores each neighbour once`.
2. Square targets must come back in the same order as `inRange` (y then x), or random picks and golden runs shift; pinned by Task 1 `square matches inRange order`.
3. Event hearing must still include the tree's own cell (today `dist ≤ r` includes 0) for shaped reaches; pinned by Task 2 `shaped tree still hears on its own cell`.
4. `shapeMutation` off must not change any bred child for a fixed seed; pinned by Task 3 `off: same children as before`.
5. Validator must reject a shape on `range 0`/`all`, 4 parts, and an unknown shape name; pinned by Task 4 `shape limits`.

---

### Task 0: Baseline

- [ ] `git branch --show-current` → `feat/forestbloom-economy`. `npm test` in `prototypes/forestbloom-sim` → pass 104, fail 0.
- [ ] Commit design and plan: `docs(forest-bloom): reach shapes design and plan`.

### Task 1: Shape geometry module

**Files:** Create `src/reach.js`; Test `test/reach.test.js`

**Interfaces:**
- Produces:
  - `SHAPES = ['square', 'cross', 'diagonal']`
  - `reachParts(reach): Array<{ range: number, shape: string }>` (`{range}` → one square part; `{parts}` → parts with shape defaulted).
  - `covers(reach, dx: number, dy: number): boolean` (false for 0,0; false for `roots`).
  - `reachCells(state, x, y, reach): Cell[]` (board cells covered, deduped, in y-then-x order).
- Consumes: `state.cells` (Map key `"x,y"`), as `inRange` in `src/board.js`.

- [ ] **Step 1: Failing tests**

```js
const set = (reach, r = 3) => { const o = []; for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (covers(reach, dx, dy)) o.push(`${dx},${dy}`); return o; };
test('cell counts per shape', () => {
  assert.equal(set({ range: 1 }).length, 8);
  assert.equal(set({ range: 2, shape: 'cross' }).length, 8);
  assert.equal(set({ range: 2, shape: 'diagonal' }).length, 8);
  assert.equal(set({ range: 2 }).length, 24);
  assert.deepEqual(set({ range: 1, shape: 'cross' }), ['0,-1', '-1,0', '1,0', '0,1']);
  assert.deepEqual(set({ range: 1, shape: 'diagonal' }), ['-1,-1', '1,-1', '-1,1', '1,1']);
});
test('union dedupes', () => {
  assert.equal(set({ parts: [{ range: 2, shape: 'cross' }, { range: 1 }] }).length, 12);
  assert.equal(set({ parts: [{ range: 2, shape: 'cross' }, { range: 1, shape: 'diagonal' }] }).length, 12);
});
test('square matches inRange order', () => {
  const s = makeState(...);            // a 12 x 12 state as built in test/board.test.js
  for (const r of [1, 2, 3]) assert.deepEqual(reachCells(s, 5, 5, { range: r }), inRange(s, 5, 5, r));
  assert.deepEqual(reachCells(s, 0, 0, { range: 1 }), inRange(s, 0, 0, 1)); // board edge
});
test('self cell and roots never covered', () => {
  assert.equal(covers({ range: 3 }, 0, 0), false);
  assert.equal(covers({ roots: true }, 1, 0), false);
});
```

Expected-value reasoning: cross and diagonal at r have 4r cells (r=2 → 8); square has (2r+1)² − 1 (r=2 → 24). Cross 2 ∪ square 1 = 8 square + 4 arm tips = 12. Cross 2 ∪ diagonal 1 = 8 + 4 = 12 (no overlap). Use the state builder `test/board.test.js` already uses; read it and reuse its helper.

- [ ] **Step 2:** `node --test test/reach.test.js` → FAIL (module missing).
- [ ] **Step 3:** Implement. `reachCells` loops dy then dx over the largest part range and keeps cells where `covers` is true, so order equals `inRange`.
- [ ] **Step 4:** PASS; `npm test` → 0 fail.
- [ ] **Step 5:** Commit `feat(forestbloom-sim): reach shape geometry`.

### Task 2: Engine uses shapes

**Files:** Modify `src/rules.js` (`auras` line ~20, `selectTargets` line ~39), `src/waves.js` (`hears` line ~23); Test `test/reach.test.js`

**Interfaces:** Consumes `covers`, `reachCells` (Task 1). No new exports.

- `selectTargets`: non-roots branch → `reachCells(state, tree.x, tree.y, rule.reach)`.
- `auras`: replace the Chebyshev check with `covers(r.reach, tree.x - src.x, tree.y - src.y)`.
- `hears`: non-roots → `(cell.x === t.x && cell.y === t.y) || covers(rule.reach, cell.x - t.x, cell.y - t.y)`.

- [ ] **Step 1: Failing tests** (build boards with the helpers used in `test/reaction-presets.test.js` / `test/rules.test.js`; read them first)

```js
test('cross Oak scores side neighbours only', () => { /* Oak {range:1, shape:'cross'} at (5,5), broadleaf trees at (5,4) and (6,6); fire Oak; Vitality += 10 */ });
test('two-part Oak scores each neighbour once', () => { /* Oak parts [{range:2,shape:'cross'},{range:1}], one broadleaf at (5,4); fire; Vitality += 10, not 20 */ });
test('diagonal Birch boosts corner only', () => { /* Birch always {range:1, shape:'diagonal'}; multiplier of tree at (6,6) is 1.5, at (6,5) is 1 */ });
test('shaped tree still hears on its own cell', () => { /* Rowan on death {range:1, shape:'diagonal'}: hears death at its own cell and at (6,6), not at (6,5) */ });
```

Expected-value reasoning: Oak add 10 per target, multiplier 1 with no soil and no boosts. Birch boost 0.5 → multiplier 1.5 (L8).

- [ ] **Step 2:** Run → FAIL (engine ignores shape: cross Oak scores 20).
- [ ] **Step 3:** Apply the three call-site changes.
- [ ] **Step 4:** `npm test` → all pass; old 104 unchanged. `git diff --stat -- test/fixtures` empty.
- [ ] **Step 5:** Commit `feat(forestbloom-sim): engine reads reach shapes and parts`.

### Task 3: Breeding and shape mutation

**Files:** Modify `src/breed.js`, `src/config.js`; Test `test/reach.test.js`

**Interfaces:**
- Produces: `CONFIG.shapeMutation = false`; `MUTATION_LISTS.shape = ['square', 'cross', 'diagonal']`; `mutate(genome, rng, cfg?)` (third arg optional; `breed` passes its cfg).
- When `cfg.shapeMutation` is true, `mutate` adds two choosable parts: `shape` (one part's shape steps one place in `MUTATION_LISTS.shape`) and `parts` (add `{ range: 1, shape: 'square' }` when under 3 parts, else drop the last part; when 1 part, add). When false, the `parts` list built in `mutate` is exactly today's.
- `reach` mutation on a `{parts}` reach steps the range of part 0 only (no extra RNG draw); `reachKey`/`reachOf` keep shape.

- [ ] **Step 1: Failing tests**

```js
test('off: same children as before', () => {
  // 500 children with mutationChance 1 from REACTION_PRESETS, seed 11, cfg = CONFIG (shapeMutation false)
  // compare JSON with the same loop run against a copy of today's breed output saved in this test as a hash:
  // compute the hash before changing breed.js (Step 2) and paste it in as EXPECTED_HASH.
});
test('on: shapes and parts appear, never more than 3 parts', () => { /* 2000 children, shapeMutation true; some reach has shape cross, some diagonal, some parts length 2; none above 3 */ });
test('child copies a shaped reach whole', () => { /* breed shaped parent with itself, mutationChance 0: child reach deepEqual parent reach */ });
```

Expected-value reasoning: the hash is today's behaviour, captured before the change, so it proves "off" consumes the same draws (Global Constraints). Use `crypto.createHash('sha1')` over the JSON.

- [ ] **Step 2:** Capture EXPECTED_HASH by running the loop on the unchanged `breed.js`; paste it; run → "on" tests FAIL, "off" passes.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** `npm test` → all pass.
- [ ] **Step 5:** Commit `feat(forestbloom-sim): shape mutation behind shapeMutation flag`.

### Task 4: Vocabulary, doc 12

**Files:** Modify `src/vocab.js`, `test/vocab.test.js`, `docs/explorations/forest-bloom-word-game/12-vocabulary-grammar.md`

**Interfaces:** `VALUES.shapes = ['square', 'cross', 'diagonal']`; validator accepts REACH `{ range, shape? }` or `{ parts: [ { range, shape? } ×1..3 ] }`; `LAWS` gains `{ id: 'L13', text: 'The parts of a reach add up; a cell counts once.' }`; translator passes `shape` and `parts` through; FBW-8 meaning becomes "cells within distance r, in shape square (default), cross or diagonal; a reach may list up to 3 range parts (L13)".

- [ ] **Step 1: Failing tests**

```js
test('shape limits', () => {
  const s = (reach) => validateSentence({ ...oak, reach }).ok;
  assert.equal(s({ range: 2, shape: 'cross' }), true);
  assert.equal(s({ parts: [{ range: 2, shape: 'cross' }, { range: 1, shape: 'diagonal' }] }), true);
  assert.equal(s({ range: 0, shape: 'cross' }), false);
  assert.equal(s({ range: 'all', shape: 'square' }), false);
  assert.equal(s({ range: 1, shape: 'star' }), false);
  assert.equal(s({ parts: [] }), false);
  assert.equal(s({ parts: [{ range: 1 }, { range: 1 }, { range: 1 }, { range: 1 }] }), false);
  assert.equal(s({ roots: true, shape: 'cross' }), false);
});
test('13 laws', () => assert.equal(LAWS.length, 13));
test('shaped bred children validate', () => { /* as 'every bred child validates' with shapeMutation true */ });
```

Update the existing `12 laws` assertion in test `13 world, 3 player, 12 laws, all valid` to 13: Ruling to ledger (the law count is spec-driven, not a weakened test).

- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** `npm test` pass.
- [ ] **Step 5:** Doc 12: widen FBW-8 row, add L13 to laws, add the three shape diagrams from the design, add RS-1 to RS-6 to the discussion board as decided.
- [ ] **Step 6:** Commit `feat(forest-bloom): reach shapes in vocabulary and doc 12`.

### Task 5: Explainer

**Files:** Modify `prototypes/forestbloom-explainer/src/scenes/words.tsx` (`range`), `src/vocab-page.ts` (`reachTxt`)

- [ ] `reachTxt`: one tile per part, text `range r` for square, `range r cross` / `range r diagonal` otherwise.
- [ ] `range` scene (5 × 5 board, Oak centre): show square 1, then cross 2, then diagonal 2, then cross 2 + diagonal 1 together with the note "parts add up; a cell counts once"; outlines in the REACH teal, the combined step in bright outline.
- [ ] `node build.mjs`, then `ONLY='figure[data-scene="word-range"]' node shot.mjs <page url> <scratch prefix> 2 5 8 11` → `no console errors`; look at the 4 shots: each shape's cells correct.
- [ ] Commit `feat(forest-bloom): explainer range scene shows shapes`.

### Task 6: Runtime checklist and records

- [ ] `npm test` count recorded; `git diff --stat 739cb33 -- prototypes/forestbloom-sim/test/fixtures` empty.
- [ ] Owner views the `range` scene in a browser: PENDING until owner says so.
- [ ] Session note: RS-1 to RS-6, L13, next gate = sweep with `shapeMutation` true vs false (seeds 1 to 10, doc 11 setup) before any default change. CLAUDE.md pointer line.
- [ ] Commit `docs(forest-bloom): reach shapes built, records updated`.
