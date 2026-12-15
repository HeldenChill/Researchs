# Combolands Pass 2 Chain-Slice Simulator Implementation Plan

> **Status 2026-12-15:** Tasks 0 to 9 done (83 tests green). Task 10 open: no sweep finished (first run too slow; 10-seed parallel run killed after 29 min, cause unknown). Resume from [the session memory](../../../memory/2026-12-15-combolands-pass2-simulator-session.md) section "Next session": diagnose one greedy-grown run before any large run. Deviations are in `.superpowers/sdd/2026-12-15-combolands-sim/progress.md` and the memory file.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (inline; project rule `skip-subagent-driven-development.md` bans the other). Steps use checkbox (`- [ ]`) syntax. Tick a box only when you observed the result; otherwise write `PENDING: <reason>`.

**Goal:** A Node simulator that runs the 27 Industrial and Neutral Combolands buildings as data rows over the CL-5 words, and reports chain share (with split), best-cell versus random-cell cascade, cap saturation and rows that fall outside the words.

**Architecture:** Rows are plain data. One interpreter (`week.js`) runs a week in the order of file 03 section 5.1. Every run is logged with its kind (base, activate, signal). Measures read only the log and a pure prediction.

**Tech Stack:** Node 24, ES modules, `node:test`, no dependencies.

**Spec:** `.cursor/plans/design/2026-12-15-combolands-sim.md` (approved 2026-12-15). Also read `docs/explorations/combolands-logical-space/03-basis-state-action-operators.md` section 5, `08-primitives-and-interaction-depth.md` section 1, and the source rules `docs/explorations/combolands-logical-space/source/buildings-guide-industrial-neutral.txt`.

## Header rules

- Implement in order. Never skip an "expect FAIL" step.
- **Never change an expected value to make a test pass.** If you think a value is wrong, stop and report with your working.
- If a "replace this exact text" anchor is not found, stop and report.
- No `git commit` unless the owner asks. Checkpoint with `git status --short`.
- No push, reset, checkout, clean, deletes outside `prototypes/combolands-sim/`, no installs.

## Global Constraints

- Location `prototypes/combolands-sim/`; Node 24; plain JavaScript ES modules (`"type": "module"`); no dependencies; tests with `node --test`.
- Word set frozen (CL-5): things `cell`, `piece`, `counter`; when `placed`, `every N weeks`, `on signal`; select `reach`, `filter`, `connect`; do `add`, `boost`, `change`, `activate`, `modify`; limits `cap`, `placement rule`. No other word. A row that needs more goes in `src/rows/custom.js` and is listed in the report.
- Range rule: a tile `(dx, dy)` is in range `r` when `dx*dx + dy*dy < r*(r+1)` and it is not `(0,0)`. Tile counts for r = 1 to 8 must be 4, 20, 36, 60, 96, 136, 176, 220 (probed 2026-12-15; r=1 gives the 4 orthogonal tiles). Adjacent = the 8 surrounding tiles.
- Week order (03 section 5.1): place, on-create of the new building, end-of-week due buildings by tier (earliest, slightly early, standard, slightly late, latest) with seeded random order inside a tier, last-in first-out queue, enchantment, calendar (timers minus 1, per-building runs reset to 0).
- Cap: default 10 runs per building per week; Factory 1. A run counts against the cap only if its value is positive, unless the row sets `countsWhenZero`. Hard stop at 100 000 runs in a week = failure.
- Defaults (Claude assumptions, all in `config`): island 16 × 16, border Ocean, interior Ground or Sand half each, dense variant Forest 10% Rocks 10%, sparse variant 5% and 5%; hand 3 uniform over the 27; 80 weeks; enchantment 1; gold, rerolls, removes and packs are counters only.
- Switches: `cq7` in `atRun` | `atWeekEnd`; `cq8` in `pushAll` | `resolveEach`.
- Thresholds (frozen, do not edit after results): custom rows 0 means closed; chain share median ≥ 30% at weeks 25 to 48; "depth sits in chains" only if the **activate** share alone has median ≥ 30%; I6 median best ≥ 3 × median random (random clamped to at least 1); branching ratio lower bound 0.7 only; cap saturation fail if ≥ 50% of runnable buildings at cap in weeks 57 to 80. Sampling 200 seeds per switch combination and island variant, 50 if a full report takes over an hour (say so in the report).

