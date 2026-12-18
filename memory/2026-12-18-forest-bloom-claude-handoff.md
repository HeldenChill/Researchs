# Claude handoff — Forest_Bloom tree generation

Read [owner direction](2026-12-18-forest-bloom-tree-generation.md) first. You own implementation, reproducible experiments and reporting. Owner and Codex handle ideas and design decisions. Start with the vocabulary map and generator. Return evidence and open design questions before broader tuning.

## First deliverable

1. Compare [doc 12](../docs/explorations/forest-bloom-word-game/12-vocabulary-grammar.md) with [vocab.js](../prototypes/forestbloom-sim/src/vocab.js), [presets.js](../prototypes/forestbloom-sim/src/presets.js), and the actual rules and wave handlers. Use the 23 words and 11 REACTION_PRESETS, including reworked Aspen and Rowan. Separate tree, world and player permissions.
2. Produce a readable table of triggers, conditions, reach, targets, effects, state reads/writes and emitted events. Map outputs to possible consumers. Distinguish immediate reactions, later seasons and effects on storage or scoring. Mark constraints such as placement, timing and repeat guards. A matching event alone cannot prove a reachable chain.
3. Build an isolated, deterministic candidate generator under the simulator experiments directory. Separate grammar validity from engine support. Document parameter bounds, sampling seed, excluded combinations and duplicate handling. Report counts within the explored bounds and show representative sentences, including rejected cases and reasons. Keep the original 11 available as controls.
4. Test the map against all 11 controls, invalid combinations, reproducibility and representative reaction traces. Run `npm test` in `prototypes/forestbloom-sim` plus experiment checks. Report commands, results, limitations and a shortlist of candidate groups with testable predictions. Flag any interaction that genuinely requires a new word.

## Experiment sequence

Compare the reference set with one addition, one replacement, then complementary groups and alternative sets. Include cases where two candidates together may work even if neither helps alone. Use matched budgets and starting conditions. Report changes in draw odds when roster size changes. Keep each reach and scoring configuration fixed within comparisons.

Separate ordinary play from searches with advance knowledge. Track opportunity frequency, cost, peak and cumulative Vitality, strategy diversity and whether removing or replacing a popular tree leaves viable alternatives. Replay outliers and retest on fresh seeds. Leave human discovery difficulty to playtests. Follow [L22](../docs/theory/Logical-Space-Base-Theory.md).

## Prior evidence and boundaries

Read the [reach report](../prototypes/forestbloom-sim/experiments/combo-scoring/reach-report.md) and [experiment setup](../prototypes/forestbloom-sim/experiments/combo-scoring/README.md). Pooled scoring and B were tested in a patched copy. Verify the configuration before comparing results with earlier runs. Six hands optimized for peak score cannot establish common dominance.

Preserve existing work. Keep candidate trees experimental. Leave scoring, production defaults, vocabulary extensions and final roster choices for design review. No need to build the lab toggle for this milestone.
