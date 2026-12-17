# Session 2026-12-16 to 2026-12-17: Forest_Bloom word game (phase 1 paper, phase 2 simulator, breeding experiment, explainer)

## Current state (read first)
- Branch `explore/forest-bloom-word-game` (from `main`), all committed, **not pushed, not merged**. Last commit `c3f9ab4` (explainer), plus this memory/playbook update.
- Hub: `docs/explorations/forest-bloom-word-game/README.md` (01 to 08, explainer HTML). Decisions FBG-1 to FBG-13, words FBW-1 to FBW-17.
- **Open owner question:** breeding as a signature mechanic. 5 modes tried (08); idea on the table: breeding is how a line outlives its trees (child keeps parent's levels, banked seeds regrow dead trees), so the forest grows over 20 years. Owner has not picked a mode.
- Also open: year targets (still off), commit/merge of branch to `main`.

## Owner direction
Forest_Bloom plays like Combolands (hand, place 1 per season, chains, Vitality only rises) with the same 5 verbs, but trees are genomes of word slots from a small basis word set; new trees come from breeding and mutation on the board. Old FB continuous sim (fields, 6 axes) was an experiment; its ideas became trees and words (01 section 1).

## Decisions
| ID | Decision |
|---|---|
| FBG-1 to FBG-6 | 5 verbs + when/select/do; discrete word layer is the engine; breeding on board; fixed lifespan, death to snag; Vitality only rises with yearly target; paper first then fresh small sim |
| FBG-7 | Bred type joins draw pool only with a keep pick (K per year) |
| FBG-8 | Six trees: Oak feeder, Birch multiplier, Aspen relay, Linden pollinator, Rowan decomposer, Willow shaper |
| FBG-9 | 14 words + slot schema (02) |
| FBG-10 | Bred children may remove living trees: big reward right case, nightmare wrong case |
| FBG-11 | Phase 1 approved; new words allowed for new combos or balance |
| FBG-12 | Expansion 1: Strangler Fig, Yew, Alder; FBW-15 target age, FBW-16 mature, FBW-17 to soil; blight (young victim) and soil bonus are operators |
| FBG-13 | No fire cap, no seedling cap (natural stop: a tree answers each caller once per season, Claude's call); 80 seasons on 12 x 12; planner bot first |
| (2026-12-17) | Draw option 3: 3 fresh presets each season, seedlings on top. Breeding must be a signature mechanic, not bulk-discarded cards; "try all modes" |

## Files
- Design `.cursor/plans/design/2026-12-16-forest-bloom-word-game.md` (with FBG-13 amendment). Superseded draft `...combolands-to-forest-bloom-mapping.md`.
- Plans `.cursor/plans/implement/2026-12-16-forest-bloom-word-game-phase1-paper.md`, `...-phase2-sim.md` (both done).
- Paper: 01 tree intents (FB inheritance table), 02 word set, 03 presets (9 + HAZEL test tree in sim only), 04 operators, 05 hand-play (240, 480, 700), 06 expansion 1, 07 sim results, 08 breeding modes.
- Sim `prototypes/forestbloom-sim/` (Node, `node --test`, 32 tests; golden 05 test keeps fireCap 2, seedlingCap 1, breedMode hand). `node src/report.mjs <n> [key=value] agent=planner|greedy start=<seed> breedMode=hand|graft|sprout|grove|bank`. Planner ~25 to 110 s/run; run seeds as parallel processes (28 cores).
- Explainer `docs/explorations/forest-bloom-word-game/ForestBloom-Word-Game-Explainer.html`, source `prototypes/forestbloom-explainer` (Motion Canvas 3.17.2 + esbuild, `node build.mjs`, check `node shot.mjs <url> <prefix> <s>`; `ONLY`, `CLICK`, `FULL` env).

## Key results
- 14 words wrote 6 presets; 17 write 9. Hand-play needed no missing word; sim reproduced it exactly.
- Start targets 400/1000/... ended every run in year 1; natural curve far lower.
- Greedy bot triggers blight heavily; planner (4-season lookahead) 3x better early.
- No-cap + no-seedling-cap stall was caused by draw refill blocked by seedlings (Claude's rule mistake) plus breeders breeding true; draw fix raised year-20 median 4841 to 56223.
- Modes (8 seeds, planner): hand best median (56223) but gamble; graft (37915, worst 14468) and bank (38026, worst 17883, fastest start, Hazel confound) steadiest; sprout 81 births, 73 blight; grove weakest (18133). Forest ends with 2 to 8 living trees; levels die with trees.
- Deferred minors: planner foresees rng of next season; bred names grow without bound.

## Lessons
Playbook v3.19, block "Bài học từ trò chơi chữ Forest_Bloom".

## 2026-12-17 FBG-14 board breeding (merged to main, not pushed)
- **Problem found:** only Linden had `create child`, partner filter `flowering` (Linden, Rowan only) → 7 of 9 genomes never bred; doc 08 mixed only 2 lines.
- **Owner decisions (FBG-14):** breeding = board rule, any 2 adjacent trees (range 1) with age > own `breedAge`; rate limit = per-tree `breedCooldown` (owner rejected board cap and soil cost); Linden `create child` forces breed with oldest neighbour ignoring readiness, both lose 1 lifespan. "Mature" had no stage before (only `mature: N` word on Yew).
- **My calls (in design doc):** breedAge ≈ lifespan/2 (Birch 2, Willow 3, Aspen/Linden/Alder 4, Rowan/Fig 5, Oak/Yew 6, Hazel 5), cooldown 3; mutate lists breedAge 1-6, cooldown 2-5; each tree once per pass, oldest pair first; pass at season end after aging/blight; cooldown ticks at season start; forced breed sets cooldown; Linden flowering filter dropped.
- **Built:** design `.cursor/plans/design/2026-12-17-forest-bloom-board-breeding.md`, plan `.cursor/plans/implement/...same name`; `src/boardbreed.js` (`boardBreed`, `startCooldown`), changes in presets/breed/season/board/rules. 46/46 tests; golden hand-play unchanged (no fixture regen). Branch `explore/forest-bloom-board-breeding` fast-forward merged to main; not pushed, branch not deleted.
- **Rerun (planner, 4 seeds, outputs `prototypes/forestbloom-sim/out/fbg14/`, uncommitted):** year-20 ~ hand 47500 (2285 to 201098), graft 25900, sprout 34500, grove 75000 (was 18133), bank 44000. Births: hand/graft/bank <1 per season (no flood); sprout up to 228, grove up to 118 (placed children breed). Doc 08 section added.
- **Explainer:** new section "Who can breed (FBG-14)" + Motion Canvas scene `prototypes/forestbloom-explainer/src/scenes/board.tsx` (problem → age gate → rest → Linden forced), Linden text, FBG-14 table; HTML rebuilt (`a7b6d93`). Needed `npm ci` in explainer.
- **Open:** sprout/grove birth cap?; push main; deferred minors: Linden activated by several callers force-breeds each time (−1 lifespan each), child with create child + pick all force-breeds every neighbour.
- Lessons: playbook v3.20 block "Bài học từ sinh sản theo luật bàn cờ Forest_Bloom (FBG-14)".
