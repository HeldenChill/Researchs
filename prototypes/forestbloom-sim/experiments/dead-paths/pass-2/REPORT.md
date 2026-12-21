# Dead paths · Pass 2 · Report

Run under the [Pass 2 handoff](../../../../../memory/2026-12-20-forest-bloom-dead-paths-pass-2-opus-handoff.md) and the [standing CPU budget](../../../../../memory/2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first). Engine, roster, rules and Pass 1 evidence unchanged. New files only in this folder. Commit `285e736` with the existing local changes, Node v24.12.0. Nothing committed.

**Stop reason:** budget complete. 48 of 48 histories, 23 of at most 48 decisions, 230 of at most 480 continuations, 4 of 4 replays. 0 failed slots, 0 retries, 0 pacer pauses. Audit passes.

## Bottom line

- **Availability depends on setup.** With ordinary farmer play, a full opportunity appeared in **4 of 24 histories** and at 4 of 576 checkpoints. The deliberate builder produced one in **19 of 24 histories** and at 53 of 576 checkpoints. Its median first opportunity was season 13.
- **Execution is reliable.** All 23 nominated triggers killed the victim and cleared its cell in the same placement run. All 23 successors were then planted on the vacated cell at the normal cost.
- **Only the immediate payoff is reliable.** In deliberate histories, Replant beat Keep right after the decision actions in **19 of 19** cases (median +60). By 3 to 12 season ends, every comparison is close to a coin flip, and signs often reverse between 6 and 12 ends.

## 1. Locked before measuring

- [manifest.json](evidence/manifest.json) was locked before any study seed ran and records code hashes, configuration, seeds, policies, scan stages, priorities, tie breaks, plan definitions, horizons and stopping rules. `run.mjs` refuses to start if any hashed file has changed.
- **Configuration:** `makeState` defaults with board 8, multi-season mode, waves, scoring D, the reaction preset set, scalar soil and mutation 0. Alder is removed from the pool before any draw, which leaves 10 presets. Soil was checked after every season and stayed zero. A nonzero value would have failed the slot.
- **Limiter:** [13 of 13 tests pass](evidence/limiter-tests.tap), run serially before any other work.
- **Preflight:** [10 of 10 tests pass](evidence/preflight.tap). They check:
  - configuration, roster and runtime trigger names
  - `farmerLoop` hash-equal to `BOTS.farmer`
  - clone independence and replay from seed
  - matched draws that leave the arm's own RNG untouched
  - costs 0, 1 and 2 on a game with earned seeds; a seed used as payment cannot be planted; duplicate payment is rejected
  - the handoff layout geometry for route B
  - route A costs of 0, 1 and 2
  - paired accounting on synthetic records
  - a crash smoke test on non-study seed 9

  Synthetic boards appear only in these tests.
- **Ordinary play:** each season the ordinary history also ran `BOTS.farmer` on a clone. The resulting state hash had to match before play continued, and every season matched.

## 2. Availability (native draws, 24 seasons per history)

| | Ordinary (farmer) | Deliberate (builder) |
|---|---|---|
| Histories with an opportunity | **4 / 24** | **19 / 24** |
| Checkpoints with an opportunity | 4 / 576 | 53 / 576 (route A 35, B 18) |
| First opportunity, seasons | 10, 12, 21, 23 | 7–23, median 13 |
| Later opportunities in the same history | 0 | 34 |
| Checkpoints with an ambiguous fig target (never nominated) | 13 | 0 |

Each history's furthest nested stage across all its checkpoints ([availability.json](evidence/availability.json)):

| Where the chain broke (histories with no opportunity) | Ordinary | Deliberate |
|---|---|---|
| unique target (fig present, no single victim) | 1 | 3 |
| legal trigger (no waker network holding the fig) | 6 | 1 |
| expected clearer (no Rowan-type tree covering the victim) | 6 | 1 |
| payable seeds | 7 | 0 |

