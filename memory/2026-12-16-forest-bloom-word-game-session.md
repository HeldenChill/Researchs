# Session 2026-12-16 (latest): Forest_Bloom word game, phase 1 paper

Owner direction: Forest_Bloom plays like Combolands (hand of 3, place 1 tree per season, chains, Vitality vs rising yearly target), keeps the 5 verbs, but trees are genomes of word slots built from a small basis word set; new trees come from breeding and mutation on the board. Current FB continuous sim is an experiment, not kept as engine.

## Branch and state
- Branch `explore/forest-bloom-word-game` from `main`. Nothing committed. Also carries uncommitted earlier work: reduce memory update (CLAUDE.md, reduce session file) and Combolands explainer update to 56 words.
- Hub: `docs/explorations/forest-bloom-word-game/README.md` (01 to 05 written).
- Design (approved): `.cursor/plans/design/2026-12-16-forest-bloom-word-game.md`. Plan: `.cursor/plans/implement/2026-12-16-forest-bloom-word-game-phase1-paper.md` (Tasks 0 to 5 done, Task 6 waits on G3).
- Superseded draft: `.cursor/plans/design/2026-12-16-combolands-to-forest-bloom-mapping.md` (owner: missed direction).

## Owner decisions
FBG-1 5 verbs + when/select/do. FBG-2 discrete word layer, FB sim not the engine. FBG-3 breeding on board, seedling cap per season. FBG-4 fixed lifespan, death to snag. FBG-5 Vitality only rises, yearly target. FBG-6 paper first, then fresh small sim. FBG-7 bred type joins draw pool only with a keep pick (K per year). FBG-8 six trees: Oak feeder, Birch multiplier, Aspen relay, Linden pollinator, Rowan decomposer, Willow shaper. FBG-9 14 words FBW-1 to FBW-14 + slot schema.

## Result
14 words write all 6 presets; hand-play 3 seasons, no missing word. Findings: Aspen pair is the engine (per-tree cap 2 is the knob); Linden breeds twice a season; breeding can make a predator (S2-1 removes living flowering trees, owner to decide allow or repair rule); targets need the sim; activation does not reset timers.

## Next
1. Owner gate G3 on 03 to 05 + the predator question; commit on GO.
2. Then phase 2 simulator plan (`prototypes/forestbloom-sim/`, copy only engine pieces from combolands-sim), not started without GO.

## Update: G3 approved
FBG-10: bred children may remove living trees; big reward right case, nightmare wrong case (mechanism open). FBG-11: new words allowed for new combos or balance; 14 may be too tight. Phase 1 committed.
FBG-12: word expansion 1 approved (Strangler Fig, Yew, Alder; FBW-15 target age, FBW-16 mature, FBW-17 to soil; blight and soil are operator rules). 17 words, 9 presets. Next: phase 2 simulator plan.

## Update: phase 2 simulator built
`prototypes/forestbloom-sim/` 23/23 tests, golden 05 hand-play exact (240, 480, 700). Results in 07: start targets 10x too high (median curve 40, 140, 480, 750; proposed 30, 110, 380, 600); greedy agent triggers blight often (median 9 snags); fire cap barely matters for greedy play; breeding rare but explosive (Linden lines); board stays sparse. Waiting on owner FBG-13.

## Update: FBG-13 built
No caps (caller-once natural stop), 80 seasons 12x12, planner bot (1-year lookahead, ~2 min/run). 27 tests. Planner year-4 median 2132 vs greedy 728; year 20 close (4841 vs 4265). Linden breeding floods stall 4 of 12 runs (no seedling cap); best runs mix Yew/Fig/Rowan (up to 43590). Blight median 50. Owner questions: breeding brake, targets base. Results 07 section 7.

## Update 2026-12-17: breeding experiment and explainer
Draw fix (3 fresh presets a season, seedlings on top) multiplied year-20 median ~10x. 5 breeding modes compared (08): hand best median but gamble, graft and bank steadiest, sprout explodes into blight, grove weakest; forest ends with 2 to 8 trees, levels die with trees. Open: breeding as how a line outlives its trees. Explainer `docs/explorations/forest-bloom-word-game/ForestBloom-Word-Game-Explainer.html` (source prototypes/forestbloom-explainer, Fraunces + Atkinson, verb colours shared with Combolands explainer).