## Review Focus

Failure modes the spec implies; each has a test in the named task.

1. A building is removed while still in the queue (Sewer, Nitrary) → the queued run is skipped, no crash (Task 4).
2. Two buildings activate each other → stops at the caps, runs at most 20 (Task 4).
3. No legal cell for any card → the week passes, no crash (Task 7).
4. Simulating a candidate move must not change the real state; same seed gives the same log (Tasks 2 and 7).
5. Week with actual score 0 or less → chain share skipped and counted, never NaN or Infinity (Task 8).

## Files

```mermaid
flowchart TD
    rng[rng.js] --> state[state.js]
    geo[geometry.js] --> state
    state --> island[island.js]
    state --> words[words.js]
    words --> week[week.js]
    rows[rows/industrial.js and neutral.js] --> week
    week --> agents[agents.js]
    week --> measures[measures.js]
    agents --> measures
    measures --> run[run.js CLI and report]
```

| File (all under `prototypes/combolands-sim/`) | Responsibility |
|---|---|
| `package.json` | `type: module`, script `test` = `node --test` |
| `src/rng.js` | seeded random |
| `src/geometry.js` | range, adjacent, orthogonal tiles |
| `src/state.js` | grid, pieces, events, clone, create and remove |
| `src/island.js` | generated islands |
| `src/words.js` | selection and derived values (tags, Mult, range, wait, neighbours, placement legality), word validator |
| `src/week.js` | `playWeek`, queue, caps, log |
| `src/rows/industrial.js`, `src/rows/neutral.js`, `src/rows/custom.js` | data rows; custom escapes |
| `src/agents.js` | hand, legal moves, random and greedy agents |
| `src/measures.js` | prediction, split, cascade, saturation, medians |
| `src/run.js` | CLI: sweeps, JSON and Markdown report |
| `test/*.test.js`, `test/helpers.js`, `test/fixtures/toy-rows.js` | tests, ASCII map builder, toy rows |

---

### Task 0: Baseline

**Files:** Create `prototypes/combolands-sim/package.json`, `prototypes/combolands-sim/test/smoke.test.js`.

- [ ] **Step 1:** Run `git branch --show-current` and `git status --short`. Expected: `explore/combolands-primitives`; only the design file, this plan and the source excerpt untracked. Anything else: stop and report.
- [ ] **Step 2:** Run `node --version`. Expected: v24 or later.
- [ ] **Step 3:** Read the design doc and the source excerpt in full.
- [ ] **Step 4:** Create `package.json` with `{"name":"combolands-sim","private":true,"type":"module","scripts":{"test":"node --test"}}` and `test/smoke.test.js` with one passing `node:test` assertion.
- [ ] **Step 5:** In the folder run `npm test`. Expected: exit 0, `fail 0`. Then temporarily change the assertion to fail, run again, expect exit code 1, and revert it.

### Task 1: Random and geometry

**Files:** Create `src/rng.js`, `src/geometry.js`, `test/rng.test.js`, `test/geometry.test.js`.

**Interfaces:**
- Produces `makeRng(seed: number): Rng` with `next(): number` in [0,1), `int(n: number): number` in [0,n), `pick<T>(a: T[]): T`, `shuffle<T>(a: T[]): T[]` (new array), `clone(): Rng` (same future sequence, independent).
- Produces `inRange(dx, dy, r): boolean`, `tilesInRange(x, y, r, w, h): Pos[]`, `adjacent8(x, y, w, h): Pos[]`, `orth4(x, y, w, h): Pos[]`, with `Pos = {x:number, y:number}`; results exclude the centre and cells outside the grid.

- [ ] **Step 1: Write failing tests.**
  - `rng.test.js`: `same seed same first 5 ints`, `clone continues same sequence and does not affect the original`, `shuffle keeps elements`.
  - `geometry.test.js`: `range tile counts on an unbounded grid are 4,20,36,60,96,136,176,220 for r=1..8` (use a 41 × 41 grid, centre 20,20); `corner cell adjacent8 has 3 cells`; `orth4 of centre has 4`.
