# Forest_Bloom session — economy core, bots, snags, lifespan, vocabulary grammar — 2026-12-17

**Superseded as resume point by [vocab + shapes note](2026-12-17-forest-bloom-vocab-shapes-session.md).** Was: Reach shapes BUILT on branch `feat/forestbloom-reach-shapes` (from main; owner had fast-forwarded economy into main; plan commit e96c842 sits on main). Owner decisions: RS-1 shapes by arm square/cross/diagonal, RS-2 names, RS-3 up to 3 range parts each own r and shape, RS-4 law L13 "parts of a reach add up; a cell counts once" (no joiner word, 23 words stay), RS-5 presets stay square, RS-6 shape mutation behind `cfg.shapeMutation` (off). Built: `src/reach.js` (covers, reachCells, reachParts), engine selectTargets/auras/hears use it, board rules keep inRange 1, breed shape+parts mutation (off = identical RNG, hash ee46f86), vocab validator/translator/L13, doc 12, explainer range scene + part tiles. 120/120 tests. Next gate D3: sweep shapeMutation on vs off before any default change. Not pushed.

Earlier: **RESUME HERE.** Vocabulary grammar BUILT (plan `.cursor/plans/implement/2026-12-17-forest-bloom-vocabulary-grammar.md`, commits dfa7d28..739cb33, 104/104 tests, sim src diff only `src/vocab.js`). Owner answered O1 two-reach W4, O2 lifespan cost only tree-sentence births (W7), O3 L11 law + visible `pick 1 by oldest`; doc 12 approved. Built: doc 12 `12-vocabulary-grammar.md` (02/06/09 superseded), `src/vocab.js` (WORDS 23, strict validateSentence, genomeToSentences, WORLD_SENTENCES W1-W13, PLAYER_SENTENCES P1-P3, LAWS), explainer sections #shape #vocab (16 Motion Canvas word scenes, cards rendered from vocab.js) #world #player #laws. Rulings: step-level condition allowed (W13 rot, design 4); P1 store-age gate kept as note; P2 pick 1. Pending: owner browser view of explainer; final review was self-review (no subagent). Next gate: engine runs world sentences from data, doc 11 numbers must match (design section 8 step 4). Not pushed, not merged.

Earlier in session: Was next: owner answers O1 to O3 and approves the vocabulary design `.cursor/plans/design/2026-12-17-forest-bloom-vocabulary-grammar.md` (approach B, 23 words, uncommitted). Then writing-plans for build order: doc 12 paper → explainer update (Motion Canvas per word, SVG) → `src/vocab.js` validator → later gate: engine runs world sentences. **No sim or tuning change before the vocabulary is done (owner).** Follow-up to [seed energy note](2026-12-17-forest-bloom-seed-energy.md). Playbook v3.24.

## Built (branch `feat/forestbloom-economy`, from `feat/forestbloom-triggers`, not pushed or merged, 88/88 tests)

| Commit | What |
|---|---|
| d32bbc7 | E1 per-placement event scope, E2 timers at season end, E6 split: `src/economy.js` placeStep, endSeason, startSeason; `tickTimers`, `ageAndBlight` extracted in season.js |
| 482b0a5 | `play` with cost (= placementsThisSeason), store payment, reject reasons, no mutation on reject |
| 711dd62 | `src/economy-run.js` runEconomyGame, ECONOMY_CFG |
| b725230 | `src/bots.js` greedy, network, farmer, saver, spreader |
| b03c8e0 | `src/economy-report.mjs`, doc 11 |
| 7d459ee | `cfg.snagRot` (Infinity off), snag column, CLI `--snagRot --no-old` |
| e1e83ef | `cfg.lifeScale` (1 default), CLI `--lifeScale` |
| 440aee9 | doc 11 best seed / longest chain / peak forest |

Design `.cursor/plans/design/2026-12-17-forest-bloom-multi-placement-economy.md`, plan `.cursor/plans/implement/2026-12-17-forest-bloom-multi-placement-economy.md`. Rulings: design+plan committed with Task 1; spreader test expects (11,0) (three-way tie at distance 11); report marks stopped rows (old single loop slow, 134 to 183 s on seed 3). Final review was self-review (no subagent by project rule).

## Results (doc 11, 12 x 12 board = 144 cells, seeds 1 to 10)

- Baseline: farmer median V 37,915.6 leads; all paying bots beat greedy 2,451.3 and old single 2,412.5. Trees at end 2.5 to 6.
- Cause: board choked by snags (65 to 79 of 144, mostly blight); forest peaked 19 trees then collapsed.
- Snag rot 4: snags 1.5 to 14, farmer 110,426, but trees still ≤ 11.5. Structural cap: trees ≈ placements per season x lifespan (births go to store).
- **Owner rejected births sprouting on board** (player loses control, breaks placement loop); **chose C longer lifespans**. lifeScale 3: farmer 32.5 trees, median V 2.06M, snags still 46 to 86.
- **Owner keeps the exploding economy** (no brake).
- Best seed farmer 6 (x3) = 16,369,406: engine = 29-tree Aspen network x ~10 re-fires per season (E1) x soil never depleting (392 soil, Yew multiplier 96.25); max 5 waves.
- Longest chain farmer seed 8: 8 waves (Fig kill → Rowan death clear → Elder remove → activate, twice), 83% gain in wave 2.
- Peak forest network seed 4: 72 trees + 72 snags (board full), all Hawthorn-line hybrids.

## Vocabulary decisions (owner, 2026-12-17)

- **Every behaviour is a visible word**, including world rules and player actions; check composition from current basis before adding a word.
- **Grammar (resolution) = fixed laws, hidden from player, documented** (L1 to L12 in the design).
- Approach B picked: typed sentence shape ACTOR | WHEN | CONDITION | REACH | KIND | FILTER | SELECT | DO | AMOUNT | TO; actors tree, world, player; values are not words.
- Explainer `ForestBloom-Word-Game-Explainer.html` must show every word + meaning, Motion Canvas animation where needed, still SVG.

Draft: 23 words (new: `reaches`, `in`, `event`, `of`, `create copy`, `modify tags`, `pick N by`; merged out `mature`); 11 tree, 13 world (W1 to W13), 3 player (P1 to P3) sentences. Open: O1 blight spread two-reach form vs new word; O2 lifespan cost only for tree-sentence births; O3 pair order as law with visible `pick 1 by oldest`.

## Other open

Soil depletion; Hawthorn monoculture across seeds; deep waves pay little vs fan-out; old single loop slow; yields B/C, genome eligibility, simultaneous timing, expiry/decay untested; branch merge choice. Owner commit 553d6e0 on this branch holds the earlier notes, trigger design/plan, AGENTS.md. Uncommitted at session end: this note, vocabulary design, playbook v3.24, CLAUDE.md, seed-energy note pointer.
