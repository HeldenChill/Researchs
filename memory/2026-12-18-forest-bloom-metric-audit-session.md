# Forest_Bloom: metric audit, 2026-12-18

**Earlier. Resume from the [Fig value study](2026-12-18-forest-bloom-fig-value-session.md), which corrects the Fig line below.** Executed `2026-12-18-forest-bloom-opus-review-handoff.md`, all four sections. Report: `prototypes/forestbloom-sim/experiments/tree-generation/results/audit/REPORT.md`; scripts in `audit/`. Nothing committed. Gameplay rules and earlier results unchanged. Tests 123/123 and 31/31.

- Codex's F2r3 counts match exactly (24/93 against 1/25). Neither rate is safe to rank rosters with. Strict is underpowered: 4.0% [0, 13].
- At 20 seasons, F2r3 plant-versus-skip calls are near coin-flip rates (11.7% against 10.1%; strict 4.9% against 3.8%). Repeatable share of variance: 54% at 6 seasons, 6% at 20.
- Shared seeds do not give matched draws: 91% of F2r3 streams differ by continuation season 6.
- Best-versus-worst cell results are inflated by hindsight.
- F2r3 cluster fills in seasons 56 to 65 (one-based) and averages 19.5 of 80 seasons with no legal action. Spread is 0.78 [0.65, 0.86] of best, so the 0.80 line is unresolved.
- Fig loses to skip on average on fresh seeds too, partly a bot limitation. Rare repeatable good sacrifices exist (30 contexts), which corrects "no exploit found".

Open for owner and Codex: which question the metric answers, whether to keep the 20-season horizon, whether saturation is intended, the 0.80 line. TG-7 untouched. Not analysed: what the winning Fig boards share.

Seeds now used: 241-244, 401-430, 451-480 (plus 1-50, 101-120, 201-240, 301-310).

Previous: [Fig and decision study](2026-12-18-forest-bloom-fig-and-decisions-session.md).
