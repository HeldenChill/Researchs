# Dead paths · Pass 1 · Report 3

Follow-up to report 2 under the [controls brief](../../../../../memory/2026-12-20-forest-bloom-dead-paths-pass-1-controls.md). Report 2 preserved as [REPORT-v2.md](REPORT-v2.md) with [evidence-v2/](evidence-v2); report 1 as [REPORT-v1.md](REPORT-v1.md). New evidence in [evidence-v3/](evidence-v3) (tracked, outside `out/`). Engine, census, roster and rules unchanged. Commit `285e736`, Node v24.12.0. Nothing committed.

**Stop reason:** all 18 ledger slots spent. 3 of 7 pairs are valid; 4 pairs were invalidated by my setup errors (below). No retries; new slots need owner approval.

## 1. CPU limiter

The rev-2 limiter missed Codex's case: it reported **567 ms** for a second holding 720 ms because it divided by a longer span. Fixed in [pacer.mjs](pacer.mjs) (rev 3): last-second CPU = CPU since the newest sample at or before now − 1 s (an **upper bound**, not diluted), a sample after every sleep, first partial second checked, `finish()` checks before its final rest, overrun count never decays, no child processes during measured work.

| Run | Result |
|---|---|
| Old limiter, new tests | 7 pass, **6 fail** ([TAP](evidence-v3/limiter-tests-before-fix.tap)) |
| Fixed limiter | **13 pass** ([TAP](evidence-v3/limiter-tests-after-fix.tap), [record](evidence-v3/limiter-record.md)) |

Cases covered: Codex 720 ms, exact 700, below limit (690), first partial second, irregular sampling, missing accounting, accounting loss → stop, final partial slice (rest and burst), second overrun after more than 10 s, 50 ms slices, long-run average, short run.

| Measured run | Wall | CPU | Avg (1 CPU) | Peak 1 s (upper bound) | Pauses |
|---|---|---|---|---|---|
| `analyze.mjs` (map) | 2,192 ms | 1,094 ms | 0.499 | 578 ms | 0 |
| `controls.mjs` (18 executions) | 45 ms | 16 ms | short run | n/a (first partial second 16 ms) | 0 |
| `verify.mjs` | 18 ms | ~0 ms | short run | n/a | 0 |
| Limiter tests (2 runs) | 164 / 94 ms | not captured (`node --test` child) | short runs | n/a | — |

Historical: report-1 census and 38 fixture executions remain **unmeasured** and separate.

## 2. Map corrections (saved data)

Reference checks still pass: 17,460 included, 5,328 families, 324 redundant-step pairs, Codex trigger × kind table, `on activate` groups ([checks](evidence-v3/checks.json)).

- **Reachability withdrawn.** Report 2's "all 5,328 reachable" is retracted. Each family now carries a **possible trigger path** status per tag assumption: `generated` (broadleaf only), `roster` (reaction presets add conifer and flowering), `breeding` (any tag combination). Blocked: **2,376 / 0 / 0**. Example: F957 (`on planted`, range 1, conifer, add) hears planting but finds no target under `generated`. A possible trigger path is not a legal sequence and not the intended effect; only the valid C cases below show those, on synthetic boards.
- **Connectivity renamed `candidateLinks`**: port sharing only, tags, reach and timing unchecked.
- **Return flow split.** The 5,280 backward edges now point to `R:callers` with the static rule (split among actual in-run callers of that fire; root credit only without one). Actual returns are a separate observed graph: [returns.json](evidence-v3/returns.json), built from the new traces. The 19 old traces stay labelled as lacking waker IDs.

## 3. Seven pairs

Ledger [ledger.json](evidence-v3/ledger.json): 14 case slots + 4 replay slots, each logged before engine entry. Waves, Shape D, scalar soil fixed at 0, no soil writers, 5×5, at most 3 seasons, multi mode. All boards are **synthetic setups**; a disabled arm keeps the tree and empties its `do` (hypothetical control, not a legal sentence).

