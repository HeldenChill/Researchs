# Tree generation: vocabulary map and candidate generator (2026-12-18)

First deliverable of the [Claude handoff](../../../../memory/2026-12-18-forest-bloom-claude-handoff.md). Isolated: reads `src`, changes nothing in it. Candidate trees stay experimental.

```
node report.mjs > report.txt     # counts, controls, samples, rejections (seed 20261218)
node traces.mjs > traces.txt     # hand-built boards on the real waves engine
node --test check.mjs            # 11 experiment checks (not in npm test)
cd ../.. && npm test             # simulator, 121 tests
```

Results 2026-12-18: check 11/11 pass, `npm test` 121/121 pass.

## 1. Who may say what

| Actor | WHEN | REACH | KIND | Steps it may use | Run by engine from data |
|---|---|---|---|---|---|
| Tree | every N, always, on planted/death/remove/activate/birth | range (shapes, parts), roots | trees, snags, cells (soil only) | add, boost, modify timer, activate, change remove, change create child | yes |
| World | every 1, always, on death, on birth | in P, event, then-clause (O1) | trees, snags, cards | add to any counter, remove, create child, create copy, modify tags | no: code in season.js, boardbreed.js, economy.js (D2) |
| Player | on choose | in hand/store | cards | create copy to board, remove, add to energy/placements | no: economy.js `play` |

`create copy`, `modify tags`, `in P`, `event`, `kind cards` and `on choose` exist only for world and player. A tree sentence using them passes grammar and fails the engine gate.

## 2. Tree words: trigger, reach, effect, state, events

| Word | Fires or acts when | Reads | Writes | Emits | Constraints in engine |
|---|---|---|---|---|---|
| every N | season end countdown hits 0; also when activated | countdown, `mature` | countdown | — | min N 1 after Willow (L9); countdown starts full at placement; skipped until `reaches age` passes |
| always | never fires; aura read live | source alive, reach, filter | — | — | only boost and modify count; roots aura runs as range 1; condition and pick ignored |
| on planted | a tree is placed in reach (player only) | event cell | — | — | own planting never heard (L6); roots: cell touches source or a root |
| on death | tree removed by a step, or age/blight death | event cell | — | — | age/blight deaths heard only in the season-end run |
| on remove | a **snag** is removed | event cell | — | — | removing a tree emits death, not remove |
| on activate | this tree is the target of activate | — | — | — | heard by the target only, reach ignored for hearing (doc 12 says "in reach") |
| on birth | create child step, or board breeding | parent cell | — | — | board births emit only in waves mode |
| reaches age L | condition | tree age | — | — | self age only; target conditions not built |
| range r / shape / parts | target cells | board | — | — | source cell never covered (L13) |
| roots | living trees joined by touching trees | board | — | — | snags break the chain; holds no snags |
| tags T | filter | target tags | — | — | snags: engine filter is deadwood any-tag, extra tags ignored |
| pick 1 | select | — | — | — | create child: oldest; every other step: random. Other choosers not built |
| add n / read age × k | per target | multiplier of source (L8), target age | vitality | — | snag age reads 0 |
| add to soil | per target cell | — | cell soil | — | only cells with a living tree (doc says cells) |
| boost | aura | — | multiplier of targets | — | fired boost does nothing (trace firedBoost) |
| modify timer | aura | — | effective N of targets | — | fired modify does nothing |
| activate | per target tree | — | — | activate to target | once per (type, source, target) per scope (L5); target fires its every and on activate rules |
| remove (tree) | per target | target age vs lifespan − 2 | tree to snag (young: blight) | death | applied last in wave (L3); fizzles if target changed (L4) |
| remove (snag) | per target | — | snag to free cell | remove | — |
| create child | per target | both genomes | store card, both −1 lifespan, cooldown | birth | needs living target; no pick = breeds with every target |

### Event flow (producers to consumers)