Under ordinary play, most checkpoints show no candidate at all: 404 of 576 checkpoints. Seeds are the last missing link in 7 histories because the farmer spends seeds on extra placements every season.

Builder notes:
- The builder missed a wanted template card in a median of 12 seasons.
- It switched to its second anchor in all 24 histories. The usual cause was a template cell blocked by a snag that no clearer covered.
- Builder rows also count every tree death before the decision.

So the opportunity is reachable from an empty board without supplied seeds, but mostly through deliberate preparation.

## 3. Execution from the frozen decision

All 23 decisions were rebuilt from their seed by replaying the legal prefix, and each matched its recorded hash before branching ([decisions/](evidence/decisions)). The ledger records each arm's entry state as the decision hash.

- **Trigger:** 23 of 23 killed the victim. Rowan then cleared the snag in the same run, and the site opened. Example: in [deliberate 2212](evidence/traces/C_H_deliberate_2212_native_replant.json), the Linden trigger woke Aspen t12 in wave 1. Aspen activated the Strangler Fig t14 in wave 2, which removed the Oak at (4,1). In wave 3, Rowan t8 heard the death, removed the snag and scored 20. That 20 was absorbed by its waker t14, giving the run total of 70, which was credited to root t12.
- **Successor:** placed on the vacated cell in 23 of 23 cases (costs 0, 1 or 0, 1, 2 as predicted). **Zero-immediate-score examples:** the successor scored +0 in 22 of 23 cases, and route A's fig placement always scored +0.
- **Keep and Wait rarely reached a natural death.** In deliberate native runs the victim died as follows:

  | Arm | Fig | Blight | Age |
  |---|---|---|---|
  | Keep | 6 | 4 | 9 |
  | Wait | 5 | 4 | 10 |

  The Fig and blight deaths are competing removals, not natural waits. The reserved successor was always a hand card, so it expired every time. Wait then used hand card 0 on the vacated cell (handoff rule). In 5 of 19 native runs the victim's cell never became free within the horizon.
- **Ties:** in 2 deliberate decisions (2202 and 2207), Keep and Wait had identical actions and outcomes. In both, the Fig killed the victim at the decision season's end and the cell opened the next season. One ordinary decision (2224) was the same.

## 4. Paired outcomes (Replant minus rival, cumulative Vitality from the checkpoint)

Rows: comparisons. Cells: median [range] wins/ties/losses. Full rows in [paired.json](evidence/paired.json).

**Deliberate, 19 decisions**

| Comparison | Draws | After actions | 1 end | 3 ends | **6 ends (primary)** | 12 ends |
|---|---|---|---|---|---|---|
| site (vs elsewhere) | native | 0 [−25, 0] 0/14/5 | 0 9 losses | 5, 10/2/7 | **0 [−698, 395] 9/1/9** | 40, 13/1/5 |
| | matched | same | same | 20, 13/2/4 | **20 [−385, 343] 12/1/6** | −38, 9/0/10 |
| cost (vs save) | native | 0, all ties | 0 | 10, 11/2/6 | **0 [−225, 548] 9/1/9** | 0, 9/1/9 |
| | matched | | | 20, 12/0/7 | **20 [−1189, 255] 11/0/8** | −3, 9/0/10 |
| strategy (vs keep) | native | **60 [40, 165] 19/0/0** | 35, 13/4/2 | −5, 9/0/10 | **−5 [−1835, 645] 9/0/10** | −60, 9/0/10 |
| | matched | same | same | 0, 9/1/9 | **10 [−2234, 500] 10/0/9** | −145, 8/0/11 |
| timing (vs wait) | native | 60, 19/0/0 | 35, 13/4/2 | 40, 11/0/8 | **43 [−743, 678] 12/0/7** | −235, 8/0/11 |
| | matched | | | 85, 13/0/6 | **145 [−605, 560] 12/0/7** | 34, 10/0/9 |

Sign reversals between 6 and 12 ends: 4 to 10 of 19 decisions per comparison and draw condition.