| Pair | Status | Prediction | Observed |
|---|---|---|---|
| C1 Hawthorn square vs cross | **valid** | 15 vs 10 base, same listener | Same listener `t2` woken by `t1` in both; base **15** (cells 1,2 · 3,2 · 3,3) vs **10** (1,2 · 3,2) |
| C2 waker timing | **invalid late arm** | due: 2 wakers, 20; late: 1 waker, 10 | Both arms: S fires once with **2 wakers**, value 20, shares 10/10. Late arm failed: B is `every 1`, and L9 clamps any countdown to N (`season.js:35`), so countdown 3 became due. Due arm confirms same-wave double waking |
| C3 early timer | **invalid both arms** | on: fire at placement, countdown kept | No placement fire in either arm. Caller genome used `on: 'planted'`; the engine event is `'neighbor planted'` (D1 alias, `waves.js:40`), so it never woke. Natural path observed: countdown 3, 2, 1, fire at season 2 end, reset to 3 |
| C4 relay boost | **valid** | 15 vs 10 root credit | on: Q base 0, absorbed 10, own **1.5**, value 15; R absorbed 15, root **15**. off: own 1, root **10**. Scorer outside aura |
| C5 matched timer | **valid** | 4 vs 2 productive fires | on: period 1, 4 fires, all productive (+40). off: period 2, fires seasons 1 and 3 (+20). Willow broadleaf body and alive in both; targets `1,2` each fire |
| C6 store | **on arm failed** | birth, −1 lifespan each, store, usable next season | on: **crash** in `breed.js:90` (`doSteps[0].verb`). My partner tree had an empty `do`; `breed` assumes at least one step. off: no birth, no cost, empty store |
| C7 replant | **invalid both arms** | on: snag cleared, replant accepted at cost 1 | Both arms: K (`on: 'planted'`) never woke, V never removed, placement 2 rejected "cell taken" with state unchanged. Rejection path verified, clearance path not |

Replays: C2-due, C2-late, C4-on, C7-on all **byte-equal** to their cases (same trace hashes). Two of them replay invalid setups.

## 4. Verification

[verify.mjs](verify.mjs) reads saved traces only: trace hashes match the ledger; every waker is in the same run and an earlier wave; value = (base + absorbed) × own × max(1, distinct wakers); equal shares; each caller's absorbed = sum of incoming shares; root credit = Vitality change per run; soil unchanged. **All pass** for the 17 completed executions ([verify.json](evidence-v3/verify.json)). Attribution of state deltas is per run (snapshots at run boundaries); per-fire deltas are not separated when several fires share a run.

## Commands (from this folder, each launched at BelowNormal priority, one at a time)

```
PACER=./pacer-v2.mjs node --test --test-reporter=tap pacer.test.mjs   # regression record, before fix
node --test --test-reporter=tap pacer.test.mjs                        # after fix
node analyze.mjs      # map -> evidence-v3/{families,edges,checks,map-manifest}.json
node controls.mjs     # spends unused ledger slots only; all 18 now spent
node verify.mjs       # -> evidence-v3/{verify,returns}.json
node observe.mjs      # prints prediction vs observation
```

Output hashes (SHA-256 prefixes): ledger `cb58ed88`, verify `03fff92a`, returns `5cfe170c`, families `b5e35860`, edges `c5f33799`, checks `24e3b36f`; input hashes in [map-manifest.json](evidence-v3/map-manifest.json).

## Findings

- **Confirmed by matched pairs:** effect reach after activation changes points (C1); a boost on a zero-base relay changes root credit by its multiplier (C4); timer shortening changes cadence with targets held fixed (C5); two callers in the same wave double a scorer's value and split it (C2 due arm).
- **New engine facts:** an initial countdown above N cannot delay a timer (L9 clamp). `breed()` crashes if either parent has an empty `do`. Legal tree sentences can't produce this (the validator needs at least one step), but synthetic or future genomes could.
- **Still open:** later-wave caller ignored (C2 late), early timer activation in multi mode (C3), store settlement and earliest usable season (C6), in-season replant after clearance (C7).

## Owner decision

**Approve 7 replacement executions (C2-late with B `every 3`, C3 on/off, C6-on with a partner that has one harmless step, C7 on/off, all using `'neighbor planted'`), plus up to 2 replays?** Without them, the later-caller, early-timer, store and replant claims stay inferred.

Stop for review. No Pass 2 work.