```mermaid
flowchart LR
  P[Player plant] -->|planted| AS[on planted listeners e.g. Aspen]
  AC[activate step] -->|activate| TG[target: every rules and on activate e.g. Hawthorn]
  RT[remove on tree] -->|death| DL[on death listeners e.g. Rowan]
  AGE[age and blight deaths at season end] -->|death| DL
  RS[remove on snag] -->|remove| RL[on remove listeners e.g. Elder]
  CC[create child step] -->|birth| BL[on birth listeners]
  BB[board breeding] -->|birth| BL
  ADD[add, add soil, boost, modify] -.->|no event| X[nothing hears them]
```

Outputs by time: activate, remove, create child resolve inside the same chain. Soil, boost, timer change later seasons (multiplier and countdown). Create child fills the store for later seasons. Snags persist until removed (snagRot off by default). Only `add` to vitality scores.

**A matching event is not a reachable chain.** Trace `figRowanElder`: Fig kills, Rowan clears the snag (remove), Elder 2 cells from the snag never hears it (40 Vitality). `figRowanElderNear`: Elder next to the snag wakes Fig again (100). Hearing depends on the event cell, not on the producer.

## 3. Generator

`lib.mjs`. One rule per tree (all presets do; `breed`/`mutate` read `rules[0]` only). Genome wrapper fixed: broadleaf, lifespan 10, breedAge 5, cooldown 3, so candidates differ only by sentence.

| Slot | Values explored |
|---|---|
| WHEN (10) | every 1-4, always, on planted/death/remove/activate/birth |
| CONDITION (3) | none, self reaches age 2, self reaches age 4 |
| REACH (7) | range 1 and 2 in square, cross, diagonal; roots |
| KIND+FILTER (6) | trees, trees broadleaf/conifer/flowering, snags, cells |
| SELECT (3) | all, pick 1 by random, pick 1 by oldest |
| DO (14) | add 5/10/15/20, add read age × 10, add 1 to soil, boost 0.5/1, modify timer −1, activate, remove, remove + add 20, remove + add age × 10, create child |

Full enumeration, no sampling needed. Seed 20261218 only picks printed examples. Duplicates: canonical slot-order key (0 duplicates); engine twins: same compiled rule (0).

| Stage | Count |
|---|---|
| enumerated | 52920 |
| grammar valid | 52920 (validator has no slot type rules) |
| engine supported | 19350 |
| inert (runs, never changes state) | 1512 |
| live | 17838 |

Engine rejections by reason are in `report.txt` (largest: fired boost/modify 10206, random pick where engine picks oldest or vice versa 9711, cells kind with non-soil steps 5724). All 11 controls pass both gates, round-trip to the exact preset rule and sit in the live set.

## 4. Traces (`traces.txt`)

| Scenario | Shows | Vitality |
|---|---|---|
| aspenWake | planted, then Aspen wakes 3 roots; Hawthorn adds when woken | 30 |
| figRowanElder / Near | spatial gate on remove event | 40 / 100 |
| mournerWithFig / Alone / figAlone | candidate `on death, range 1, activate` relays Fig kills; alone it never fires | 120 / 20 / 30 (boards differ, not a budget-matched comparison) |
| firedBoost, auraAdd, randomBreed | engine gate reasons hold on the real engine | 40, 10, oldest on 20/20 seeds |

## 5. Shortlist for the experiment sequence (predictions to test, not adopted)

| Group | Sentences | Prediction |
|---|---|---|
| G1 death relay | Mourner: on death, range 1, activate; with Fig or Rowan | Raises chain length only with a killer in the roster; season-end old-age deaths also trigger it, a possible recurring shortcut on long-lived boards |
| G2 birth listener | on birth, range 1, add 10 (or activate); with Linden | Passive income from board breeding in mature clusters; dominance risk rises with lifeScale |
| G3 timer harvester | every 2, range 2, snags, remove + add 20; replaces Rowan | Decouples snag scoring from death timing; feeds Elder at season end; tests whether Rowan's trigger matters |
| G4 planting payout | on planted, range 1, add 10; vs Aspen | Higher floor, lower peak; more strategy diversity in ordinary play |
| G5 conifer culler | every 2, range 1, conifer, pick 1 random, remove + add age × 10; with Yew | Yew becomes the harvest target; checks whether old-tree harvest is a shortcut |

