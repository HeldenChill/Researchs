# Forest_Bloom · Soil Language v1 built · 2026-12-19

**Resume here.** Opus implemented the approved [design](2026-12-19-forest-bloom-soil-language-v1.md) on branch `feat/forestbloom-soil-v1`. Not merged, not pushed. 168 tests, scalar bit-identical to main. Read the [report](../prototypes/forestbloom-sim/experiments/soil-v1/REPORT.md) and the [plan with assumptions A1 to A9](../.cursor/plans/implement/2026-12-19-forest-bloom-soil-v1.md).

## Findings to carry forward

- Depletion sets a line: k × income against δ × fires. Above it Mc grows forever, and a farmed chain of L cells scores as time to the power L.
- Fixed charge means increasing returns: stack one cell, best at the chain head.
- Cultivation order matters (18% to 45% loss from the worst order) and greedy play never finds it. At k 0.25 and δ 0.25 cultivation is close to dominant.
- Map, transport and sacrifice add little at the starting values. Sacrifice is ruled out by the linear age schedule, which was an implementation choice.
- The stock roster has no converter, so v1 scores with it say nothing about balance.

## Waiting on the owner

The seven questions at the end of the report. First: whether endless growth is wanted. No roster redesign before that.