- [ ] **Step 2:** Run `npm test`. Expected FAIL (modules missing).
- [ ] **Step 3:** Implement. Rng: mulberry32.
- [ ] **Step 4:** Run `npm test`. Expected PASS.

### Task 2: State, island, test helper

**Files:** Create `src/state.js`, `src/island.js`, `test/helpers.js`, `test/state.test.js`.

**Interfaces:**
- Consumes `makeRng`, geometry.
- Produces types: `Piece = {id:number, kind:string, x:number, y:number, layer:'base'|'top', counters:Record<string,number>, runs:number, placedWeek:number}`; `Cell = {terrain:'ocean'|'sand'|'ground', base:Piece|null, top:Piece|null}`; `State = {w,h,cells:Cell[], week:number, enchant:number, gold:number, packs:number, rerolls:number, removes:number, rng:Rng, nextId:number, switches:{cq7:string,cq8:string}, events:Event[], log:RunEntry[]}`; `Event = {type:'created'|'removed', kind:string, x:number, y:number, sourceId:number|null}`.
- `makeState({w,h,seed,switches?}): State` (all cells ocean, no pieces, week 1, enchant 1).
- `cellAt(s,x,y): Cell|null`, `pieceAt(s,x,y): Piece|null` (top, else base), `allPieces(s): Piece[]` (stable order by id), `createPiece(s, kind, x, y, layer?, sourceId?): Piece` (pushes a `created` event), `removePiece(s, piece, sourceId?): void` (pushes `removed`), `cloneState(s): State` (deep, includes rng clone).
- `makeIsland({w,h,seed,variant:'dense'|'sparse',switches?}): State`. Tiles are ocean on the border; interior ground or sand by seeded coin; Forest and Rocks as top pieces on interior cells at the variant's share.
- Test helper `fromAscii(lines: string[], legend: Record<string,string>, opts?): State`: `.` ground, `s` sand, `~` ocean; any other char looks up `legend[char]` giving a piece kind placed on ground (resources and buildings alike); `week` 1.

- [ ] **Step 1: Write failing tests** in `state.test.js`: `createPiece pushes created event and stores piece`; `removePiece pushes removed event and clears cell`; `cloneState is deep: mutate clone, original unchanged, including rng`; `makeIsland same seed same grid`; `makeIsland dense has about 10% Forest and 10% Rocks of interior cells (within 3 points) on seed 1`; `fromAscii places legend pieces`.
- [ ] **Step 2:** Run. Expected FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run. Expected PASS.

### Task 3: Words: selection, derived values, placement

**Files:** Create `src/words.js`, `test/fixtures/toy-rows.js`, `test/words.test.js`.

**Interfaces:**
- Row shape (fixed here; rows must follow it):
  `Row = {name, tags:string[], tier:'earliest'|'early'|'standard'|'late'|'latest', cap?:number, countsWhenZero?:boolean, activatable?:boolean (default true), takesMult?:boolean (default true), layer?:'base'|'top', placedOn?:('ground'|'sand'|'ocean')[] (default ground and sand), builtOver?:boolean, noDuplicateRange?:number, needs?:Need[], rules:Rule[]}`.
  `Rule = {when:{kind:'placed'}|{kind:'every', n:number, alsoOnPlaceWeek?:boolean (default true)}|{kind:'signal', event:'created'|'removed'|'activated'|'ran', filter?:Filter, range?:number, direction?:'below'}|{kind:'passive'}, select?:Select, do:Do[], params?:object}`.
  `Select = {reach:'adjacent'|'range'|'orth'|'self'|'direction', range?:number, filter?:Filter, connect?:'railway'|'portal', pick?:number|'all', excludeSource?:boolean}`.
  `Filter = {tags?:string[], kind?:string, tileEmpty?:boolean, terrain?:string, neighbours?:{only:'self'}, canBeActivated?:boolean}` (any property test, PR-5).
  `Do = {word:'add', value:number, per?:boolean, source?:'gold'|'targets'} | {word:'boost', value:number, target:Select} | {word:'change', op:'create'|'remove'|'transform', kind?:string, onlyIfPrevious?:boolean} | {word:'activate'} | {word:'modify', what:'wait'|'range'|'tags'|'cap'|'targets', by:number, target?:Select, stacks?:boolean}`.
  The parameter kinds are whatever keys appear outside this list; the report counts them (Task 8).