**Ordinary, 4 decisions.** At 6 ends, Replant led in every comparison and draw condition except cost: 4/0/0 for site, strategy and timing under both draw conditions. Cost went 3/0/1 under both, with medians of +763 native and +145 matched. At 12 ends the native strategy comparison split 2/0/2, and three seeds reversed sign. These boards are dense, chains are large and n is only 4.

**Draw control.** Native hands diverged between arms in all 23 decisions, usually by the second season end (median end 2). Matched hands were identical across all 5 arms in all 23 decisions. Matched draws moved the deliberate medians toward Replant, but the win counts stayed close to even.

## 5. Where the value came from (exploratory)

- **Immediate gain** comes from the trigger run: Fig scores 10 × the victim's age, Rowan adds 20, and both flow up to the root waker. Planting the successor scores nothing at once.
- **A broadleaf successor beside a living Fig becomes its next victim.** Of 10 broadleaf successors, 8 were removed by the same Fig within 2 ends. None of the 13 non-broadleaf successors was killed by the Fig; 12 lived to old age and 1 died of blight. The successor's tag is a visible cue for its own survival. It did not predict the 6-end site value, which ranged from −305 to +850 for broadleaf and −698 to +1298 for non-broadleaf successors. A repeated Fig kill re-scores Fig and Rowan, so the dead path keeps paying small amounts.
- **Late divergence** is dominated by Aspen and Yew root credit and by births. In deliberate 2212, Elsewhere had 35 births to Replant's 19. Its Aspen credit was 4118 to 1280, giving a 12-end lead of +1644. In deliberate 2205, Replant's successor Rowan sat inside the network and Aspen credit was 1965 to 1215. The later swings follow network shape, births and draws, not the replant itself.
- **Seed cost:** route A uses 3 seeds and route B uses 1. Save, which keeps those seeds, ties or beats Replant in about half the cases by 6 ends.

None of this establishes player enjoyment or a universal strategy.

## 6. Audit

`node audit.mjs` ([audit.json](evidence/audit.json)) works from saved evidence and passes with 0 failures. It checks:
- the ledger: no duplicate keys, every slot done, output hashes match files, budget respected
- legal costs 0, 1, 2 … in every accepted play
- that no seed is paid twice or planted after being paid
- branch entry equal to the decision state
- matched hands equal in all 23 groups
- root credit, and player plus auto gain, each equal to the Vitality change in all 230 arms
- full sample sets, no wave-cap hits, and a decision record consistent with its history

The **4 exact replays** from seed are byte-equal: deliberate 2205 replant (largest positive site comparison), deliberate 2212 replant and elsewhere (largest negative), and ordinary 2210 replant. Their [chain traces](evidence/traces) include waker IDs.

## CPU

| Run | Wall | CPU | Peak 1 s (upper bound) | Pauses | Note |
|---|---|---|---|---|---|
| Limiter tests | 238 ms | not captured (test runner) | — | — | short run |
| Preflight tests | ~110 ms | not captured | — | — | short run |
| `run.mjs` (all slots) | 7254 ms | 3594 ms (0.495 of one CPU) | **610 ms** | 0 | one below-normal-priority process, 54 slices |
| `analyze.mjs` | 72 ms | 108 ms | — (first partial second 31) | 0 | short run |
| `audit.mjs` | 295 ms | 125 ms | — (first partial second 125) | 0 | short run |

No parallel jobs or child processes. No overruns or accounting failures.

## Files and hashes

- **Scripts:** `lib.mjs`, `manifest.mjs`, `run.mjs`, `analyze.mjs`, `audit.mjs`, `preflight.test.mjs`
- **Evidence** (3.4 MB, outside `out/`): `manifest.json`, `ledger.json`, `histories/` (action logs and per-checkpoint scans), `decisions/`, `continuations/` (compact paired data), `traces/`, `availability.json`, `paired.json`, `audit.json`, CPU records and TAP files

