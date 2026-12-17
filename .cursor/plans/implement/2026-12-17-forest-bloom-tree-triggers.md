# Forest_Bloom Reaction Triggers and Wave Chains Implementation Plan

> **For agentic workers:** Execute inline with superpowers:executing-plans, task by task (project rule: no subagent-driven-development). Steps use checkbox (`- [ ]`) syntax. Implement in order. Never skip an "expect FAIL" step. **Never change an expected value to make a test pass.** If an anchor text is not found, STOP and report. Tick a box only when observed; otherwise write PENDING with the reason.

**Goal:** Add five reaction triggers and a snapshot-wave chain engine to the Forest_Bloom sim, behind a config switch, so placements can start board-wide, readable chains.

**Architecture:** New `src/waves.js` holds the wave engine and event bus. `runSeason` picks the old queue engine (`cfg.chainMode = 'queue'`, default, keeps all 46 tests and the 05 golden exact) or the new engine (`'waves'`). Triggers are a new WHEN form `{ on: '<event>' }`. Reaction presets live in a separate list and only after owner approval (Task 6 gate).

**Tech Stack:** Node ES modules, `node --test`, no dependencies.

**Spec:** `.cursor/plans/design/2026-12-17-forest-bloom-tree-triggers.md` (T1 to T9).

## Global Constraints

- Default `CONFIG.chainMode = 'queue'`. All 46 existing tests and the 05 golden (240, 480, 700) pass unchanged in every task.
- First trigger batch only: `neighbor planted`, `activate`, `death`, `birth`, `remove`. No other trigger word in code.
- Event identity = `type|sourceId|affectedId`. A listener answers a given event at most once per season (T6). In waves mode this replaces the FBG-13 `calledBy` check.
- Wave cap `CONFIG.waveCap = 200`; hits counted in `state.stats.waveCapHits`.
- Verb apply order inside a wave (T5): `add`, `boost`, `modify`, `activate`, `change create child`, `change remove`. Ties by listener `order`, then target cell order (y then x).
- Death source = the dead tree (T8).
- Score formula unchanged in this plan (current `multiplier`). T9 (`(base + boosts) × soil`) waits for the soil formula decision; do not change `multiplier`.
- Existing `presets.js` `PRESETS` unchanged. No commit of preset changes before the Task 6 OWNER GATE.

## Builder calls (not owner decisions; listed so the owner can check)

