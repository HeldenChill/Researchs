# Dead paths · Pass 1 · Source review (no compute)

Status: **static source review only**. No live HWMonitor feed at preflight (HWMonitor not running; `LOGSPATH` folder `C:\Program Files\CPUID\HWMonitor\logs` absent). Per handoff, no enumeration, fixtures, tests or replays ran. Every claim below is **inferred from a rule** (file:line), none is engine-witnessed yet.

## Inputs

| Item | Value |
|---|---|
| Commit | `3675da5` (handoff named `8a3c343`; newer commit only adds docs) |
| Dirty | `AGENTS.md`, `CLAUDE.md`, handoff memory (docs only, no `src/`) |
| Node | not recorded (no process run) |

SHA-256 prefixes, `src/`: vocab `66ECDB5CC377`, rules `E2BA18E5E7D5`, waves `7292BF533231`, season `AB39164A1FA2`, boardbreed `9C80BE1F5A7C`, economy `BB5E15EBF5C0`, presets `1102DD3086C7`, reach `614B5D78B971`, breed `3367EC83DBD9`, board `E52EC86AABA4`, soil `7D59D60F4C62`, config `DAFFFC48B673`.

Generator bounds `experiments/tree-generation/lib.mjs:12`: 10 when × 3 condition × 7 reach × 6 target × 3 select × 14 do = **52,920** raw. Matches historical count by arithmetic; status split not recomputed.

## 1. Word inventory (23 `WORDS`)

| Id | Word | Slot | Tree engine | World/player use | Notes |
|---|---|---|---|---|---|
| FBW-6 | every N | WHEN | yes, `tickTimers` season.js:32 | W1–W13 hardcoded | fires only at season end (multi: `endSeason`) |
| FBW-7 | always | WHEN | aura, rules.js:17 | W5 | never fires; read by `multiplier`, `effectiveN` |
| FBW-18 | on E | WHEN | planted, death, remove, activate, birth | P1–P3 `choose` | `choose` has no tree listener |
| FBW-19 | reaches C L | CONDITION | self age only (`when.mature`) | W2, W3, W6, W13, P1, P2 | target, `not`, other counters unsupported for trees |
| FBW-8 | range r | REACH | yes, `reach.js` | W4 then | shapes, parts, range 0 supported in engine; generator omits 0, 3, all, parts |
| FBW-9 | roots | REACH | fired: yes; aura: runs as range 1 | — | hears only at distance 1, acts on network (waves.js:24) |
| FBW-20 | in P | REACH | no | W1–W13, P1–P3 | world/player only |
| FBW-21 | event | REACH | no | W3, W7 | world only |
| FBW-22 | of K | KIND | trees, snags (via `deadwood` tag), cells (soil only) | cards (world/player) | no `kind` field for snags in engine |
| FBW-10 | tags T | FILTER | yes | W4 `mine` | snag filter: any snag matches (extra tags ignored), rules.js:45 |
| FBW-11 | pick N by W | SELECT | random; oldest only with create child | `handSize`, player | `by` not stored; chosen by step type |
| FBW-1 | add | DO | vitality, soil | W1, W6–W9, W12 | see D2 |
| FBW-2 | boost | DO | aura only | W5 | fired boost silently skipped, waves.js:130 |
| FBW-3 | change | DO | needs op | — | carrier for remove/create child/create copy |
| FBW-13 | remove | DO | tree → snag + `death`; snag → clear + `remove` | W2, W4, W10, W13, P1, P2 | waves.js:154 |
| FBW-12 | create child | DO | yes, both parents −1 lifespan + cooldown | W6 board breed | `to` ignored by engine (D6) |
| FBW-23 | create copy | DO | no | W11, P1 | world/player only |
| FBW-4 | activate | DO | yes, target fires `every` + `on activate` | — | heard only by target (D4) |
| FBW-5 | modify | DO | aura only | W3, W4 | needs `what` |
| FBW-14 | timer | DO | aura `modify timer`, min 1 | — | positive `by` legal (lengthens) |
| FBW-24 | tags (modify) | DO | no | W3, W4 | world only |
| FBW-15 | read V × k | AMOUNT | `target age`, `seeds` | many | other reads compute age (D3) |
| FBW-17 | to C | TO | soil, potential | many | other counters score as vitality (D2) |

`SOIL_WORDS` (transfer, convert): excluded, v1 only. Fixtures use `soilModel: 'scalar'`.
Values not words: events (6), places (4), kinds (4), counters (8), choosers (3), shapes (3).

## 2. Engine vs grammar discrepancies

