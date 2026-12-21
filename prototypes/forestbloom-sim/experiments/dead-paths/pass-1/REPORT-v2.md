# Dead paths · Pass 1 · Report (revision 2)

Revision after the [Codex review](../../../../../memory/2026-12-20-forest-bloom-dead-paths-pass-1-review.md) (handoff `285e736`). First report preserved as [REPORT-v1.md](REPORT-v1.md); initial [SOURCE-REVIEW.md](SOURCE-REVIEW.md) unchanged. Corrected audit in [SEMANTICS.md](SEMANTICS.md). **No new enumeration, game simulation or replay** in this revision: only paced reads of saved data.

## CPU budget

| Work | When | Measured |
|---|---|---|
| `census-direct.mjs` (1 run), `fixtures.mjs` (2 runs: 19 + 19 replay = **38 fixture executions, over the 24 cap**) | first report, owner temperature override | **Unmeasured.** BelowNormal priority only, which does not document compliance |
| Pacer and gate tests (19 synthetic tests) | this revision | short run (< 1 s), not paced |
| `analyze.mjs`, first attempt | this revision | peak **973 ms** CPU in 1 s, **1 pause**, slice halved, avg 0.495. Cause: unpaced families × edges scan. Output discarded |
| `analyze.mjs`, final | this revision | wall 2,958 ms, CPU 1,438 ms, **avg 0.486** of one processor, **peak 528 ms / 1 s**, 0 pauses, 19 slices, 0 accounting failures |

Pacer ([pacer.mjs](pacer.mjs)): process user + kernel CPU against a monotonic clock, 50 ms slices, rest ≥ slice and until wall ≥ 2 × CPU, 1-s check before each rest, 700 ms → 2 s pause and half slice, repeat within 10 s → stop, accounting loss → pause. Note: `process.cpuUsage` counts this process only; the `git` calls for the manifest run as child processes and are not counted.

## Commands

```
node --test pacer.test.mjs gate.test.mjs      # 19 pass
node analyze.mjs                              # writes evidence/
```

Reproduce `out/` (Git-ignored) with `node census-direct.mjs` and `node fixtures.mjs`; **do not rerun without a fixture budget** (cap already exceeded). Input hashes in [evidence/manifest.json](evidence/manifest.json): `rows.json` `e09c719c…`, `traces.json` `333a0385…`, key list `808aadc6…`, 12 `src` prefixes identical to the first report.

## 1B. Coverage and causal map

| Count | Value | Check |
|---|---|---|
| Raw rows | 52,920 | PASS |
| Valid / unsupported / inert / invalid | 17,838 / 33,570 / 1,512 / 0 | PASS |
| Unique keys | 52,920 | PASS |
| Valid soil writers excluded | 378 | PASS |
| Included | **17,460** | PASS |
| Families | 5,328 (each key in exactly one) | PASS |
| Edges (forward + backward scoring) | 28,264, all references resolve | PASS |
| Trigger × target kind vs Codex table | all 14 cells equal | PASS |
| `on activate` effect groups 984 / 408 / 204 / 168 / 168 | equal | PASS |
| Snag remove + age add: 324, each with one remove-only twin | 324 / 324 | PASS |
| Root credit = season gain, all 19 traces | equal | PASS |
| Static soil, all traces | true | PASS |
| Waker IDs in traces | **missing** | FAIL (not recoverable without new runs) |

**Family key:** trigger form, condition presence, exact reach (range + shape, or roots), kind, filter, select, ordered op sequence. **Collapsed** (kept per family in `collapsed`): `every N` value, maturity age L, fixed add/boost amount. These change cadence or size, not which links exist. Reach variants stay distinct (corrected D4).

**Graph form:** families connect through 12 typed ports (events, `T:season`, snag, free cell, card, timer, multiplier, root credit), plus world/player nodes P1, W2, W4, W6. Labels: event, state, spatial, temporal, scoring. Backward scoring edges are separate (`backward: true`). Every family edge is **inferred from a rule** with a source reference; ports carry the fixture IDs that witnessed that link type. No family-level edge is claimed as witnessed.

Files (tracked, outside `out/`): [families.json](evidence/families.json) (2.8 MB, members as row indices in enumeration order), [edges.json](evidence/edges.json) (5.8 MB, includes 324 redundancy pairs), [checks.json](evidence/checks.json), [manifest.json](evidence/manifest.json).

| Trigger | Families | | Role | Families |
|---|---:|---|---|---:|
| every | 880 | | connecting | 3,792 |
| each `on E` (5 events) | 880 each | | preparing | 3,120 |
| always | 48 | | productive | 2,976 |
| | | | amplifying | 24 |
| | | | regulating | 24 |

All 5,328 families are reachable from legal starting actions (planting, timers, age death, board breeding). No cycle lacks an entry point. Connected families per family: min 24 (e.g. `on planted` + add: only boost auras in, root credit out), median 1,944, max 5,280.

## Findings

**Redundant, not inert:** 144 families (324 sentences) of snag remove + age add. The add step returns 0 (`waves.js:56–58`), but the remove still emits `remove`, frees the cell and passes back downstream points. Each matches a remove-only sentence structurally; behavior after breeding or mutation is not established.

**Proven inert within bounds:** the 1,512 classified rows (snag activate/breed, snag age read without remove, roots over snags). The aura-condition branch is unreachable (0); those 3,528 rows are unsupported, not inert.

**Situational blockers:** 2,376 families filter on `conifer` or `flowering`, which no generated candidate carries (all `broadleaf`): they need roster or bred trees. `on activate` needs an activator whose reach and filter cover it. `on remove` needs a snag clearer. Snag families need a surviving snag. Timer −1 does nothing on `every 1`. Activation finds no listener on aura-only trees.

**Meaningful terminal effects:** add to Vitality (direct root credit), boost (including on zero-base relays, F4c), timer shortening on N ≥ 2, snag clearance (frees a cell).

**Unresolved economic questions:** worth of sacrificing a tree for a death chain; linear scaling with same-wave wakers (F2c); lifespan cost of `create child` vs free board breeding.

**Complementary combinations (current words):** remover + snag clearer + `on remove` activator + `on activate` scorer (F1c); several same-wave activators on one high-base scorer; boost aura on a relay hub; timer aura only beside `every ≥ 2`.

**Gaps to investigate:** validator accepts `to` destinations the compiler drops and the engine scores (D2); non-`seeds` reads compute age (D3); no tree word clears a snag except remove on snags; generator varies no genome tags, so tag-filtered families and blight spread are under-tested.

## Missing evidence

Seven controls listed in [SEMANTICS.md](SEMANTICS.md#missing-controls-not-run-no-runs-left): Hawthorn shape pair, simultaneous vs later wakers, early timer activation, aura-off relay, matched timer filler, multi-mode store, in-season replant. Plus waker IDs and state deltas per fire in traces.

## Owner decision

**Approve a new fixture budget (proposed: 14 runs for the 7 paired controls, plus up to 4 replays, logging waker IDs and state deltas) before any targeted family comparison?** Without it the map stays inferred at the family level and the waker-share check stays open.

Stop: Pass 1 review material complete. No Pass 2 work.