SHA-256 prefixes:
- scripts: lib `c7beba6e`, run `0b28745e`, manifest.mjs `e2060d25`, analyze `c113130a`, audit `a1f7672e`, preflight `ecf0c276`
- evidence: manifest `f487a67e`, ledger `ba96828f`, availability `bab7b55f`, paired `80c48617`, audit `0dc81d4b`

Ledger `outputHash` values use `lib.sha`, which hashes the JSON form of the file buffer. They are stable and audit-checked, but they are not plain file SHA-256 values.

Deviations and limits:
- `analyze.mjs` and `audit.mjs` were written after the run and are not in the manifest. They only read evidence.
- The scan allows the waker itself to be the victim (ordinary 2201, 2210). That is legal play and is kept as locked.

```
node --test --test-concurrency=1 --test-reporter=tap ../pass-1/pacer.test.mjs
node --test --test-concurrency=1 --test-reporter=tap preflight.test.mjs
node manifest.mjs   # refuses to overwrite
node run.mjs        # resumable; spent slots are skipped
node analyze.mjs && node audit.mjs
```

## Owner decision

**Should clear-and-replant count as a short-term tactic only?** The evidence for this reading:
- it is reachable from an empty board, mostly when deliberately prepared
- it executes reliably, with 23 of 23 sites opened
- it pays immediately, with 19 of 19 early gains
- it shows no reliable advantage by 3 to 12 season ends under either draw condition

The alternative is to treat the missing long-run payoff as a gap the design must close. Answering yes keeps the study's conclusion at "tactic". Answering no means the long-run payoff needs a design change before any further dead-path work.

## Corrections after review (2026-12-20)

Added after the [independent review](../../../../../memory/2026-12-20-forest-bloom-dead-paths-pass-2-review.md), which supersedes this report where they differ. Claude checked each item against saved evidence. The text above is unchanged. The owner approved the review's recommendation: keep current mechanics, balance and 23 core words. Pass 2 is closed and no Pass 3 is approved.

- **The immediate gain belongs to the trigger.** Save makes the same trigger and keeps all of the early gain: Replant minus Save is 0 right after the actions in 19 of 19 cases. Keep and Wait scored 0 at that point in all 23 decisions.
- **Keep was over-restricted.** It bars every cell beside any waker, including unrelated Aspens, so the strategy comparison favours Replant.
- **Ordinary 2224:** the Oak successor was accepted and scored +130 during placement, but no tree remained when play returned. `run.mjs` reads the successor ID after reactions, so its ID and fate are null. It is not a survivor. Of 23 accepted successors, 22 were present immediately after placement. Of 10 broadleaf successors, 8 were removed by the same Fig by end 2, 1 vanished during placement and 1 died of age.
- **Reversals:** 2 ordinary native Keep comparisons reversed between 6 and 12 ends (2201 and 2216), not 3. The analysis counts a move to or from zero as a sign change.
- **Ambiguous targets:** route A records ambiguous sites separately when it also finds a unique one. That adds at least 16 ordinary and 8 deliberate checkpoints to the counts of 13 and 0. The scan stops early, so the stage where a chain broke does not list every missing prerequisite.
- **Routes differ.** At 6 ends the site comparison had a median of +40 native and +5 matched for route A (Fig newly planted, 11 decisions), and −55 native and +27.5 matched for route B (Fig already present, 8 decisions).
- **Scoring:** a root's total includes credit from its whole network. In ordinary 2210, Fig and Rowan supplied only 30 of the 360 points.
- **Audit scope:** the replays compare final snapshot hashes; they do not prove the full traces were byte-equal. The replays had no ledger slots before they ran. The preflight tests exercised study seeds before the manifest was locked, and the saved TAP output predates the manifest. No outcome-based selection was found.
- **CPU:** test CPU was not recorded. `analyze.mjs` finished pacing before it wrote and hashed its results. Full compliance with the CPU budget cannot be certified.