- Produces `registerRows(rows: Row[]): void`, `rowOf(kind: string): Row`; `tagsOf(s, piece): string[]`; `multOf(s, piece): number` (1 plus every passive boost reaching it; 1 if `takesMult` false); `rangeOf(s, piece, base): number`; `waitOf(s, piece, base): number` (never below 1); `neighboursOf(s, piece, select): Piece[]` (reach plus filter plus connect, excludes the piece itself, never counts the piece itself); `legalCells(s, kind): Pos[]` (terrain, `needs`, duplicate range with Plaza exemption, free top layer unless the cell's base is `builtOver`); `validateRow(row): string[]` (names every key or word outside the shapes above).

- [ ] **Step 1: Write failing tests** (use `test/fixtures/toy-rows.js`, which you write: `Maker` due every 1 week, `Scorer` scoring +5 per Rock in range 2, `Lamp` passive wait −1 for adjacent, `Wall` passive boost, `Rail` passive connect).
  - `neighboursOf adjacent excludes itself`, `range filter by tags`, `connect railway extends adjacency across a 2-piece railway (orthogonally connected only, not diagonal)`.
  - `multOf is 1 plus sum of boosts; 1 when takesMult false`.
  - `waitOf with two adjacent lamps and base 3 is 1, never 0`.
  - `legalCells honours placedOn and noDuplicateRange; adjacent to a Plaza-tagged piece lifts the duplicate limit`.
  - `validateRow returns [] for toy rows and names an unknown word`.
- [ ] **Step 2:** Run. Expected FAIL.
- [ ] **Step 3:** Implement. Derived values are recomputed on call; no cache yet.
- [ ] **Step 4:** Run. Expected PASS.

### Task 4: Week interpreter

**Files:** Create `src/week.js`, `test/week.test.js`.

**Interfaces:**
- Consumes Task 3 exports, Task 2 state.
- Produces `RunEntry = {id:number, week:number, building:string, pieceId:number, kind:'base'|'activate'|'signal', causeId:number|null, targets:number, raw:number, mult:number, score:number, refusedByCap:boolean}`.
- `playWeek(s: State, move: {kind:string,x:number,y:number}|null): WeekResult` where `WeekResult = {score:number, runs:RunEntry[], terminated:boolean, due:number[]}`. Mutates `s`: week +1, `s.log` gets this week's entries. `move` null means pass.
- Semantics, all pinned: place; push `placed` rules of the new piece; deliver its `created` event to signal rules; then for each tier in order, for each due piece (due = `every` counter at 0, or placed this week with `alsoOnPlaceWeek`) in `rng.shuffle` order, push it and drain the queue. Drain = pop newest; check the piece still exists, cap, then run: compute value, apply `change`, `activate`, `modify`, `boost` effects, then deliver events caused (created, removed, ran) to matching signal rules, pushing them as `signal` runs with `causeId`. `activate` pushes the target as `activate`; activation runs every non-passive rule of the target once, regardless of its timer. `cq8 pushAll`: push all of one run's targets then pop newest; `resolveEach`: push one target, drain, then the next. `cq7 atRun`: score uses Mult now; `atWeekEnd`: entry keeps `raw` and `score` is filled at week end with the final Mult. Week score = sum of entry scores × `s.enchant`; `s.score` accumulates. Timers: every-rule counter set to `waitOf(...)` after it fires; countdown at calendar step; `runs` reset to 0.

- [ ] **Step 1: Write failing tests** (toy rows):
  - `placed rule scores once on placement week`.
  - `due building runs at end of placement week when alsoOnPlaceWeek, not when false`.
  - `tiers: earliest runs before latest even when placed later in grid order` (record order in log).
  - `LIFO: A activates B and C; B activates D. cq8 pushAll order is A, C, B, D; cq8 resolveEach order is A, B, D, C` (assert building names in log order).
  - `cq7: Smelter-like building gains +1 Mult mid-week; atRun score uses old Mult, atWeekEnd the new` (assert two different totals).
  - `cap: positive runs count, zero-value runs do not, countsWhenZero counts`.
  - `two buildings activate each other: at most 20 runs and terminated true` (Review Focus 2).
  - `queued piece removed before its pop is skipped, no entry, no throw` (Review Focus 1).
  - `new building scores its on-create before end-of-week triggers` (03 section 5.1 order).
  - `runs reset next week; same seed same log` (deep-equal two plays).
  - `100000 run guard returns terminated false` using a toy row with cap 1e9.
- [ ] **Step 2:** Run. Expected FAIL.
- [ ] **Step 3:** Implement `playWeek`.
- [ ] **Step 4:** Run. Expected PASS.

### Task 5: Industrial rows (15)

**Files:** Create `src/rows/industrial.js`, `src/rows/custom.js` (exports `customRows: {name:string, missing:string}[]`, empty to start), `test/industrial.test.js`.

**Interfaces:** Produces `industrialRows: Row[]`, each passing `validateRow`. Source rules in the excerpt file; write each rule in your own words in a `note` field.

Expected-value reasoning: each test builds a small map with `fromAscii` so exactly one candidate target exists, so no randomness decides the result. Values are the source numbers.

| Row | Test name and assertion |
|---|---|
| Nitrary | `removes one Forest in range 3 and scores 50; with none in range scores 0 and does not count against cap`; sand only |
| Stockpile | `on placement on open ground scores 200 (20 empty tiles in range 2 times 10); with 3 occupied tiles scores 170` |
| Outpost | `activates the one adjacent building whose only neighbour is the Outpost, not one that has another neighbour; cannot be activated` |
| Quarry | `creates Rocks on the only empty tile in range 2; Rocks are never overwritten when no tile is empty; emits created event` |
| Lumberyard | `legal only adjacent to Forest; creates Lumber on the only free adjacent tile` |
| Mine | `legal only adjacent to Rocks and on sand; creates Ore on the only free adjacent tile` |
| Tool Shed | `with Quarry, Lumberyard and 2 Rocks in range 4, a created Lumber scores 50 (1 + 1 + 3 resources including the new Lumber, times 10)` |
| Sawmill | `activates exactly 1 Engineering or Manufacturer in range 3 when due; after removing 1 adjacent Lumber at week end it has 2 targets; does not fire on placement week` |
| Smelter | `due run scores 40 times Mult; at week end removes 1 adjacent Ore and gains Mult 2` (set the counter directly for the scoring assertion) |
| Workshop | `gold +1 when a Resource is removed in range 4, none at range 5` |
| Blacksmith | `scores 160 with 2 Manufacturers in range 4 (Carpenter, Factory); after 3 Ore removals the wait is 5` |
| Carpenter | `scores 20 for 1 Woodworking in range 2; after 1 Lumber removal range is 3 and a Lumberyard at distance 3 counts` |
| Slums | `over 10000 seeded trials a connected group of 2 creates a Slums 30% of the time within 3 points; diagonal pieces are 2 groups; cannot be activated` |
| Depot | `a Resource created in range 5 is removed and recreated adjacent to the Depot; with no free adjacent tile it stays; cannot be activated` |
| Factory | `illegal with 4 adjacent Industrial buildings, legal with 5; a run increases packs by 1; cap 1 per week` |

- [ ] **Step 1:** Write the tests above (one `test(...)` each).
- [ ] **Step 2:** Run. Expected FAIL (rows missing).
- [ ] **Step 3:** Write the rows. If a rule cannot be written in the words, add a named entry to `customRows` with the missing idea; do not add code outside `custom.js`.
- [ ] **Step 4:** Run. Expected PASS. Report the number of `customRows` and any parameter you had to invent.

### Task 6: Neutral rows (12)

**Files:** Create `src/rows/neutral.js`, `test/neutral.test.js`. **Interfaces:** Produces `neutralRows: Row[]`; `allRows = [...industrialRows, ...neutralRows]` exported from `src/rows/index.js`, which also calls `registerRows(allRows)`.

| Row | Test name and assertion |
|---|---|
| Well | `exists, cannot be activated, runs no effect when no Crop is present` (Crops are outside the slice) |
| Lamppost | `a Quarry (wait 3) beside 1 Lamppost has wait 2, beside 2 has wait 1, never 0; cannot be activated` |
| Wall | `8 Walls around one Smelter give it Mult 4; a ring with 1 gap gives 1; Walls do not take Mult` |
| Railway | `buildings beside two orthogonally connected Railways are adjacent to each other; diagonal Railways do not connect` |
| Plateau | `legal on ocean; a building that needs ground is then legal on that cell; counts as ground` |
| Plaza | `a second Quarry within range 2 is illegal, legal when adjacent to a Plaza` |
| Scaffolding | `a Smelter built on a Scaffolding cell has Mult 2` |
| Sewer | `on placement removes the adjacent Quarry, keeps the adjacent Lamppost, emits removed events` |
| Town Bell | `a Carpenter (range 2) beside a Town Bell counts a Lumberyard at distance 3; without the Town Bell it does not; a building with no range is unaffected` |
| Way Station | `due after 5 weeks, activates 1 random adjacent building, counts as Railway; a Neutral building created beside it lowers its wait by 1` |
| Conduit | `when activated by a Way Station it activates up to 2 other buildings in range 3, never the Way Station or itself; with 3 candidates exactly 2 run` |
| Post Office | `when the building below runs, the building above is activated; cannot be activated` (assumption: any run of the building below; record as new open question CQ-11) |

- [ ] **Step 1:** Write tests. **Step 2:** Run, expect FAIL. **Step 3:** Write rows and `index.js`. **Step 4:** Run, expect PASS. Run `validateRow` over `allRows` in one extra test `all 27 rows validate and names are unique`.

### Task 7: Agents

**Files:** Create `src/agents.js`, `test/agents.test.js`.

**Interfaces:**
- `drawHand(s: State): string[]` (3 kinds, uniform over the 27 names, seeded from `s.rng`).
- `legalMoves(s, hand): Move[]` with `Move = {kind, x, y}`.
- `randomAgent(s, hand): Move|null`; `greedyAgent(s, hand): Move|null`: for each legal move, `cloneState`, `playWeek`, take the highest week score, ties by `s.rng.pick`; `null` when no legal move.
- `playRun(s, agent, weeks): {weeks:WeekResult[], moves:(Move|null)[]}`: each week draw a hand, ask the agent, `playWeek` (null = pass).

- [ ] **Step 1: Failing tests:** `greedy leaves the real state unchanged until it plays` (compare serialised state before and after calling the agent); `no legal move passes the week` (fill a 3 × 3 island completely; `playRun` for 2 weeks does not throw and weeks advance) (Review Focus 3, 4); `same seed gives identical 10-week run for both agents`; `drawHand returns 3 of the 27`.
- [ ] **Step 2:** Run, expect FAIL. **Step 3:** Implement. **Step 4:** Run, expect PASS.

### Task 8: Measures

**Files:** Create `src/measures.js`, `test/measures.test.js`.

**Interfaces:**
- `predictWeek(s: State, move: Move): number`: clone, apply the placement only, then for each due piece and the new piece run the pure `add` value of its rules once with current Mult; no change, activate, signal, cap or enchantment. Returns the sum.
- `weekRecord(before: State, move, result: WeekResult): {week, actual, predicted, base, activate, signal, other, runs, chainRuns, skipped:boolean}`: `actual = result.score`; `activate` and `signal` are the summed entry scores of those kinds; `other = actual − predicted − activate − signal`; `skipped` true when `actual <= 0`.
- `chainShare(rec)`: `1 − predicted/actual` (undefined when skipped); `activateShare`, `signalShare` the same way.
- `median(xs: number[]): number`; `branchingRatio(result): number` = entries with a cause ÷ all entries (0 if none).
- `cascadeBestVsRandom(s, hand): {best:number, random:number}`: runs in the week for the greedy move and for a random legal move, both on clones of `s`.
- `capSaturation(s, rows): number` share of pieces with `runs >= cap` at week end of the last simulated week, among pieces whose row has any non-passive rule.
- `summarize(records, runsByWeek): Summary` with medians for weeks 25 to 48 (chain, activate, signal), skipped count, and ratio best/max(random,1).
- `parameterKinds(rows): string[]` sorted unique keys found outside the shapes listed in Task 3 plus every key of `params`.

Expected-value reasoning: the worked example in the design walkthrough, with toy rows: a due `Scorer` +40, a `Maker` (scores 0) that creates a Resource, a `Reactor` that scores +70 on a Resource created. Actual 40 + 70 = 110, predicted 40 (Reactor is never due, Maker adds 0), chain share = 1 − 40/110 = 7/11 (about 0.636), signal 70, activate 0.

- [ ] **Step 1: Failing tests:** the worked example above (exact: predicted 40, actual 110, signal 70, activate 0, other 0); `an activate chain counts as activate not signal`; `week with actual 0 is skipped and chainShare is undefined, never NaN` (Review Focus 5); `median of even and odd lists`; `branchingRatio is 0 for a lone run and 0.5 for 2 runs where 1 has a cause`; `parameterKinds lists a made-up key`.
- [ ] **Step 2:** Run, expect FAIL. **Step 3:** Implement. **Step 4:** Run, expect PASS.

### Task 9: CLI and report

**Files:** Create `src/run.js`, `test/run.test.js`.

**Interfaces:** CLI `node src/run.js --seeds N --out DIR [--weeks 80]`. For each island variant (dense, sparse) and switch combination (cq7 × cq8, 4), for each seed: greedy-grown run and random-grown run; per week build `weekRecord`; at weeks 25 to 48 also `cascadeBestVsRandom` on the state before the move. Writes `DIR/report.json` and `DIR/report.md`. Report sections: configuration and assumptions; custom rows and parameter kinds; chain share table (total, activate, signal, other; skipped counts) per switch combination and variant; I6 ratio; branching ratio; cap saturation weeks 57 to 80; runs per week maximum and 100 000 failures; free cells at week 80; verdicts against the frozen thresholds in Global Constraints, each stated as PASS, FAIL or REPORT ONLY with the number. Also a line stating the sample size used and the elapsed time. Exports `runSweep(opts): Report` for tests.

- [ ] **Step 1: Failing tests:** `runSweep with 2 seeds and 12 weeks returns all sections and no NaN anywhere (JSON.stringify scan)`; `same options twice gives deep-equal reports`; `verdict for custom rows says closed when customRows is empty`.
- [ ] **Step 2:** Run, expect FAIL. **Step 3:** Implement. **Step 4:** Run, expect PASS.

### Task 10: Runtime checklist and results

Tests cannot tick these. Tick only when observed.

- [ ] `npm test` whole suite: record the counts (tests, pass, fail).
- [ ] Time `node src/run.js --seeds 5 --out out/smoke`. Record seconds, extrapolate to 200 seeds. If the extrapolation exceeds one hour, use 50 seeds and note it.
- [ ] Run the full sweep; open `out/report.md`. Confirm no `NaN`, no `Infinity`, no failure at the 100 000 guard.
- [ ] Spot-check 3 logged weeks by hand against row rules (pick one with an activate chain, one with a signal chain, one with a cap refusal). Record the week, seed, and what you checked.
- [ ] Write `docs/explorations/combolands-logical-space/09-pass2-chain-slice-results.md`: the verdicts copied from the report with the numbers, the custom rows and parameter kinds, and the limits from design section 9. Do not soften a FAIL.
- [ ] Update `01-raw-mechanics.md` with the four common rules from design section 6 as CM-73 to CM-76; update `04-gates.md` P5 and P6 rows for what the slice measured (state clearly "slice only"); add open question CQ-11 (Post Office) to `03`.
- [ ] Add decision CL-6 (Pass 2 scope A, data rows, 30% bar with the activate split) to the discussion board `#discuss` in `Combolands-Logical-Space-Overview.html`, following the format of the existing entries.
- [ ] Update `memory/2026-12-14-combolands-logical-space-session.md` with the result and next step. Do not commit unless the owner asks.
