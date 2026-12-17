# Forest_Bloom handoff for Claude — Aspen and Elder reach

**DONE 2026-12-18.** Results and next steps: [reach results session](2026-12-18-forest-bloom-reach-results-session.md). Original brief follows, kept for the method.

**Owner approved the four simulation experiments below. Run them and report a recommendation.** No configuration has been selected for the game. Starting point was `main` at `9f4f7c2`. Check the current checkout before working. This handoff contains no new simulation results.

## What changed since the [combo scoring session](2026-12-17-forest-bloom-combo-scoring-session.md)

- Highest scoring potential should come from carefully built long chains. Wide clusters should remain useful, especially at low investment. Explosive growth is welcome.
- Owner judges a build by **setup investment and construction difficulty**. The earlier rarity × value target, “11% of fair” and “half of fair” threshold are retired. Random placements on bot boards measure availability. They cannot establish what a skilled player can construct. The earlier five-step sample covered only six boards.
- Test whether interactions alone can achieve this. Keep **Vitality = sum of base points × (1 + sum of boosts)** per reaction. No length bonus, path multiplier, caps, soil changes or rarity weights. Measure depth as an outcome.
- Background only. [Puyo Puyo Tsu](https://puyonexus.com/wiki/Scoring) rewards group size and chain power separately. [Tetris Attack](https://www.tetrisattack.com/gameplay) distinguishes simultaneous clears from linked clears. [Tony Hawk](https://support.activision.com/tony-hawks-pro-skater-1-2/articles/tony-hawks-pro-skater-1-2-scoring-and-combos) rewards extending a shared combo. Forest_Bloom's first experiment keeps the scoring formula fixed.

## Approved comparison

| Configuration | Aspen on neighbor planted | Elder on snag removal |
|---|---|---|
| Baseline | Roots | Range 1 |
| A | Range 1 | Range 1 |
| B | Roots | Roots |
| C | Range 1 | Roots |

Range 1 means the eight surrounding cells. Roots means connected living trees. Use reaction presets. Hypothesis for C — a planting starts locally, Fig kills a tree, Rowan clears its snag, Elder wakes the connected forest. Check whether the forest survives the cut and whether several Elders make activation trivial. Give all variants the same search effort.

**Important implementation detail.** In [waves.js](../prototypes/forestbloom-sim/src/waves.js), `hears` reads the same reach that [rules.js](../prototypes/forestbloom-sim/src/rules.js) uses for targets. Roots can also hear events beside distant connected trees. Run the four native reach configurations first. Record which events listeners heard and which trees they woke. If remote listening explains a result, isolate it with a diagnostic replay holding listening local. Label that replay separately. Verify both preset changes apply before dealing hands and breeding.

## Suggested protocol

1. Work in [combo-scoring experiments](../prototypes/forestbloom-sim/experiments/combo-scoring/README.md) using an isolated simulator copy. Keep production presets, scoring and lab unchanged. Follow README line-ending instructions. Review `engine.patch` and `report.mjs`. Raw simulator Vitality still uses per-tree scoring. Use pooled scoring for both search and reporting.
2. Hold Yew at range 2 cross, soil at +0.25 per unit, Alder unchanged. Use the lab convention provisionally. One planting shares one reaction across Aspens. Each timer tree starts its own reaction. Count repeated fires, including boost contributions from zero-point relays. Keep autonomous gains separate from player-triggered peaks.
3. Reproduce the [lab checks](../prototypes/forestbloom-explainer/src/lab/check.ts) under baseline. Single Oak gives 60. Five-step example gives 190 × 6.5 = 1,235. [Example board](../prototypes/forestbloom-explainer/src/lab/engine.ts) puts Aspen at (1,4) and Fig at (3,4). Local Aspen misses Fig. Replay this as a diagnostic, then design a reachable chain for each variant. A broken old layout alone proves little.
4. **Compare deliberate builds.** At several small through large budgets, search for strong wide clusters and strong chains in each configuration. Include a mixed layout. Start paired trials with the same resources, card opportunities and time horizon. Match placements, energy and seed sacrifices. Record seasons to maturity, occupied space, soil investment and losses. Document any mismatch. Separate hand-built demonstrations from legal game runs. A shared RNG seed alone may yield different hands after paths diverge.
5. **Measure construction difficulty separately.** Replay successful builds after moving one required tree, substituting its species or delaying one placement. Record which dependencies break, viable substitutes and score loss. Distinguish precise construction from an accidental long tail on an already huge cluster. Trace how much the Elder activation actually adds and whether it can be triggered again.
6. **Sanity-check normal play.** Reuse farmer, network, spreader and saver on the existing 12 × 12, 20-year setup, seeds 1–10 and lifeScale 1, 2 and 3 where feasible. Hold snagRot fixed. Report sample counts, failures, wave-cap hits and seed sensitivity. Bot averages alone cannot decide the winner.

## Return to owner

- One comparison table by investment budget. Show best observed single-reaction Vitality for wide and deep builds, typical results across seeds, cumulative Vitality and repeatability. Include actual costs, causal depth, fire count, distinct trees and point/boost split for representative winners.
- Give replayable layouts and action sequences for a strong chain, a competitive wide cluster and any shortcut that bypasses intended setup. Include seeds, commands, search budget, raw result paths and verification results.
- Explain whether higher investment unlocks a meaningful advantage for deliberate chains while simple clusters remain useful. Separate Aspen's effect, Elder's effect and their interaction. Report inconclusive results honestly. If none succeeds, identify the bottleneck before proposing another experiment. Leave adoption to the owner.
