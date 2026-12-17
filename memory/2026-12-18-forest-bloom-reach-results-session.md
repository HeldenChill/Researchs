# Forest_Bloom session: Aspen and Elder reach experiment (2026-12-18)

**RESUME HERE.** The four approved reach experiments and one follow-up are done. **B (Aspen roots, Elder roots, remote listening) is the candidate. Nothing is adopted.** Waiting for the owner: add a Baseline / B switch to the combo lab so the owner can play both (proposed, not answered).

Full numbers, limits, commands and replayable builds: [reach-report.md](../prototypes/forestbloom-sim/experiments/combo-scoring/reach-report.md). Brief it answers: [handoff](2026-12-17-forest-bloom-reach-handoff.md). Scoring rule and lab: [combo scoring session](2026-12-17-forest-bloom-combo-scoring-session.md).

State: branch `main`, **nothing committed this session** (experiment files, memory, playbook v3.27, `CLAUDE.md`). Simulator `src`, presets, scoring and lab unchanged; 121/121 tests.

## Owner's words this session

- Run all four; compare deliberate builds by setup investment and construction difficulty; scoring unchanged; report before adopting anything.
- Then: run B with adjacent-only listening. The one-Elder legal test was offered in the same question and not picked up; it has **not** been run.
- Wanted progress checks every 15 minutes during long runs (both check jobs are cancelled).

## Results

Best single planting at 32 seasons / 48 placements / 30 seeds, median of 6 hand seeds. Wide = at most 2 steps; deep = 5+ steps with at least half of the value from step 3 on.

| Config | Aspen / Elder | Wide | Deep | Deep wins |
|---|---|---:|---:|---:|
| Baseline | roots / range 1 | 6.09M | 681K | 0/6 |
| A | range 1 / range 1 | 28K | 32K | 3/6 |
| **B** | roots / roots | 7.65M | **24.47M** | **6/6** |
| C | range 1 / roots | 32K | 3.19M | 6/6 |
| B, adjacent-only listening | roots / roots | 592K | 1.09M | 2/6 |

- B at smaller budgets: wide leads at 8 and 16 seasons, deep leads on 4 of 6 hand seeds at 16 and 24. Simple clusters stay useful.
- Local Aspen (A, C) destroys wide clusters. C's chains run mostly on timers in bot play (7% of Vitality started by planting, farmer, life x2).
- Adjacent-only listening: longer chains (6.3 steps against 5.0), fewer distinct Elders (4 against 7), values 13x to 22x smaller, but only near parity. Inconclusive: the search missed deep builds on 3 of 6 hand seeds at 24 seasons.

## Open concerns about B

1. Stacked Elders: investment buys more Elders, not longer chains. With one Elder (hand-built 36 trees) deep / wide falls from 3.4 to 1.3.
2. Nearly all value of rooted builds, wide ones too, depends on hearing events beside any connected tree.
3. Deep builds are only somewhat harder: moving one tree halves Vitality in 20% of cases against 13% for wide (32 seasons).
4. Whole-game Vitality has no clear winner. An earlier message said wide accumulates more; that came from one subset of builds and was corrected.
5. Search knows future hands and only 6 hand seeds were used: values are ceilings. Noise is about 1.3x to 1.4x at 32 seasons.

## Possible next steps

- Owner plays B in the lab (recommended): can a person see and build these chains, and do stacked Elders feel earned?
- One Elder only, in legal games (diagnostic).
- More search effort on deep builds under adjacent-only listening, if that rule is still wanted.
- If B is adopted: change the Elder preset, doc 09 and doc 12, the explainer and the lab. Yew range 2 cross and the pooled scoring rule are also still missing from the simulator.

## Files

In `prototypes/forestbloom-sim/experiments/combo-scoring/`: `reach.patch` (after `engine.patch`: config switch, causal log, `localListen`, faster roots), `reach-lib.mjs`, `reach-check.mjs`, `reach-search.mjs`, `reach-bots.mjs`, `reach-pooled.mjs`, `reach-analyze.mjs`, `reach-difficulty.mjs`, `reach-replay.mjs`, `reach-results/`. The patched copy `srcx/` is ignored by git; the README says how to rebuild it.