| Call | Choice |
|---|---|
| Who hears `activate` | the activated tree itself (its `on activate` rules fire, alongside its timed rules as today) |
| Who hears `death`, `birth`, `remove`, `neighbor planted` | a living, awake tree whose rule reach covers the event cell (range uses Chebyshev distance to the source's cell; roots uses `rootsOf` at wave snapshot) |
| `birth` event | emitted when a breed happens (board or forced); source = older parent, affected = partner; cell = source cell |
| `remove` event | emitted when a snag is cleared; source = the snag cell's former tree id (store `snag.fromId`), affected = remover |
| `neighbor planted` | emitted on player placement; source = placed tree, affected = placed tree. Placed tree itself does not hear it |
| End-of-season deaths (age, blight) | emit `death` events, resolved as a second wave run in the same season with the same answered set |
| Mutation | `on` triggers mutate by one step in `MUTATION_LISTS.on = ['neighbor planted','activate','death','birth','remove']` |
| Breed repair | `on` WHEN is valid with any non-aura DO; `boost`/`modify` still force `always` (existing repair) |

## Review Focus

1. Two listeners on one dying tree in the same wave: both fire, neither twice. Pinned: Task 2 `two listeners one death`.
2. Kill and activate on the same target in one wave: activate applies first, kill second; killed tree's own reaction does not run. Pinned: Task 2 `verb order kill last`.
3. Target dies between trigger and action: fizzle logged, no Vitality. Pinned: Task 2 `locked target fizzles`.
4. A newborn placed during the chain never listens that season. Pinned: Task 3 `newborn sleeps`.
5. Mutual reaction loop (A on activate activates B, B on activate activates A) ends. Pinned: Task 2 `activate loop ends`.

---

### Task 0: Baseline

- [ ] **Step 1:** `cd prototypes/forestbloom-sim; node --test` → Expected: `tests 46`, `pass 46`, `fail 0`.
- [ ] **Step 2:** `git status --short` from repo root. Record dirty files; do not touch `AGENTS.md` or the playbook.

### Task 1: Trigger form and config

**Files:** Modify `src/config.js`, `src/breed.js`. Test: `test/triggers.test.js`.

**Interfaces:**
- Produces: `CONFIG.chainMode` (`'queue'|'waves'`), `CONFIG.waveCap` (200); `TRIGGERS` array exported from `src/breed.js` = `MUTATION_LISTS.on`; WHEN form `{ on: string, mature?: number }`.

- [ ] **Step 1: failing tests** in `test/triggers.test.js`:
  - `config defaults`: `CONFIG.chainMode === 'queue'`, `CONFIG.waveCap === 200`.
  - `TRIGGERS is the first batch`: `deepEqual(TRIGGERS, ['neighbor planted','activate','death','birth','remove'])`.
  - `breed keeps an on trigger`: parents A `{when:{on:'death'}, reach:{range:1}, do:[{verb:'add',amount:10}]}` and B = Oak; with `mutationChance: 0`, over seeds 1..50 every child's WHEN deepEquals A's or Oak's WHEN (block inheritance, T3).
  - `mutate steps an on trigger`: genome with `when:{on:'death'}`, rng forced to pick part `on`; result `when.on` is `'activate'` or `'birth'` (list neighbours).
- [ ] **Step 2:** run `node --test test/triggers.test.js` → FAIL (`TRIGGERS` not exported).
- [ ] **Step 3:** add config keys; add `MUTATION_LISTS.on`, export `TRIGGERS`; in `mutate`, push part `'on'` when `r.when.on` and step it.
- [ ] **Step 4:** `node --test` → 46 + 4 pass.
- [ ] **Step 5:** commit `feat(forestbloom-sim): on triggers in genome and mutation`.

### Task 2: Wave engine

**Files:** Create `src/waves.js`. Modify `src/season.js` (dispatch only). Test: `test/waves.test.js`.

**Interfaces:**
- Consumes: `TRIGGERS`, `selectTargets`, `multiplier`, `killTree`, `breed`, `startCooldown`.
- Produces:
  - `emit(state, type, source, affected, cell)` pushes `{ type, sourceId, affectedId, cell }` to `state.events`.
  - `runWaves(state, seeds)`: `seeds` = array of `{ tree, i }` timed fires (from countdown) to run as wave 1; then loops events. Returns `{ waves, fizzles }`.
  - `state.answered: Set<string>` reset each season, key `${listenerId}|${type}|${sourceId}|${affectedId}`.
  - `state.chainLog` entries `{ season, wave, listenerId, rule, event, targets, fizzled: string[], gained }`.
  - `state.stats.waveCapHits: number`, `state.stats.maxWaves: number`.
- Wave algorithm (body is the builder's; order is fixed):
  1. Collect: for each pending fire (timed seed or matched listener, skipping dead, sleeping, or already-answered), compute targets with `selectTargets` on the unmutated state and record planned actions with locked target ids and computed add amounts.
  2. Sort planned actions by verb order (Global Constraints), then listener order, then target cell order.
  3. Apply: each action re-checks its locked target (alive tree, or snag still present for deadwood). Invalid → push to `fizzled`, no effect. Valid → apply and `emit` resulting events (`activate` on activated tree, `death` on kill, `birth` on breed, `remove` on snag clear).
  4. Next wave listeners = trees matching the new events; stop when no events or `waves === cfg.waveCap` (then `waveCapHits++`).
- In waves mode `activate` adds the target's timed rules as fires in the next wave (as today) plus its `on activate` rules, both gated by `answered`.

- [ ] **Step 1: failing tests** (each builds a small board with `makeState(1, { ...CONFIG, chainMode: 'waves' })` and `placeTree`):
  Listener genome used below: `L = { name:'L', tags:['conifer'], lifespan:12, breedAge:6, breedCooldown:3, rules:[{ when:{on:'death'}, reach:{range:1}, do:[{verb:'add',amount:10}] }] }`.
  - `two listeners one death`: Strangler Fig at (1,1) countdown 1; Oak at (2,1) age 3 countdown 9; L at (3,0) and L at (3,1). Assert Vitality 50 and each L id appears once in `chainLog`. Expected-value reasoning: wave 1 Fig add applies before remove (verb order): 3 × 10 = 30, multiplier 1 (no auras); Oak dies → `death` at (2,1), both L within range 1. Wave 2: each L's add targets living trees in its range: L(3,0) sees only L(3,1), L(3,1) sees only L(3,0) (Fig at distance 2) → +10 each. Total 50. End-of-season blight turns Fig; no death emission yet (Task 3).
  - `verb order kill last`: Fig K at (1,1) countdown 1; T = `{ name:'T', tags:['broadleaf','flowering'], lifespan:12, breedAge:6, breedCooldown:3, rules:[{ when:{every:9}, reach:{range:1}, do:[{verb:'add',amount:10}] }] }` at (2,1) age 0; A = `{ tags:['conifer'], rules:[{ when:{every:1}, reach:{range:1}, filter:{tags:['flowering']}, do:[{verb:'activate'}] }] }` at (3,1), countdown 1. Assert Vitality 0, T dead, no `chainLog` entry with T's id. Reasoning: wave 1 applies activate (T alive, T's timed rule queued for wave 2) then remove (T dies, Fig add 0 × 10 = 0); wave 2 skips dead T.
  - `locked target fizzles`: Fig F1 at (1,1), Fig F2 at (3,1), both countdown 1; Oak at (2,1) age 3. Assert Vitality 60 and exactly one `fizzled` entry in total, on F2. Reasoning: both adds apply first (Oak alive) → 30 + 30; F1 remove kills Oak (lower order); F2 remove finds Oak dead → fizzle.
  - `activate loop ends`: Aspen S at (1,1) countdown 1; A at (2,1), B at (3,1), each `{ tags:['conifer'], rules:[{ when:{on:'activate'}, reach:{range:1}, do:[{verb:'activate'}] }] }`. Assert `runWaves` returned `waves < 10` and `waveCapHits === 0`. No exact fire counts (finite by event identity; exact count is not a spec value).
  - `queue mode unchanged`: default config runs the 05 golden to 240 (reuse fixture).
  - `wave cap counted`: `waveCap: 2` with the loop board → `waveCapHits === 1`.
- [ ] **Step 2:** run → FAIL (`runWaves` missing).
- [ ] **Step 3:** implement `src/waves.js`; in `runSeason`, if `cfg.chainMode === 'waves'` reset `answered`, `events`, call `runWaves(state, queue)` instead of the queue loop; record `maxWaves` into `stats.maxChain` too.
- [ ] **Step 4:** `node --test` → all pass (46 + 4 + 6).
- [ ] **Step 5:** commit `feat(forestbloom-sim): snapshot wave chain engine`.

Note for Step 1: if the implemented algorithm gives a different value than a reasoning paragraph above, STOP and report; do not edit the value.

### Task 3: Event sources outside the chain

**Files:** Modify `src/season.js`, `src/boardbreed.js`, `src/board.js` (`placeTree` option `asleep`). Test: append to `test/waves.test.js`.

**Interfaces:**
- Produces: `tree.asleep: boolean` (true when placed during a chain run, cleared at next season start); `snag.fromId`.

- [ ] **Step 1: failing tests:**
  - `neighbor planted fires`: tree L `{on:'neighbor planted'}` `add 10` range 1; player places Oak next to it → Vitality 10 in that season (Oak countdown not due).
  - `placed tree does not hear itself`: place L itself on empty board → Vitality 0.
  - `age death emits second run`: listener `{on:'death'}` `add 10` next to Birch at age 3 (lifespan 4) → after season, Vitality includes 10, `chainLog` has an entry in the end-of-season run.
  - `newborn sleeps`: sprout mode; a placed child adjacent to a death listener's dying neighbour does not fire this season (`asleep` true), fires next season if triggered.
  - `remove emits after snag clear`: Rowan clears a snag next to `{on:'remove'}` listener → listener fires once.
- [ ] **Step 2:** run → FAIL.
- [ ] **Step 3:** emit `neighbor planted` in `runSeason` after placement (waves mode only); after age and blight deaths, emit `death` per dead tree and call `runWaves(state, [])`; emit `birth` in `boardBreed` and forced breed; set `snag.fromId` in `killTree`; sprout `placeTree` with `asleep: true` when called during a run; clear `asleep` at season start.
- [ ] **Step 4:** `node --test` → all pass.
- [ ] **Step 5:** commit `feat(forestbloom-sim): placement, death, birth, remove events`.

### Task 4: Replay readout

**Files:** Create `src/replay.js`. Test: `test/replay.test.js`.

**Interfaces:** `formatChain(state, season) -> string[]`, one line per `chainLog` entry: `w<wave> <listener name>#<id> on <event type> -> <targets> +<gained>` and `x <target>` for each fizzle.

- [ ] **Step 1: failing test** `replay lines`: board from Task 2 `locked target fizzles` → output contains one line with `x ` and one with `+`.
- [ ] **Step 2:** run → FAIL. **Step 3:** implement. **Step 4:** pass. **Step 5:** commit `feat(forestbloom-sim): chain replay lines`.

### Task 5: Reaction preset proposal (paper) — OWNER GATE

**Files:** Create `docs/explorations/forest-bloom-word-game/09-reaction-presets.md`.

- [ ] **Step 1:** propose 3 to 5 reworked presets and any new starter trees using only the five triggers; per tree: genome, role (initiator, relay, bridge, amplifier, regulator), one hand-traced example chain on a 6×6 board with wave-by-wave Vitality.
- [ ] **Step 2:** include one traced near-board-wide bloom and one weak placement on the same board and hand.
- [ ] **Step 3: OWNER GATE.** Stop. Owner approves, edits or rejects the list. Do not start Task 6 without approval.

### Task 6: Reaction presets in code

**Files:** Modify `src/presets.js` (add `REACTION_PRESETS`, leave `PRESETS` as is), `src/board.js` (`cfg.presetSet: 'classic'|'reaction'` picks the pool). Test: `test/reaction-presets.test.js`.

- [ ] **Step 1: failing tests:** each approved hand trace from Task 5 reproduced exactly (Vitality per wave and final).
- [ ] **Step 2:** FAIL. **Step 3:** add genomes verbatim from the approved doc. **Step 4:** all pass. **Step 5:** commit `feat(forestbloom-sim): reaction presets (approved)`.

### Task 7: Baseline comparison and runtime checklist

**Files:** Modify `src/report.mjs` (flags `--chain waves --presets reaction`). Output to `docs/explorations/forest-bloom-word-game/10-reaction-baseline.md`.

- [ ] **Step 1:** run 20 seeds × 80 seasons for (queue, classic) and (waves, reaction). Report per mode: final Vitality median, max waves per placement, share of Vitality from placement-started chains vs autonomous runs (target feel 75/25), wave cap hits, fizzle rate.
- [ ] **Step 2:** runtime checklist, tick only when observed: replay of the best seed's top chain read by hand and matches `chainLog`; `waveCapHits` 0 in every seed or listed; 46 original tests still pass.
- [ ] **Step 3:** commit `docs(forest-bloom): reaction trigger baseline`. Bring results to owner.
