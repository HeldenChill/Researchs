# Forest_Bloom Word Game

Forest_Bloom plays like Combolands: one tree placed per season from a hand of 3, chains fire, Vitality must beat a rising yearly target. Trees are not hand-written one by one. Each tree is a genome of word slots filled from a small basis word set; new trees appear through breeding and mutation on the board. Trees interact and combo to collect Vitality. This also tests the logical-space theory: few basis words, many objects, emergent combos.

Design: `.cursor/plans/design/2026-12-16-forest-bloom-word-game.md`. Plan: `.cursor/plans/implement/2026-12-16-forest-bloom-word-game-phase1-paper.md`.

## Files

| File | Content | Status |
|---|---|---|
| 01-tree-intents.md | Forest_Bloom inheritance table, 6 tree intents, combo web | approved (FBG-8) |
| 02-word-set.md | Basis words FBW-n with three tests, slot schema | approved (FBG-9) |
| 03-presets.md | 6 preset trees as slot fills | approved (G3) |
| 04-operators.md | Season order, breeding, mutation, snags, keep picks, caps | approved (G3) |
| 05-hand-play.md | 3 seasons played by hand | approved (G3) |
| 06-word-expansion-1.md | Predator (Strangler Fig, blight), rhythm (Yew, mature), soil (Alder): 14 to 17 words | approved (FBG-12) |
| 07-sim-results.md | Phase 2 simulator: 20-seed sweeps, natural Vitality curve, knobs, findings | waiting on owner (FBG-13) |
| 08-breeding-modes.md | Breeding experiment: hand, graft, sprout, grove, bank compared | waiting on owner |
| 11-multi-placement-baseline.md | Multi-placement economy baseline: 5 bots vs old single-placement loop | waiting on owner |
| 12-vocabulary-grammar.md | Vocabulary authority: one sentence shape, 24 words, world and player sentences, laws L1 to L15, reach shapes, tree sentences of the group set | approved |
| ForestBloom-Combo-Lab.html | Live combo simulation on the real engine, with the agreed scoring rule (source `prototypes/forestbloom-explainer/src/lab`) | built, rule not in the simulator yet |
| ForestBloom-Word-Game-Explainer.html | Animated explainer of today's set: 14 trees in 4 groups, 24 words, the world's and player's sentences, breeding (source `prototypes/forestbloom-explainer`, rebuilt with `node build.mjs`; trees, words and example numbers come from the simulator) | built, updated 2026-12-25 |

## Phase 1 result

- **14 basis words** (5 verbs, 2 when, 2 reach, 1 filter, 1 select, 3 do settings) write all 6 presets. Combolands needed 56 for its game.
- **6 presets** in the simulator's data shape (03). Operators in 04: season order, countdowns, caps, multiplier, roots, snags, breeding with part inheritance and repair, mutation lists, keep picks, year targets.
- **Hand-play (05)**, 3 seasons on a 6 x 6 board: a predicted 4-tree chain, two births with slot tables, one mutation, a death to snag, a cap stopping the Aspen loop, an illegal snag placement. No missing word.
- **Findings for the owner:** Aspen pair is the engine and the per-tree cap is the main knob; Linden breeds twice a season; breeding can make a predator (removes living flowering trees); year targets need the simulator; activation does not reset timers.
- **Open numbers for phase 2:** per-tree cap (2), seedling cap N (1), keep picks K (1), mutation chance (10%), year targets (400, 1000, 2000, 3500), hand 3, board size.

## Owner decisions

| ID | Decision |
|---|---|
| FBG-1 | Keep the 5 Combolands verbs and the when / select / do rule shape |
| FBG-2 | Discrete word layer runs the game; the current FB simulation is not kept as the engine |
| FBG-3 | New trees come from breeding on the board, with a seedling cap per season |
| FBG-4 | Trees have a fixed lifespan; on death they become a snag |
| FBG-5 | Vitality is a score that only rises; a rising target each year |
| FBG-6 | Build order: paper word set first, then a fresh small simulator |
| FBG-7 | A bred type joins the draw pool only when the player spends a keep-this-line pick; K picks per year |
| FBG-8 | Six basic trees approved (G1): Oak feeder, Birch multiplier, Aspen relay, Linden pollinator, Rowan decomposer, Willow shaper |
| FBG-9 | Word set approved (G2): 14 words FBW-1 to FBW-14 and the tree slot schema in 02 |
| FBG-10 | Bred children may remove living trees. Removing must pay a big reward in the right case and be a nightmare in the wrong case (mechanism open) |
| FBG-11 | Phase 1 approved (G3). New words may be added when they create a new combo or a new balance tool; 14 words may be too tight a space |
| FBG-12 | Word expansion 1 approved: trees Strangler Fig, Yew, Alder; words FBW-15 to FBW-17; operator rules clean-or-blight, blight spread, soil bonus |
| FBG-13 | Remove fire cap and seedling cap; natural stop: a tree answers each caller once per season. 80 seasons on 12 x 12. Smarter bot (3-season lookahead) before tuning |
| FBG-14 | Breeding is a board rule: any two adjacent trees with age over their own `breedAge` and cooldown ready breed (each once per season, oldest pair first); per-tree `breedCooldown` after breeding. Linden `create child` forces a breed with its oldest neighbour, ignoring readiness, and both trees lose 1 lifespan. Design `.cursor/plans/design/2026-12-17-forest-bloom-board-breeding.md` |

## Basis words

| ID | Word | Kind | Forced by | Approval |
|---|---|---|---|---|
| FBW-1 | add | verb | Oak, Rowan | FBG-9 |
| FBW-2 | boost | verb | Birch | FBG-9 |
| FBW-3 | change | verb | Linden, Rowan | FBG-9 |
| FBW-4 | activate | verb | Aspen | FBG-9 |
| FBW-5 | modify | verb | Willow | FBG-9 |
| FBW-6 | every N | when | Oak, Aspen, Linden, Rowan | FBG-9 |
| FBW-7 | always | when | Birch, Willow | FBG-9 |
| FBW-8 | range r | reach | Oak, Birch, Linden, Rowan, Willow | FBG-9 |
| FBW-9 | roots | reach | Aspen | FBG-9 |
| FBW-10 | tags | filter | Oak, Linden, Rowan | FBG-9 |
| FBW-11 | pick N | select | Linden | FBG-9 |
| FBW-12 | create child | change setting | Linden | FBG-9 |
| FBW-13 | remove | change setting | Rowan | FBG-9 |
| FBW-14 | timer | modify setting | Willow | FBG-9 |
| FBW-15 | target age | amount source | Strangler Fig | FBG-12 |
| FBW-16 | mature M | when gate | Yew | FBG-12 |
| FBW-17 | to soil | add setting | Alder | FBG-12 |
