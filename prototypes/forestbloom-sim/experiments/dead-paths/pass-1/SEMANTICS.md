# Dead paths · Pass 1 · Corrected semantic audit (1A)

Supersedes the claims marked below in [SOURCE-REVIEW.md](SOURCE-REVIEW.md), which is kept unchanged as history. Its temperature-feed blocker is obsolete (handoff, CPU budget).

Source at commit `285e736`; `src/` identical to `3675da5` (hashes in [manifest](evidence/manifest.json)). Line numbers are `src/` files.

Labels: **G** grammar limit (`vocab.js` validator), **C** compiler rejection (`tree-generation/lib.mjs` `compileTree`), **R** runtime behavior (engine), **O** generator omission (`BOUNDS`).

## Corrections to the initial review

| Initial claim | Correction | Kind | Source |
|---|---|---|---|
| FBW-6: `every N` fires only at season end | Timer countdown fires only at season end (single: `runSeason`; multi: `endSeason`). Separately, a mature, awake tree's `every` rule **also answers an explicit activation** when the tree is the activation target. Activation does not reset or advance the countdown. | R | waves.js:37–39; season.js:32–36; economy.js:24 |
| D4: Hawthorn reach redundant, reach variants collapse | **Wrong.** Activation picks the listener by target ID (reach plays no part in *hearing*). After waking, the rule's own reach picks effect targets: Hawthorn `range 1 add 5` scores 5 base per living tree in range. Reach variants are distinct families. Intended rule (doc 12 FBW-18 "fires when event E happens in reach") differs only at the hearing stage. | R | waves.js:39, 118; rules.js:39–46 |
| D7/D14: conditional aura status | `compileTree` rejects **every** `always` sentence with a condition (boost and modify alike) before `inertReason` runs, so they are **unsupported**, never inert (3,528 rows). The "aura condition dropped" branch of `inertReason` is unreachable (0 rows). Runtime fact kept: `auras()` ignores `when.mature` and `asleep`. | C, R | lib.mjs:64–66, 111; rules.js:17–28 |
| D9: later callers become wakers | Under Shape D (`once`), the `answered` key is the tree ID alone. A caller becomes an extra waker **only while the listener is due in the wave being collected** (`waveDue`, rebuilt before each wave and each run). A caller in a later wave is dropped silently. A timer seed is marked answered but never entered in `waveDue`, so it **cannot gain any waker**. | R | waves.js:34, 43–50, 105, 107, 168 |
| D9 scope lifetime | `answered` lives for one scope. Single mode: one set for the season (planted + timers + end run share it). Multi mode: a fresh set per placement, and one set shared by the season-end timer run and the deaths/births end run. A tree that fired in the timer run cannot fire again in the end run. | R | season.js:76, 83, 97; economy.js:14, 25, 31 |
| L8 "multiplier scales only add to Vitality" | In Shape D, `value = (base + absorbed) × own × m`. A relay with **zero base** still multiplies the points it absorbs from downstream. So a boost on a pure relay changes root credit. | R | waves.js:89–96 |
| Blight spreads next season | Depends on timing. A young tree removed in a **main run** (placement or timer) becomes a blight snag at once; `ageAndBlight` later in the **same season end** reads all blight snags, so spread happens that season if the snag survives the run (no clearer fired on it) and a living tree in range 1 shares a non-deadwood tag. A tree removed in the **end run** (after `ageAndBlight`) spreads next season. Trees blighted by spread become blight snags but spread no further that season (one ring). | R | season.js:9–18, 42–58, 92–97 |

Kept from the initial review (unchanged): D1, D2, D3, D5, D6, D8, D10, D11, D12, D13.
D2 refined: the validator accepts `add … to cooldown` (G allows it), `compileTree` drops `to` unless it is `soil` (lib.mjs:95), and the engine scores any non-soil `add` as Vitality (waves.js:62). Fixture F7 built a genome directly and **bypassed the compiler**, so it shows only the engine layer.

## Per-family semantics (engine vs intended)

| Stage | Engine | Intended (doc 12) where different |
|---|---|---|
| Trigger | `every N`: countdown at season end; also explicit activation. `on E`: listener hears if event cell in its reach (roots: distance 1). `on activate`: only when it is the target. | `on activate`: in reach |
| Eligibility | awake, alive, `age ≥ mature`; once per tree per scope (Shape D) | — |
| Effect reach | rule reach from the listener cell; roots = living network | — |
| Selection | tags filter; `deadwood` = any snag; pick N random, oldest if create child | `by` is a free choice |
| Operations | apply order add, boost, modify, activate, create child, remove; locked targets fizzle | — |
| State changes | tree remove → snag (blight if young); snag remove → empty cell; create child → born list; parents −1 lifespan | — |
| Events | death, remove, activate, birth; planted from player | — |
| Scoring | Shape D reverse pass, root credit once, value split equally among in-run wakers | — |

## Fixture evidence: corrected reading (1C)

The 19 saved traces come from the first run. The first report's replay re-ran all 19, so **38 fixture executions** were used against a 24-run cap. There is no separate replay ledger. No new runs were made for this revision.

| Trace | Corrected interpretation |
|---|---|
| F1a | Death then Rowan clears the snag (+20). Plantability was probed **after the season**; no in-season replant was tested. |
| F1b | Three Remover fires, zero Vitality; blight snag remains (no clearer, no kin to spread to). |
| F1c | Total 30 = Rowan 20 + Hawthorn 10. Hawthorn hits **two** trees in range (10 base). |
| F2a | Hawthorn hits **three** trees (15 base). Board differs from F1c; the difference is target count, not listener choice. |
| F2b | An aura tree has no `every`/`on activate` rule, so activation finds no listener. Pairing dead, not the word. |
| F2c | One Scorer fire, 2 wakers in the same wave, value 20 split 10 each. For fixed inputs value scales linearly with distinct in-run waker count. |
| F2d | Hawthorn not targeted, so not a listener. Says nothing about reach at the effect stage. No gameplay decision about wider activation follows. |
| F3a / F3c | F3a 4 fires (3 scoring), F3c 2 fires (none scoring). Willow is broadleaf and inside Oak's filter; F3c's filler is a conifer outside it. Score difference is **not** cadence alone. |
| F3b | Timer at minimum: −1 has no effect. Classify the pairing (aura `modify −1` + `every 1`), not the word. |
| F4c | Zero-base relay returns 15 = 10 absorbed × 1.5. **No matched relay-off control** was saved. |
| F5a–c | Single-season mode, hand settlement. Store outcome in multi mode **not established**. |
| F7 | Engine-only evidence (direct genome); see D2 refinement. |

## Missing controls (not run; no runs left)

1. Hawthorn shape pair: same listener, two orthogonal + one diagonal neighbor, range-1 square vs cross (expect 15 vs 10 base).
2. Simultaneous vs later callers on one listener (waker count 2 vs 1).
3. Activation of a timer before its countdown expires (fire now, countdown unchanged).
4. Aura-off relay control for F4c (expected 10 vs 15).
5. Matched timer control: same filler tags with and without Willow.
6. Multi-mode store checks for birth (store card, availability next season).
7. In-season replant after snag clearance (multi mode, second placement).