All comparisons need matched budgets and starts, fixed reach and scoring, draw odds reported when roster size changes (handoff experiment sequence).

## 6. Open questions for design review

| ID | Question |
|---|---|
| TG-1 | Grammar accepts all 52920 combos. Should doc 12 add slot type rules (boost/modify need always; cells need add to soil; snags cannot be activated)? |
| TG-2 | Engine gaps the grammar can already say (no new word): fired boost (temporary buff), target conditions, pick by oldest for non-breed steps, snag filter by tag, multi-rule trees. Build any, or keep them out of candidates? |
| TG-3 | `on activate` hears regardless of reach; doc 12 says "in reach". Which is the rule? |
| TG-4 | Removing a tree emits `death`, not `remove`; Elder hears only snag removals. Intended? |
| TG-5 | Alder targets cells but soil goes only to cells with a living tree. Intended? |

No interaction found that needs a new word. Every gap found is an engine gap or a missing type rule.

## 7. Owner answers (2026-12-18) and priority groups

| ID | Owner answer | Done |
|---|---|---|
| TG-1 | Compatibility statuses | `classify().status`: invalid / unsupported / inert / valid = 0 / 33570 / 1512 / 17838 in bounds |
| TG-2 | Defer engine expansion | candidates limited to what the engine runs |
| TG-3 | Activation respects reach (doc 12), test separately | variant `tg3` (`make-variant.mjs`), `results/variant-tg3.json` |
| TG-4 | Keep death and snag removal distinct | no change |
| TG-5 | Soil on empty cells, test separately | variant `tg5`, `results/variant-tg5.json` |

```
node make-variant.mjs                                        # variants/guard, tg3, tg5 (git-ignored copies of src)
ENGINE=guard node --max-old-space-size=8192 run-priority.mjs # results/priority.json, about 30 min
ENGINE=tg3 node run-variant.mjs > results/variant-tg3.json   # also src, tg5
node noise.mjs                                               # null controls
```

### Method fixes found on the way

| Finding | Fix (experiment only, src unchanged) |
|---|---|
| Reordering the same 11 moves the score 0.72 to 1.00; adding any card dilutes draws (+Inert: 0.58) | score = geometric-mean Vitality vs the original **padded with Inert trees to the same size**; noise band = 8 reorderings of that baseline |
| TG-6: snag filter + pick + create child (bred child) crashes `src/rules.js:48` | snag+pick candidates kept out of pools; repro test in `check.mjs` |
| TG-7: breeding makes `on birth, create child` hybrids (seen from the original 11 alone). Each birth is heard again; lifespan loss kills only at season end; births grow exponentially inside one chain, out of memory before wave cap L7 | `guard` variant stops a chain over 5000 births and counts the game as runaway; identical below that |
| Hybrid names double per generation | shortened each season (cosmetic) |

### Results (bots network, farmer, saver, spreader; seeds 1-30; retests on 31-50)

| Group | Set | Score vs same size | vs original | Band | Runaway /120 | Top tree share |
|---|---|---|---|---|---|---|
| A | original 11 | 1.00 | 1.00 | 0.98-1.16 | 2 | Yew 66% |
| B | +G1 Mourner | 1.01 | 0.79 | 1.07-1.29 | 2 | Yew 67% |
| B | +G2 Cradle | 1.08 | 0.85 | " | 5 | Yew 63% |
| B | **+G3 Harvester** | **1.41** | 1.11 | " | 1 | Yew 66% |
| B | +G4 Welcome | 0.98 | 0.77 | " | 2 | Yew 64% |
| B | **+G5 Culler** | **0.70** | 0.55 | " | 4 | Yew 48% |
| B | +G1-G5 | 1.24 | 0.63 | 0.79-1.17 | 1 | Yew 40% (eff 6.4) |
| C | +1 random ×10 | 0.52-1.45 | | 1.07-1.29 | 0-4 | Yew 47-69% |
| C | +5 random ×10 | 0.63-2.05 | | 0.79-1.17 (size 16) | 0-3 | #8 top C4583 |
| D | original + greedy 5 | 5.50 | 2.80 | | 4 | Yew 47% |
| D | same, fresh seeds | **4.85** | 2.19 | | 0 | Yew 45% |
| E | random 11 ×10 | 0.004-0.59 (9 of 10 under 0.1) | | | 0 | one at 95% |
| E | greedy new 11 | 175 | 175 | | 0 | C14161 32% |
| E | same, fresh seeds | **157** | 157 | | 0 | C14161 31% |

