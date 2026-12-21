# Dead paths · Pass 1 · Report 4

Replacement run under the [replacements brief](../../../../../memory/2026-12-20-forest-bloom-dead-paths-pass-1-replacements.md). Report 3 preserved as [REPORT-v3.md](REPORT-v3.md) with [evidence-v3/](evidence-v3) and its scripts unchanged; earlier reports as REPORT-v1/v2. New evidence in [evidence-v4/](evidence-v4). Engine, census, roster and rules unchanged. Commit `285e736`, Node v24.12.0. Nothing committed.

**Stop reason:** budget complete. 8 of 8 case slots and 2 of 2 replay slots done; all setups valid; all checks pass. Stop for review.

## 1. Limiter before any slot

`node --test --test-concurrency=1 --test-reporter=tap pacer.test.mjs` → **13 pass** ([TAP](evidence-v4/limiter-tests.tap)), including the 720 ms regression (pauses), the second overrun (stops) and missing accounting (pauses). Short run, 117 ms wall.

## 2. Setups validated as data

[setups-v4.mjs](setups-v4.mjs) holds the 8 setups as data. [validate-v4.mjs](validate-v4.mjs) checks them **without building a game or running the engine** (pure helpers only: `reach.js covers`, `vocab.js` grammar). Results in [validation.json](evidence-v4/validation.json); validated inputs with SHA-256 per slot in [inputs.json](evidence-v4/inputs.json). The run script refuses unvalidated inputs or a changed input hash.

Checks: config (5×5, waves, Shape D, scalar soil, multi, mutation 0, 6 seasons or fewer); cells; runtime event names against the emitters (`neighbor planted`, `death`, `remove`, `activate`, `birth`); grammar of every rule; no empty action list; no soil writers; countdown within 1 to the effective period; forced birth with exactly one eligible living partner, which has a non-empty action list; no tree able to become board-breeding ready; placement cell, card availability, payment and cost.

| Pair | Only difference (field diff) |
|---|---|
| C2-due vs C2-late | `trees.2.countdown` (B: 1 vs 3; B `every 3` in both) |
| C3-on vs C3-off | `trees.1.rule.do.1` (Caller's activate step; common `add 0` kept) |
| C6-on vs C6-off | `trees.0.rule.do.1` (Linden's create child; common `add 5` kept; **no pick**, so the chooser does not change) |
| C7-on vs C7-off | `trees.2.rule.do.1` (clearer's remove; common `add 0` kept) |

Negative tests, all **rejected**: old C2-late (`countdown 3 outside 1..1`), old C3 and old C7 (`"planted" is never emitted`), old C6 (partner with empty action list), and a pair with an unrelated extra difference (`trees.0.age`).

Diagnostic-only steps: the common `add 0` on Caller and the clearer, and a `boost 0` aura on fillers and cards, exist only to keep action lists non-empty. They change nothing.

## 3. Executions

[ledger.json](evidence-v4/ledger.json): each slot was persisted with its input hash before engine entry. 10 slots started, 10 done, no failures, no retries.

| Pair | Prediction | Observed | Outcome |
|---|---|---|---|
| **C2 waker timing** | due: S once, wakers A+B, 20 split; late: S once, waker A, 10 | due: S w2 value **20**, wakers t1+t3, A and B root credit 10 each. late: B woken by A in w2 (value 0); S w2 value **10**, waker t1 only. **B's later call** (event `w2:t3 → t2`) added no waker and caused no second S fire | **Confirmed** |
| **C3 early timer** | on: T fires at placement, countdown kept; then natural tick | on: T fires in `place1` (trigger activate, +10); countdown 3 before and **3 after** placement; then 2, 1, natural fire at season 2 end (+10), reset to 3. off: Caller woke at placement (setup check), no T fire; same countdown path, same natural fire | **Confirmed**; activation adds a fire without touching the schedule |
| **C6 store** | on: birth with M, −1 lifespan each, store, usable next season | on: season 0 birth event (parent t1, partner t2, by Linden's timer fire); lifespans Linden 8→7, M 10→9; pending child in `state.born` through both season-0 runs; store seed **id 1, bornSeason 0**, `availableSeeds` lists it at **season 1** start (not before). Season 1 repeats: lifespans 7→6, 9→8, seed id 2 (bornSeason 1). Common `add 5`: +5 per season in **both** arms (10 total). off: no birth, no cost, empty store | **Confirmed**; birth itself scores nothing |
| **C7 replant** | on: clearance, replant at cost 1; off: snag survives, rejection | Both arms: K woke at placement 1 and removed V (death t2 at 2,2; young, so blight snag). on: clearer removed the snag in the same run (`remove` event), cell free; placement 2 **accepted, cost 1** paid by seed 3 (yield 1 − cost 1; stored energy 0 before and after), store 2,3 → empty, Card2 on (2,2). off: blight snag survives; placement 2 **rejected "cell taken"**, energy and store unchanged | **Confirmed** (synthetic store) |

Carried forward unchanged from report 3: **C1** (Hawthorn reach 15 vs 10), **C4** (relay boost 15 vs 10), **C5** (timer cadence 4 vs 2).

Replays: R1 (C2-late) and R2 (C6-on) are **byte-equal** to their cases, so late attribution and breeding are deterministic.

## 4. Verification

`node verify.mjs evidence-v4` ([verify.json](evidence-v4/verify.json)) reads saved traces only. It checks: trace hashes match the ledger; every waker is in the same run and an earlier wave; value = (base + absorbed) × own × max(1, distinct wakers); shares are equal; each caller's absorbed value equals its incoming shares; root credit equals the Vitality change per run; soil is unchanged. **All pass.** Observed return graph: [returns.json](evidence-v4/returns.json), 9 edges. Per-fire state deltas are attributed per run (snapshots at run boundaries and marks), not per fire.

All boards are synthetic setups. C7's store is seeded with cards from before the game. These results show local engine behavior, not reachability from game start.

## CPU

| Run | Wall | CPU | Note |
|---|---|---|---|
| Limiter tests | 117 ms | not captured (test child process) | short run |
| `validate-v4.mjs`, `observe-v4.mjs` | well under 1 s each | not measured | short, unpaced data checks |
| `controls-v4.mjs` (10 executions) | 42 ms | 16 ms | short run; first partial second 16 ms; 0 pauses |
| `verify.mjs evidence-v4` | 35 ms | 16 ms | short run; 0 pauses |

No full-second peak exists for any of these runs. No child processes during measured work.

## Commands

```
node --test --test-concurrency=1 --test-reporter=tap pacer.test.mjs
node validate-v4.mjs     # exit 0 required before any slot
node controls-v4.mjs     # executes unused slots only; all 10 now spent
node verify.mjs evidence-v4
node observe-v4.mjs
```

Hashes (SHA-256 prefixes): inputs `a4f0c0cd`, validation `f2812d3b`, ledger `49d82794`, verify `6507343d`, returns `368d54f8`; traces C2-due `5856fb61`, C2-late = R1 `4901b6fa`, C3-on `88116f42`, C3-off `dc89e61e`, C6-on = R2 `ee180c0c`, C6-off `1348ebca`, C7-on `680029d4`, C7-off `38c9c9ac`.

## Missing evidence

Per-fire state deltas inside a multi-fire run; legal reachability of these boards from game start; behavior of bred children after mutation (mutation was off); the 19 report-1 traces still lack waker IDs.

Stop for review. No Pass 2 work.