| Id | Finding | Source | Effect on study |
|---|---|---|---|
| D1 | Grammar `planted` = engine `neighbor planted`; L6 enforced by `sourceId` check | waves.js:40, lib.mjs:53 | alias only |
| D2 | `add` with `to` other than soil/potential (age, cooldown, lifespan, energy, placements, vitality) **adds Vitality** | waves.js:62, soil.js:55 | silent meaning change; generator never emits these, so not in census. Flag as unsupported if bounds widen |
| D3 | Any `read` except `seeds` computes `target age × times` | waves.js:58 | silent meaning change for `read target.lifespan` etc. Snag target age = 0 |
| D4 | `on activate` heard only when the listener is itself the activated target; reach ignored | waves.js:38 | Hawthorn's `range 1` does nothing. Doc 12 FBW-18 says "in reach". Relay family = target-only |
| D5 | Fired `boost`/`modify` skipped without fizzle | waves.js:130 | generator marks unsupported; correct |
| D6 | `create child` `to` ignored; child destination set by mode (single `settleBirths`, multi store) | season.js:108, economy.js:35 | `to` collapses; all values equivalent |
| D7 | `always` aura ignores `when.mature` and source `asleep` | rules.js:17 | sleeping sprouts project auras; generator flags only aura+modify+condition as inert, aura+boost+condition is `unsupported` in compile; consistent |
| D8 | Snag filter matches any snag when `deadwood` present | rules.js:45 | blight vs clean snag cannot be targeted |
| D9 | Under `scoring: 'd'` each tree fires **once per run**, key = tree id, timer seeds pre-marked | waves.js:34, 66, 107 | an activated tree that already timer-fired adds a waker, no second fire |
| D10 | `pick` chooser fixed by step: oldest iff create child, else random | rules.js:47 | `by` collapses |
| D11 | Board breeding (W6) emits `birth` but costs no lifespan; tree `create child` costs both parents 1 lifespan | boardbreed.js:28, waves.js:161 | matches W7 O2 |
| D12 | Snag rot clears snags with **no event**; default off (`Infinity`) | season.js:61, config.js | default: only tree `remove` on snags frees cells |
| D13 | Blight-spread deaths emit `death` in end-of-season run with `affectedId` null | season.js:50, 96 | listeners hear them like age deaths |
| D14 | `inertReason` reachable case "aura condition dropped" is shadowed: compile already rejects `always` + condition | lib.mjs:66, 111 | dead code in classifier; inert count from that reason should be 0 |

## 3. Producer/consumer index (inferred)

```mermaid
flowchart LR
  P1[player plant] --> EP[planted event]
  T[every N timer] --> F[fired rule]
  EP --> F
  F --> ADD[add vitality]
  F --> ACT[activate]
  ACT --> EA[activate event to target]
  EA --> F
  F --> RMT[remove tree]
  RMT --> ED[death event]
  RMT --> SN[snag on cell]
  AGE[age or blight death] --> ED
  AGE --> SN
  ED --> F
  F --> RMS[remove snag]
  SN --> RMS
  RMS --> ER[remove event]
  RMS --> FREE[cell plantable]
  FREE --> P1
  ER --> F
  F --> CC[create child]
  BB[board breed] --> EB[birth event]
  CC --> EB
  CC --> STORE[store card]
  STORE --> P1
  EB --> F
  AURA[always aura] --> MULT[multiplier]
  AURA --> TIM[timer length]
  MULT --> ADD
  TIM --> T
```

| Event or state | Producers | Consumers |
|---|---|---|
| planted | P1 only | `on planted` in reach, not self |
| death | tree `remove` on tree; age; blight | `on death` in reach of cell |
| remove | tree `remove` on snag | `on remove` in reach |
| activate | tree `activate` | the target only (`every` + `on activate`) |
| birth | tree `create child`; board breed | `on birth` in reach of parent cell |
| snag | any tree death | tree `remove` on snags; blocks planting; blight spread (blight snags) |
| multiplier | `boost` aura, scalar soil, graft level | `add` to Vitality only (L8) |
| timer length | `modify timer` aura | `every` rules |
| store card | births | P1, P2 (energy) |

## 4. Candidate structural observations (to verify with fixtures)

- **Terminal by design:** `add` vitality, `boost`, `modify timer` emit no event. Valid ends, not dead ends, if a scorer is in reach.
- **Likely dead:** `on activate` with any reach > 0 adds nothing over reach 0 (D4); reach variants collapse into one family.
- **Likely dead:** `kind snags` + `activate` / `create child` / `read target age` (already inert in generator).
- **Situational:** `on remove` needs a snag clearer in reach of the snag cell; only snag-`remove` rules produce it (D12).
- **Situational:** `on birth` needs a ready adjacent pair (board) or a `create child` tree.
- **Cycle without entry check:** activate ↔ `on activate` relays need an outside timer or planted trigger; D9 caps each tree to one fire per run.
- **Harm that helps:** young-tree `remove` makes blight snag → spread kills kin next season → more `death` events (D13).

## 5. Legal constructs the generator omits

range 0, 3, `all`; multi-part reaches; `pick` > 1; multiple conditions; `read seeds`; `add` to non-vitality counters (D2); multiple filter tags; `modify timer` positive; boost amounts other than 0.5/1; mixed fired steps (e.g. activate + add); varied genome tags (all candidates `broadleaf`, so kin filters and blight spread are under-sampled).

## 6. Next, once a validated feed exists

1. Build monitor + mock tests (synthetic stream) per handoff thresholds.
2. Live preflight, then stream `enumerate()` through `classify()` in batches; confirm D14 zero count.
3. ≤24 fixtures for the six interaction rows; priority checks: D4, D9, D12, D2.
