# Session 2026-12-15 (latest): Pass 3 full-basis cover, DONE through Task 10; waiting on reduce-phase gate

Continues [2026-12-15-combolands-pass2-simulator-session.md](2026-12-15-combolands-pass2-simulator-session.md). Branch `explore/combolands-primitives`. Owner commit `ab02a4b` (Pass 2 + Pass 3 design and plan) already includes `prototypes/combolands-sim/out-sweep-50.stdout.txt` (memory said not to commit it; tell owner). **Everything from this session is uncommitted.**

## Goal (owner, restated this day)
Find all primitives (words) that build all of Combolands, then reduce. Depth, I6 and sweeps set aside (CL-11). Out of scope everywhere: draws, shop, consumable slots, milestones, "Up to N per placement", Hazards.

## Where we stopped
- Plan `.cursor/plans/implement/2026-12-15-combolands-full-basis.md`, spec `.cursor/plans/design/2026-12-15-combolands-full-basis.md`. Tasks 0 to 9 complete in the ledger; **Task 10 paused at OWNER GATE step 2**: is 78 entries too many, and start the reduce phase (it gets its own plan)?
- Ledger (git-ignored, resume from it): `.superpowers/sdd/2026-12-15-combolands-full-basis/progress.md`. It holds every `Ruling:` line (Tasks 5 to 10).
- Result summary: `docs/explorations/combolands-logical-space/09-full-basis-cover.md` **section 0** (cover result), section 1 (word registry, every entry with forcing item and sample), section 2 (coverage table), section 3 (sources, missing lists), section 4 (batch logs P1 to P5 with proposals and build notes).
- Tests **174/174** (`cd prototypes/combolands-sim && node --test`).

## Cover result
| Items | Found | Run by the simulator |
|---|---|---|
| Buildings (Temple Wing as 4) | 132 | 131 (Slums custom handler) |
| Game-created kinds (grown Crops, Hut to Estate, Manure, Ash) | 12 | 12 |
| Councillors | 15 | 15 |
| Modifiers with source text (7 Tomes, Honeypot, Harvest Basket, Lumber Axe, Harpoon, Ingots, Fawkes Mask, Statuette, Rainbow Paint, Ghost Paint) | 16 | 16 |
| Paints, perks, heirlooms, potions without text | unknown | not written (no source; searches in 09 section 3) |

Words: CL-5 base 28 to **78** registry entries (+50: 28 parameters, 7 when, 7 filter, 3 row keys, 2 rule keys, 2 reaches, 1 derived terrain). **No new Do word**: add, boost, change, activate, modify carried everything. One structural addition: off-board pieces.

## Decisions (all "approved as recommended" unless noted)
| ID | Decision |
|---|---|
| CL-12 | Batch 1 (Arcane, Rogues): needs.max, potions, connects row key, terrain filter alone, removed hears own removal, scored signal + amount filter |
| CL-13 | Covered = the simulator runs the row (`cover.js` `interpreterErrors`), not only `validateRow` |
| CL-14 | Batch 2 (Agricultural, Maritime) P2-a to P2-p. Owner: **Shoreline = an Ocean tile next to land** (derived) |
| CL-15 | Batch 3 (Civic, Commercial) P3-a to P3-n (no P3-l) |
| CL-16 | Batch 4 (Martial, Frontier) P4-a to P4-d |
| CL-17 | Batch 5 (councillors, modifiers) P5-a to P5-l |

Recorded in: README decision table, design record, 08 (section "Pass 3 word growth"), 09, HTML board (section 3 per batch, section 4 settled), playbook v3.14 and v3.15.

## Code map (prototypes/combolands-sim)
- Rows: `src/rows/{industrial,neutral,arcane,rogues,agricultural,maritime,civic,commercial,martial,frontier}.js` (every `*Held` list is now empty), `created.js` (grown forms, Manure, Ash, `houseRows` Hut to Estate), `council.js`, `modifiers.js`, `rarity.js` (generated from source), `custom.js` (Slums).
- `src/rows/index.js`: `allRows` (27-row Pass 2 slice), `fullRows` (all buildings + created), `itemRows` (fullRows + council + modifiers).
- `src/registry.js` WORD_REGISTRY (78); one sample test per non-CL-5 entry in `test/samples/`; `_setup.js` registers everything.
- Tests per batch: `test/arcane-rogues`, `agricultural-maritime`, `civic-commercial`, `martial-frontier`, `council`, `modifiers`, `cover` (`all 132 buildings present`).

