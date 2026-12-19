# Forest_Bloom Soil Language v1 Implementation Plan

> **For agentic workers:** execute inline with superpowers:executing-plans, task by task. The owner ordered plan then execution in one request (2026-12-19), so there is no approval pause.

**Goal:** Add Soil Language v1 to `prototypes/forestbloom-sim` as a selectable experiment and measure it against scalar soil.

**Architecture:** `cfg.soilModel` is `'scalar'` (default, unchanged) or `'v1'`. New `src/soil.js` owns cell soil state, the seeded map, the four operations and their ledger. `waves.js`, `rules.js` and `season.js` call into it. Experiments live in `experiments/soil-v1/`.

**Tech Stack:** Node 24, ES modules, `node --test`, no dependencies.

**Spec:** `docs/superpowers/specs/2026-12-19-forest-bloom-soil-language-v1-design.md`

## Global Constraints

- Scalar behaviour and scores stay bit-identical. Existing 129 tests stay unmodified.
- M0 never changes. Only Potential moves. Only a tree step converts. One k and one δ per run. No caps on P or Mc.
- Charge Mc ← max(0, Mc − δ) once per productive activation, after the return pass. Positive absorbed value alone is productive.
- v1 requires `chainMode: 'waves'` and `scoring: 'd'`; anything else throws.
- No rebalancing of rosters, no merge, no push. Branch `feat/forestbloom-soil-v1`.

## Data flow

Current: own = 1 + boosts + soilBonus × soil + graft. Nothing is ever spent, and neutral 1 is hard coded, so adding M0 on top would count it twice.

```mermaid
flowchart LR
  ST[Step add to soil] --> S[cell soil scalar]
  S -->|never spent| OWN[own at wave start]
  OWN --> D[Shape D return pass]
  D --> V[Vitality]
```

Target:

```mermaid
flowchart LR
  MAP[Seeded map] --> M0[M0 fixed]
  MAP --> P[P Potential]
  DEP[Deposit step] --> P
  DEATH[Death, once] --> P
  P -->|transfer step| P2[P of another cell]
  P -->|convert step, times k| MC[Mc cultivated]
  M0 --> OWN[own at wave start]
  MC --> OWN
  OWN --> D[Shape D return pass]
  D --> V[Vitality]
  D -->|value above zero, charge delta once| MC
```

## Experimental assumptions (not owner decisions)

| Id | Choice | Config |
|---|---|---|
| A1 | k = 0.25 Mult per Potential, same slope as scalar `soilBonus` | `soilK` |
| A2 | δ = 0.25 Mult per productive activation | `soilDelta` |
| A3 | M0 from 0.5 to 1.5, starting P from 0 to 8, two independent smooth fields, each stretched to its full range. Own RNG stream | `soilMap` |
| A4 | Death deposit = legacy × min(1, age / life). Removal or blight before life − `oldAgeMargin` multiplies by 0.5 | `soilLegacy` 4, genome `legacy`, `soilEarlyYield` |
| A5 | Order in a wave: deposit, transfer, convert, then the old ranks. Ties by tree order, then cell order | code |
| A6 | One activation = one tree in one run. A tree with two rules in one run pays once | code |
| A7 | Stock word `add to soil` deposits Potential under v1, because Mult cannot be added directly | code |
| A8 | Grove fusion is not a death and deposits nothing | code |
| A9 | `range 0` reaches the source cell. `kind: 'cells'` on a rule targets cells without trees | genome |

## Review Focus

- M0 = 0 makes own 0: base must not become NaN (Task 2).
- Two trees transfer from one poor cell: total moved never exceeds stock (Task 2).
- Firing tree dies in its own run: its cell still pays (Task 3).
- Blight death and age death: one deposit each, snag clearing none (Task 4).
- A bot lookahead on a clone must not touch the real land (Task 1).

### Task 1: Cell state and geography

**Files:** Create `src/soil.js`, `test/soil.test.js`. Modify `src/config.js`, `src/board.js`.
**Produces:** `isV1(state)`, `initSoil(state, seed)`, `soilMult(state, cell)`; cells gain `m0, mc, p` in v1 only; `state.stats.soil` ledger.

- [ ] Tests: same seed gives same map, different seeds differ, coherent neighbours, state RNG identical to scalar, uniform map, invalid config throws, clone isolation.
- [ ] Fail, implement, pass, commit.

### Task 2: Operations and vocabulary

**Files:** Modify `src/soil.js`, `src/rules.js`, `src/reach.js`, `src/waves.js`, `src/vocab.js`, `src/breed.js`.
**Produces:** steps `{ verb: 'add', amount, to: 'potential' }`, `{ verb: 'transfer', amount, dir: 'in' | 'out' }`, `{ verb: 'convert', amount }`; `applySoil(state, tree, step, cell, amount, entry)`; `SOIL_WORDS`.
Deposit needs no new word (existing add plus FBW-17). Transfer and convert are kept in `SOIL_WORDS`, so the approved list of 23 stays unchanged.

- [ ] Tests: each operation, clamp, self-transfer, contention, deposit then convert in one wave, no effect on own until the next wave, no passive conversion, no caps, M0 = 0, validator accepts and rejects.
- [ ] Fail, implement, pass, commit.

### Task 3: Shape D scoring and depletion

**Files:** Modify `src/waves.js`, `src/replay.js`.

- [ ] Tests: 30/40/50/60; sequence 2.5, 2, 1.5, 1; partial reserve; empty relay free; productive relay pays; three wakers one charge; timer pays; dead tree's cell pays; replanted cell inherits; δ = 0 control.
- [ ] Fail, implement, pass, commit.

### Task 4: Death deposits

**Files:** Modify `src/season.js`, `src/soil.js`.

- [ ] Tests: age, removal, blight, snag clear and rot, yield by age, both season modes, global conservation over full bot games.
- [ ] Fail, implement, pass, commit.

### Task 5: Examples and experiments

**Files:** Create `src/soil-examples.js`, `experiments/soil-v1/*`.

- [ ] Fixture trace, matched seeds (scalar, v1, v1 without depletion), growth, position, transport, inheritance, exhaustive small game.
- [ ] Full suite, report, memory, commit.
