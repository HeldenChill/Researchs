# Forest_Bloom · Soil v1 · Pass 4 transport decision

**Owner approved B for targeting and C for distribution.** Each tree ability defines which destinations qualify and how it allocates available Potential among them. Specific filters and roster remain open. Preserve [earlier decisions](2026-12-19-forest-bloom-soil-pass-2-results.md) and the [soil mechanics](../docs/superpowers/specs/2026-12-19-forest-bloom-soil-language-v1-design.md).

**Owner approved A for transfer amount.** Each activation of a transfer ability has one total P budget shared across its destinations. Increasing reach alone cannot increase that budget. With 6 P available, “Transfer 3” split equally among three destinations sends 1 P to each and leaves 3 P at the source. The example illustrates equal distribution only. No change to deposit or conversion amounts.

**Owner approved B for the next simulation.** Compare equal split, single target and weighted distribution under identical total budgets. For example, with 6 P to move and three eligible cells, equal split sends (2, 2, 2), single target could send (6, 0, 0), and illustrative weights (1, 2, 3) send (1, 2, 3). These weights are examples only. Preserve the historical per-target mode to reproduce pass 4.

**Owner approved C for weighting.** Each tree ability using weighted distribution defines its own weighting condition. Targeting determines eligibility. Weights determine how the shared budget is divided among eligible cells. Low existing P and high conversion capacity are possible examples. No specific formulas have been chosen.

## Evidence

[Opus report](../prototypes/forestbloom-sim/experiments/soil-v1/pass-4/REPORT.md) and [paired results](../prototypes/forestbloom-sim/experiments/soil-v1/pass-4/pairs.csv). All 504 rows replayed exactly. 187 tests passed. Compared with idle, pull reduced conversion in 59 of 60 farmer comparisons across 30 seeds and two converter reaches. At δ = 0.75 push raised Vitality in 29 of 60 comparisons, including 21 where conversion fell. Planner placement histories diverged. Prioritize paired score alongside conversion in future tests.

With cross converters at δ = 0.75, the farmer's push sent 51.5% of P north and 9.6% south. When stock runs out, processing cells by row and column favors early targets. The rotation fixture reproduced this bias.

## Open at the end of pass 4

[Pass 5 review](2026-12-20-forest-bloom-soil-pass-5-results.md) supersedes the implementation status below. The experiments now cover shared allocation, provisional tie-breaking and zero-weight behaviour. The owner has yet to select a gameplay rule.

How should a single-target ability choose one destination when several qualify? Tie handling and all-zero weights remain open.

Existing `selectTargets` in `src/rules.js` supports spatial reach and tag filters. A transfer can pick a random subset. The engine still requests the amount per target and spends P sequentially in `src/waves.js`. A cell inside a converter's reach and a cell occupied by a converter are distinct targets. No new selectors or allocation rules implemented yet.