D picks, in order: `every 3, roots, cells, add 1 to soil` · `on death, age 2, range 2, snags, remove + add 20` · `every 1, range 1 cross, add target age × 10` · `on death, age 2, roots, activate` · `on death, range 2, snags, remove`. Four of five hear death: they extend the Fig/Rowan/Elder line rather than replace Yew.

E picks: 6 of 11 use **roots** (soil, activate on death/birth, `on activate, roots, add 20`), 4 use `add target age × 10` or flat adds on timers. Farmer median 8.9 M vs 38 k for the original.

Leave one out (remove top tree, pad with Inert):

| Set | Removed | Score after | Reading |
|---|---|---|---|
| original 11 | Yew | 0.28 | original depends on Yew: no viable alternative |
| +G1-G5 | Yew | 0.73 (padded) | partial alternatives |
| D greedy 5 | Yew | 1.54 (padded), 0.78 of original | Yew replaceable |
| E greedy new | C14161 | 127 | no single-tree dominance: structural |

### Reading (predictions for design review, nothing adopted)

1. **Roots is the shortcut candidate.** Roots reach covers the whole connected forest. Roots activators and listeners turn every placement or death into a board-wide wave. E reaches 157× on fresh seeds without one dominant tree, so the dominance is in a word (`roots`) plus age-scaled adds, not in one sentence. L22 risk: dense blob play wins everything.
2. **Original roster depends on Yew** (66% share; removing it leaves 28%). Death-line additions (G3, D) reduce that dependence while adding Vitality.
3. **Complementary groups exist.** The root-wide death relay (D step 4) is a stronger form of G1, which alone did nothing at range 1.
4. **Random generated trees are mostly weak**: a random 11-set is 0.4% to 59% of the original. The generator needs selection, not sampling.
5. **TG-3 and TG-5** (raw engines, no guard, seeds 1-10 medians, inside noise): TG-3 one game peaks at 3.06 M (37× src), hybrids 78% of Vitality; TG-5 hybrids 7% to 38%. Both raise hybrid power; replay pending.

### Open