## Implementation notes worth keeping
- Off-board pieces: `s.offboard`; `seat`, `castVote`, `equip`, `seated`, `paintPiece` in `state.js`. A vote is a move `playWeek(s, { vote: name })` or a rule `add to: 'councilVote'` with `councillor: matchingSeated | randomSeated | randomOtherSeated | randomOther`. `voted` event runs `when: { kind: 'vote', n: [1, 3, '5+'] }` rules.
- Passive targets match **base tags** (row tags + rarity) and row guild (`ctx.raw`), to stop tag loops (Park, Ocean Shrine). Cost: counts-as tags never feed other passives.
- Shore = ocean tile with land on any of 8 neighbours (`terrainIn`, `isShore`). Range never includes the piece's own tile.
- Signals: `grown` (own transform), `transformed`, `changed` (matched at delivery: created, removed, transformed), `gained` (positive add to a town counter, at earner tile), `voted`. `scored` carries `amountAfterMult`.
- `onlyIf` failing = rule does not run at all (no log, no ran); activation skips the check. `triggered` rules run only on activation (Warehouse release, Estate, Field Hospital, Ash).
- Every-rules run on the build week by default (so Marketplace "when created" was already true).
- Rule-key or filter-key lists in `words.js` (`ROW_KEYS`, `RULE_KEYS`, `FILTER_KEYS`, `DO_WORDS`, `PARAMETER_KEYS`) must get each new key; scripted edits mangled the `add` list once (fixed).
- Pre-existing gap, not fixed: `emptyLand` treats Plateau (base piece) as not empty (Farmyard, Watch Tower).
- Sim countdown: every-n rule with `fromAscii` fires in playWeek n+1; placed by a move it fires on the build week.

## Main rulings (full list in ledger)
Shore uses 8 neighbours; Fish placedOn ocean; Warehouse release moved to `triggered`; Well `range: 1`; rarity from generated file; Temple pattern searched globally (re-trigger gives another heirloom); no `noCouncilMult` key needed; all councillors count as unlocked (Politician may pick a locked one); Lumber Axe = passive `modify targets` read in `pickTargets`; Statue now votes a seated councillor (spot-check fix); plan's "total 132" read as guild rows.

## Next session
1. Ask owner Task 10 gate: is 78 too many; start reduce phase? If yes, brainstorm then write its own plan (candidates: one keyed counter instead of 8; fold onlyIf, ifTarget, minVotes into one condition word; fold perEach, perAround, distinctKind into a general "per" source).
2. Task 10 step 3 is done (memory, 08, playbook v3.15, design record). Runtime checklist: open the HTML overview in a browser (PENDING).
3. Final whole-branch review per executing-plans (fresh reviewer only if owner asks; otherwise self-review, say so).
4. Ask owner about commit (and the already committed stdout file).

## Lessons
Playbook section 4, two blocks: "Bài học từ Pass 3 Combolands, phủ cơ sở toàn game (lô 1 và 2)" (v3.14) and "lô 3 đến 5" (v3.15), plus the execution-workflow block added at v3.15.

## 2026-12-16 addendum: Pass 3 explainer page
- Built `docs/explorations/combolands-logical-space/Combolands-Pass3-Primitives-Explainer.html` (one file, ~2.4 MB, Motion Canvas 3.17.2 inlined, live canvas, no video; owner confirmed live canvas OK).
- Source `prototypes/combolands-explainer/`: `gen-data.mjs` reads sim rows + registry into `src/data.json`; `node build.mjs` bundles (esbuild) into the HTML; `shot.mjs` = headless Chrome screenshot check (puppeteer-core, CLICK/ONLY env).
- Scenes: hero 175 items onto 5 verbs (counts add 99, change 40, boost 32, modify 29, activate 18), grammar, 5 Do-word stories, growth 28 to 78, 9 showcase objects (spec in `src/objects.ts`).
- Shared config pulled into Research from claude-unity-shared main ff06804 (retired rules now skills; motion-canvas skills linked). Uncommitted.

## 2026-12-16 later
Reduce phase started: see [2026-12-16-combolands-reduce-phase-session.md](2026-12-16-combolands-reduce-phase-session.md). Task 10 gate passed.
