# Opus handoff · Forest_Bloom Soil v1 · Simulation pass 2

Implement, run and report the second simulation pass in `prototypes/forestbloom-sim`. Owner and Codex retain gameplay decisions. Start with the [seven decisions](2026-12-19-forest-bloom-soil-v1-build.md), [approved mechanics](../docs/superpowers/specs/2026-12-19-forest-bloom-soil-language-v1-design.md), [first report](../prototypes/forestbloom-sim/experiments/soil-v1/REPORT.md) and [six-rate results](../prototypes/forestbloom-sim/experiments/soil-v1/results/delta-sweep.md).

**Goal** — Find when a player benefits from choosing different land, distributing cultivation, moving Potential or sacrificing a particular tree. Report where each choice loses too. Endless growth from sustained cultivation is intentional. No growth caps, score changes, production roster redesign or UI work.

## Starting point

- Use the current working tree on `feat/forestbloom-soil-v1`. Inspect `git status` first. The new decisions, `small-game.mjs` import guard and `delta-sweep.mjs` may be uncommitted. Preserve them and unrelated files. No merge, push or reset.
- Run `npm test` in the simulator and record the baseline (previously 168 passing). Run `node experiments/soil-v1/delta-sweep.mjs` on Node 24.2+ and compare all 30 rows with the saved table. At 12 seasons and δ = 0.75 the high-M0 site earned 1,215 and the high-P site 1,230. This is one fixed chain with an empty neighboring patch.
- Keep Shape D, waves, one charge per productive activation, the original Alder and scalar behavior. Keep k = 0.25 for primary comparisons. Sweep δ = 0.25, 0.5, 0.75, 1, 1.25, 1.5. The default stays 0.25. Use 0.75 as a candidate, not a settled rate.
- Write new scripts and results under `experiments/soil-v1/pass-2/`. Keep earlier outputs intact. Use reversible experimental fixtures. If an engine hook is necessary, test it first and leave existing behavior unchanged when disabled.

## 1. Land and transport

Extend the exhaustive six-placement comparison across the six rates and 6, 8, 12, 16 and 24 seasons. Compare high M0 and high P with both empty and stocked adjacent patches. Keep conversion capacity, starting stocks and placement opportunities equal across rate comparisons.

Use the old deposit and transfer rates of 2 and 2 as a control. Test 1 and 2, 2 and 4, and 1 and 4 to separate weaker generation from stronger transport. These values are experimental. Track actual P generated, moved, converted and left unused. Identify supply shortages and converter bottlenecks. Compare the best legal sequence with the best sequence excluding movers. A mover appearing in a tied best order does not prove a benefit.

## 2. Concentration and spreading

Reproduce G3 from `growth.mjs`. Compare putting the same budget on each possible single cell against distributing it. Include a straight chain, two scoring branches and a converging network. Vary terrain, firing frequency and tree combinations. Hold the total budget, horizon and board fixed within each comparison.

Separate direct Mc allocations used to isolate scoring from actual plans using legal transfers and conversions. For legal plans include setup time, slots and opportunity costs. Report wins, ties and losses against the best single cell. Show one replayable example each way if found. If spreading never wins, report the tested domain and mechanism without introducing a new rule.

## 3. Selective sacrifice

Use an ordinary tree and an otherwise identical experimental tree eligible for a deliberate removal bonus. Compare keeping it to natural death, removing it early without a bonus and removing it with a bonus. Try ages 2, 4 and 6 of an eight-season life. As trial values, test total qualifying deposits of 1.25× and 1.5× natural legacy. No global increase to early yield.

Inspect `src/season.js` and `src/soil.js`. Age alone cannot identify deliberate removal. Distinguish the direct removal event from aging and secondary blight. Test exactly one deposit, no bonus from blight or snag cleanup, no change for ordinary trees and no accidental bonus from repeated replanting. Report Potential and net Vitality separately. Include lost production, remover cost, blight, delay before reuse and repeated harvest risk. Keep free-remover diagnostics separate from legal play.

## 4. Matched games and decision evidence

Use the extended roster with experimental converters. Stock alone has no converter. Compare the original extended roster against a variant with scarce generation and stronger transport under identical seeds at all six rates. Keep Alder unchanged. Use the same number of cards and describe any differences in targeting or cadence. Run 80 seasons with farmer and scorer, starting with seeds 1–10 for each. Treat these as exploratory runs. Include a bounded planning comparison with legal follow-up placements, since the old one-step bot misses cultivation. Record search limits and avoid access to future draws.

Report paired results by seed, score distribution, largest run share, peak Mc, concentration of cultivation, unused P, transfer and conversion use, depletion, ledger residuals and non-finite outcomes. Distinguish missing opportunities from rejected actions. Check whether matched games diverge in draws or placements. Include negative cases. Do not infer player comprehension or enjoyment from bots.

## Return

Run the complete suite again. Save a reproducible manifest, commands, raw results, example traces and a short `REPORT.md` in the pass directory. Give the owner a decision table showing when each strategy wins, its cost and the evidence limits. Recommend a candidate δ range or explain why the evidence is inconclusive. List changed files, failures, untested cases and remaining design questions. Leave integration to the owner.