| ID | Item |
|---|---|
| TG-6 | Engine crash on snag + pick + create child. Fix in src? |
| TG-7 | Birth runaway from bred `on birth, create child`. Rule needed (cap, no create child on birth trigger, or lifespan death mid-chain)? |
| TG-8 | Roots reach as board-wide shortcut: limit roots (size cap, distance) or keep and test with a greedy bot that has advance knowledge? |
| Pending | Replay outliers (E greedy, C +5 #8, TG-3 peak); rerun TG-3/TG-5 on guard engine with 30 seeds and padded baselines |

## 8. Corrections to section 7 (owner and Codex review, 2026-12-18)

| Claim in section 7 | Correct | Source |
|---|---|---|
| E has 6 Roots trees | **5**: C4310, C10467, C15395, C7390, C14161 | priority.json path |
| D: Yew replaceable (1.54) | That compared against the padded original. Against D itself, D minus Yew keeps **27.9%**: D depends on Yew as much as A does | logMean ratio, same seeds |

Retained Vitality against each roster's own performance (section 7 runs, Inert appended at the end): A − Yew 27.8%, B − Yew 59.3%, D − Yew 27.9%, E − C14161 72.3%. Matches Codex.

**Ordering matters for these numbers.** Section 7 appended the Inert at the end, which changes the draw order. Phase 2 below replaces the tree in its own slot: D − Yew keeps 42.9%, A − Yew 27.5%, B − Yew 54.7%, E − C14161 71.5%. D's own order is lucky: 6 reorderings of D give 0.63 to 0.89 of D (selection bias of the greedy search, which chose trees on this order).

**TG-6 fixed** (owner approved): `src/rules.js` forced `create child` with `pick` keeps only cells with a living tree. Regression tests `test/tg6-forced-pick.test.js` (2). `npm test` 123/123. Snag+pick candidates rejoin the pools as `S` ids (C ids unchanged).

## 9. Structural dependencies: leave one out for every tree (`run-loo.mjs`, `results/loo.json`)

Tree replaced by Inert in its slot. Guard engine, 4 bots × seeds 1-30. Retained = geometric-mean Vitality vs the roster. `*` = under 2% direct Vitality share; `~` = inside the roster's reordering band.

| Roster | Band | Retained per removed tree |
|---|---|---|
| A | 0.96-1.19 | Oak 0.89, Birch 0.94*, **Aspen 0.65***, Linden 1.04*~, **Rowan 0.38**, Willow 1.09*~, **Fig 5.27***, **Yew 0.27**, Alder 0.74*, Elder 0.83*, Hawthorn 0.77 |
| B | 0.99-1.18 | Oak 0.97, Birch 1.07*~, Aspen 0.78*, Linden 1.03*~, Rowan 0.51, Willow 1.04*~, **Fig 4.32**, Yew 0.55, Alder 0.81*, Elder 1.01*~, Hawthorn 0.89, G1 0.98*, G2 0.96, G3 0.79, G4 0.93, G5 1.18*~ |
| D | 0.63-0.89 | Oak 0.81~, Birch 0.88*~, Aspen 0.51*, Linden 0.63*, Rowan 0.38, Willow 0.70*~, **Fig 5.51***, Yew 0.43, Alder 0.77*~, Elder 0.85*~, Hawthorn 0.75~, **C4310 0.51***, C10280 0.69~, C93 0.66~, C10467 0.82*~, C9663 0.66*~ |
| E | 1.02-1.13 | C93 0.70, **C4310 0.54***, **C10467 0.53***, C4336 0.76, **C15395 0.48***, C7390 0.66*, C14161 0.72, C3372 0.69*, C5898 0.75*, C1941 0.80, C2207 0.84 |

Per bot, per seed, peak, cumulative, fires by trigger and runaways for every row are in `loo.json`.

- **Strangler Fig is a net loss in A, B and D**: removing it multiplies Vitality 4.3 to 5.5. Cause not isolated yet. Hypothesis: it kills young broadleaf trees, which leave blight snags that spread (section 2, killTree). Test next by replacing Fig with an old-only killer.
- **Enablers** (little direct Vitality, large loss when removed): Aspen in A and D, Alder in A, Linden in D, C4310 (roots soil) in D and E, the roots activators C10467 and C15395 in E.
- **Single point of failure**: Yew in A (0.27), Rowan in A and D (0.38). E has no tree under 0.48: dependency spread over a web.

## 10. Greedy E isolated (`run-phase3.mjs`, `results/phase3.json`)

One factor per row, E unchanged = 1.000 control. Seeds 1-30 and holdout 31-50.

| Factor | Change | Score | Holdout |
|---|---|---|---|
| Roots | all 5 roots reaches to range 1 | **0.047** | 0.045 |
| Soil | soilBonus 0 (trees unchanged) | **0.104** | 0.106 |
| Genome values | lifespan 6-12, breedAge and cooldown varied | **0.140** | 0.134 |
| Birth activation | C15395 to Inert | 0.477 | 0.472 |
| Death activation | C10467 to Inert | 0.526 | 0.493 |
| Age-scaled production | age × 10 to fixed add 20 (3 trees) | 0.636 | 0.617 |
| Tags | cycle broadleaf, conifer, flowering | 0.725 | 0.692 |

| One roots tree to range 1 | Score | | One age tree to fixed | Score |
|---|---|---|---|---|
| C15395 (birth activate) | 0.470 | | C93 | 0.893 |
| C10467 (death activate) | 0.475 | | C4336 | 0.862 |
| C4310 (soil) | 0.681 | | C1941 | 0.883 |
| C14161 (activate add 20) | 0.731 | | | |
| C7390 (soil) | 0.774 | | | |

Interactions: roots + age 0.025, roots + soil 0.024, roots + birth off 0.044, roots + death off 0.050, age + soil 0.069, birth + death off 0.099, tags + life 0.080.

**Reading.** Roots is the largest single factor, but not the only one: soil and uniform genome values each cut E to 10-14%. Each roots tree matters (0.47 to 0.77), none alone. Age-scaled production matters least. Uniform lifespan and breeding values matter more than tags: likely synchronised breeding and births feeding the birth activator (to test). E has **no value inversion** (F6 = 0 below): planting always beats skipping.

## 11. Multi-objective roster generation (`metrics.mjs`, `run-phase4.mjs`, `results/phase4.json`)

### Metrics (defined before optimizing; hypotheses)

| ID | Metric | Floor / limits |
|---|---|---|
| F1 | Geometric-mean Vitality vs A, 4 bots | — |
| F2 | Effective number of Vitality contributors, exp(Shannon) by tree kind (hybrids one kind) | F1 ≥ 0.25 |
| F3 | Min over trees of retained Vitality when it becomes Inert | F1 ≥ 0.25 |
| F4 | Effective number of (tree kind, trigger) pairs among fires | F1 ≥ 0.25 |
| F5 | Specialist bots (one per tree: plants it first, farmer cells). Viable = ≥ 0.8 of best specialist and its tree's planted share ≥ 1.5× the plain farmer's | F1 ≥ 0.25. Limit: bots differ only in card preference; no placement or timing strategies |
| F6 | Matched counterfactuals at seasons 8, 16, 24, 32 (farmer play): plant tree c next to the forest vs skip, and next to vs isolated. Next 6 seasons farmer, same cloned RNG. Flip = 2 min(p+, p−) of sign of the difference (5% tolerance), mean over pairs | F1 ≥ 0.25. Player placement choices only; kill, clear deadwood and soil choices enter only through which tree is planted where |

Not measured, and not proxied: kill-vs-preserve, remove-vs-keep deadwood and improve-vs-keep-poor-soil as **direct** player actions. The player has no such action in the engine; they happen automatically through trees. Proposal: diagnostic forced interventions (remove a snag, kill a tree) on cloned states, labelled automatic, or a player verb added by design review.

### Search and budget

Pool: 351 trees (priority screen 305 stratified by role class, originals, G1-G5, D and E picks, 30 random S). Per objective 3 independent hill climbs from random 11-sets (seeded), mutation = swap one slot, accept if not worse. Below the F1 floor a run climbs F1 first (the first attempt scored 0 below the floor: 8 of 18 runs never moved; fixed and rerun). Steps: F1, F2, F4 80; F3, F5, F6 40. Selection seeds 1-5 (F5 1-3, F6 1-2). Final values on fresh seeds: F1, F2, F4 on 1-30 and holdout 31-50; F3 on 31-40; F5 on 31-35; F6 on 4-6. Guard engine.

### Results (final, fresh seeds)

| Roster | F1 | F1 hold | F2 | F3 | F4 | F5 | F6 | Runaways | Pareto | Selection value |
|---|---|---|---|---|---|---|---|---|---|---|
| ref A | 1.00 | 1.00 | 3.07 | 0.23 | 15.7 | 1 | 0.45 | 6 | yes | |
| ref B | 0.63 | 0.60 | 6.43 | 0.53 | **23.0** | **6** | 0.33 | 2 | yes | |
| ref D | 2.79 | 2.19 | 3.99 | 0.36 | 22.7 | 0 | 0.26 | 4 | yes | |
| ref E | **175** | **157** | 4.92 | 0.50 | 16.7 | 1 | **0.00** | 0 | yes | |
| F1 run 1 | 1.18 | 1.11 | 3.98 | 0.28 | 12.0 | 2 | 0.67 | **15** | yes | 0.98 |
| F1 run 2 | 1.39 | 0.89 | 2.17 | 0.28 | 9.7 | 0 | 0.56 | 0 | yes | 1.48 |
| F1 run 3 | 2.07 | 1.95 | 2.38 | 0.32 | 9.4 | 0 | 0.12 | 0 | | 1.70 |
| F2 run 1 | 0.26 | 0.25 | 5.60 | 0.55 | 12.6 | 2 | 0.30 | 0 | yes | 5.75 |
| F2 run 2 | 0.53 | 0.55 | **6.45** | **0.75** | 9.5 | 0 | 0.44 | 0 | yes | 5.95 |
| F2 run 3 | 1.27 | 1.09 | 5.27 | 0.66 | 11.1 | 0 | **0.68** | 2 | yes | 5.49 |
| F4 run 1 | 1.11 | 0.98 | 3.78 | 0.44 | 19.8 | 2 | 0.29 | 0 | yes | 19.95 |
| F4 run 2 | 2.83 | 2.27 | 2.34 | 0.25 | 18.2 | 0 | 0.65 | 2 | yes | 18.11 |
| F4 run 3 | 0.52 | 0.43 | 1.75 | 0.22 | 11.9 | 1 | 0.23 | 0 | | 12.18 |
| F3 run 1 | 0.34 | 0.33 | 1.89 | 0.24 | 8.8 | 1 | 0.39 | 0 | | 0.22 |
| F3 run 2 | 0.10 | 0.08 | 3.37 | 0.62 | 7.2 | 0 | 0.68 | 0 | under floor | under floor |
| F3 run 3 | 2.24 | 1.68 | 2.67 | 0.50 | 9.7 | 0 | 0.33 | 0 | yes | 0.59 |
| F5 run 1 | 0.55 | 0.40 | 4.04 | 0.49 | 8.8 | 2 | 0.48 | 0 | yes | 6 |
| F5 run 2 | 0.38 | 0.38 | 3.99 | 0.57 | 11.5 | 1 | 0.47 | 0 | yes | 3 |
| F5 run 3 | 0.93 | 0.90 | 1.13 | 0.00 | 11.1 | 0 | 0.23 | 0 | | 2 |
| F6 run 1 | 0.26 | 0.28 | 2.85 | 0.27 | 5.9 | 1 | 0.45 | 0 | | 0.66 |
| F6 run 2 | 0.87 | 0.84 | 3.18 | 0.47 | 12.7 | 1 | 0.26 | 8 | yes | 0.61 |
| F6 run 3 | 0.23 | 0.17 | 3.68 | 0.41 | 16.7 | 1 | 0.52 | 0 | under floor | under floor |

Full tree lists (sentence, tags, engine rule), per-tree LOO, specialist results and F6 flip pairs for every roster are in `phase4.json`.

### Findings

1. **Selection bias is large for F5 and F6.** F5 searches found 6, 3 and 2 viable strategies on seeds 1-3; fresh seeds give 2, 1, 0. F6 searches reached 0.66 and 0.61; fresh contexts give 0.45 and 0.26. F2 and F4 hold up (within about 10%). F5 and F6 need more seeds and contexts before they can be optimized.
2. **B, built by hand, has the most strategy diversity (6 viable specialists: Aspen, Linden, Yew, Alder, Elder, G3) and the most interaction types (23).** No search beat it on F5 or F4.
3. **E: maximum productivity, no inversion.** Every placement helps in every tested context. Strong candidate for L22's trivial shortcut: high payoff without a decision.
4. **Inversion and productivity can coexist.** F4 run 2 (F1 2.83, F6 0.65) and F2 run 3 (F1 1.27, F6 0.68, F3 0.66, F2 5.3).
5. **Pareto front holds 15 of 22 rosters.** In 6 dimensions almost nothing is dominated; the front shows trade-offs but does not rank.
6. **Connect vs isolate mirrors plant vs skip** in every roster: in 6 seasons an isolated tree is worth about the same as not planting. The current F6 cannot separate connecting from planting.
7. **Pressure towards breeding and snags.** Generated rosters lean on `on birth`, `on death`, snag harvest and `create child`: F2 run 3 has 4 snag or birth harvesters and 3 breeders.

### Representative builds

- **E, the roots web** (157×): roots soil (C4310, C7390), roots activators on birth and death (C15395, C10467), `on activate, roots, add 20` (C14161), age-scaled timers. Each placement or birth wakes the whole connected forest; soil multiplies it; uniform lifespan synchronises breeding. No choice where or whether to plant.
- **B, the hand-built mix** (0.63): six different trees can anchor a viable build. Yew is 40% of Vitality, Rowan the main dependency (0.53).
- **F2 run 3, the decomposer economy** (1.27): births and deaths feed snag harvesters (S80, S365, C15119), breeders on death and planting (C9875, C10274, C8705), a removal-triggered roots harvester (C12334). Yew 0.66 retained when removed: no hard dependency. Planting flips sign in 25-42% of contexts for most trees.
- **F4 run 2, the activation relay** (2.83): birth and timer activators feed snag clearers (C13093, C264, G3) and Elder. Yew still 77% of Vitality and a hard dependency (0.25).

### Recommendations and open questions

| ID | Item |
|---|---|
| R1 | Keep E as the explosive reference; treat its zero inversion as the L22 question, not Roots alone (Roots, soil and uniform genome each cut it to 5-14%) |
| R2 | Investigate Strangler Fig: removing it multiplies Vitality 4-5× in A, B, D |
| R3 | F5 and F6 need more seeds and contexts (selection bias); next step: 10+ contexts per seed, holdout per run |
| R4 | F5 limited by card-preference bots. Proposal: placement-style specialists (spread vs cluster, timing) to test genuinely different builds |
| R5 | F6 cannot separate connecting from planting at a 6-season horizon; try 12 to 20 seasons |
| Q1 | Direct kill, deadwood and soil choices are not player actions in the engine. Add diagnostic forced interventions, or a player verb (design review)? |
| Q2 | TG-7 birth runaway: guard kept, no rule. Its causal loop is confirmed (bred `on birth, create child`, lifespan death only at season end). Choose a design response later |
| Q3 | Which Pareto rosters go to deeper study: F2 run 3 and F4 run 2 recommended (productive, inverting, different mechanisms) |

## 12. Fig study and decision study (2026-12-18, after owner approval of R1-R5, Q1-Q3)

Claude ran both studies; owner and Codex make the design decisions. No rule, roster, scoring or bot changed.

- [Strangler Fig report](results/fig/REPORT.md): `loo.json` ratios reproduced exactly (5.268 / 4.324 / 5.511). The effect is larger on completed pairs alone (5.75 / 4.58 / 6.06), so it does not come from truncation. Fig removals are mostly young, so they make blight snags; blight spread is 3 to 7 times higher, while living trees and births collapse. In legal-play replays, deliberate sacrifice loses to avoiding it. Clearing blight (diagnostic only) doubles the following 12 to 20 seasons.
- [Decision report](results/decisions/REPORT.md): single-rollout comparisons drift with the RNG. They now use common random numbers (5 continuation seeds) plus a noise category. On holdout seeds 201 to 240, F2 run 3 is 79% noise at 12 seasons, and its robust decisions reverse more than in A, B or A16. Its spread layout is near viable (0.78 holdout, 0.90 selection) and distinct, trading cumulative value for peak. Sacrifice and card priority are tactics within clustering. F5 and F6 do not hold on fresh seeds.
- New files: `fig-study.mjs`, `fig-analyze.mjs`, `fig-replay.mjs`, `fig-sacrifice.mjs`, `fig-sacrifice-analyze.mjs`, `decisions.mjs`, `decisions-analyze.mjs`, `policies.mjs`, `policies-analyze.mjs`, `validate-f5f6.mjs`. Tests: `fig-check.mjs`, `decisions-check.mjs`. Engine `guardtrace` (make-variant.mjs) is the guard engine plus counters. `rosters.mjs` gains `STUDY` (F2r2, F2r3, F4r2, A16); `ROSTERS` is unchanged.

### Metric audit (2026-12-18, later)

`results/audit/REPORT.md` corrects and extends section 12. Scripts are in `audit/`; earlier result files are unchanged. Read it before quoting horizon flips, "placement matters", spread's 0.78 or the Fig conclusion.

### Fig value study (2026-12-18, latest)

`results/fig-value/REPORT.md`: can a player recognise a good Strangler Fig play? No reliable cue found on fresh seeds. Scripts are in `fig-value/`; the blind exercise is in `results/fig-value/exercise/`. It corrects the audit's "useful sacrifices exist".
