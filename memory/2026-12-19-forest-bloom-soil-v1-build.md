# Forest_Bloom · Soil Language v1 built · 2026-12-19

**Earlier record.** Resume from the [session overview](2026-12-20-forest-bloom-soil-simulation-session.md). Opus implemented the approved [design](2026-12-19-forest-bloom-soil-language-v1.md) on branch `feat/forestbloom-soil-v1`. Not merged, not pushed. 168 tests, scalar bit-identical to main. Read the [report](../prototypes/forestbloom-sim/experiments/soil-v1/REPORT.md) and the [plan with assumptions A1 to A9](../.cursor/plans/implement/2026-12-19-forest-bloom-soil-v1.md).

## Findings to carry forward

- Depletion sets a line: k × income against δ × fires. Above it Mc grows forever, and a farmed chain of L cells scores as time to the power L.
- Fixed charge means increasing returns: stack one cell, best at the chain head.
- Cultivation order matters (18% to 45% loss from the worst order) and greedy play never finds it. At k 0.25 and δ 0.25 cultivation is close to dominant.
- Map, transport and sacrifice add little at the starting values. Sacrifice is ruled out by the linear age schedule, which was an implementation choice.
- The stock roster has no converter, so v1 scores with it say nothing about balance.

## Owner decisions · 2026-12-19

**Question 1 approved.** Endless growth is an intended reward for sustained cultivation. When conversion consistently adds more Mc than productive fires spend, the surplus can accumulate indefinitely. The values of k and δ remain experimental.

**Question 2 approved (B).** Depending on terrain and tree combinations, spreading the same Mc across several cells should sometimes beat stacking the chain head. Keep endless growth possible. How to achieve this remains open.

**Question 3 approved (A).** Keep local Potential generation by living trees scarce and transport strong so nearby reserves and geography matter. Exact rates remain open. The tested 2:1 ratio is evidence from one fixture, not a fixed rule.

**Question 4 approved (B).** Certain trees can yield more Potential when deliberately sacrificed than when they die naturally. Eligible trees, timing and amounts remain open.

**Question 5 approved (A).** Charge Mc once per productive activation, even when multiple rules on the same tree produce value together. Separate productive activations each pay. The simulator already follows this rule.

**Question 6 approved (A).** Keep Alder as a basic Potential producer under v1. Its current rule deposits 1 Potential on each neighboring occupied cell every two seasons.

**Question 7 approved (C).** Sweep δ across 0.25, 0.5, 0.75, 1, 1.25 and 1.5. No final rate chosen.

## First sweep after approval

[Controlled land comparison](../prototypes/forestbloom-sim/experiments/soil-v1/results/delta-sweep.md) completed. At δ = 0.75, high natural Mult won at 6 and 8 seasons, while high Potential won at 12, 16 and 24. At 12 the scores were 1,215 versus 1,230. The simulator default remains 0.25. Before choosing a rate, test whether this tradeoff survives scarce generation and strong transport. Spreading and selective sacrifice remain separate design targets.

Next step is the [Opus simulation pass 2 handoff](2026-12-19-forest-bloom-soil-pass-2-opus-handoff.md). Trial values and test designs in that brief are experimental.
