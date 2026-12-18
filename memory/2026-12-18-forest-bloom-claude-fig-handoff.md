# Claude handoff — Forest_Bloom after Phase 4

Implement and run the approved experiments. Owner and Codex own design decisions. Start with Strangler Fig. The generator handoff is complete.

Read [approved R1–R5 and Q1–Q3](2026-12-18-forest-bloom-session-close.md) first. Its interpretation limits take precedence. Work in [tree-generation](../prototypes/forestbloom-sim/experiments/tree-generation/README.md). Inspect roster.mjs, rosters.mjs, run-loo.mjs, metrics.mjs and results/phase4.json. Preserve existing work and baseline results. Use separate outputs and version cache keys when behavior changes.

## 1. Explain the Fig result first

- Reproduce results/loo.json for A, B and D on seeds 1–30. Replace Strangler Fig with Inert in its original slot. Historical Vitality ratios were 5.27×, 4.32× and 5.51× respectively. Audit how truncated games entered those estimates.
- Pair runs by seed, roster, budget, initial RNG state and draw order. Keep the experimental birth guard identical. Log the first divergence, including RNG or draw drift. Separate completed pairs, guard hits and timeouts by arm. Report paired effects, uncertainty and exceptions.
- Trace Fig availability and planting, bot choices, deaths, lost production, snag occupancy and duration, clearing rewards, soil and blight. Show an event sequence explaining a gain and a counterexample if available. Distinguish measured effects from suspected causes.
- Replay actual legal planting decisions. Compare deliberate sacrifice with avoiding sacrifice. Use forced kills, snag clearing or soil edits only in separately labeled diagnostic runs. Check whether ordinary play can exploit the same mechanism.
- Save a standalone Fig report and replay commands before widening the study. If reproduction fails, explain discrepancies before interpreting effects.

## 2. Test meaningful choices on existing rosters

Prioritize F2 run 3, the birth and snag harvesting ecosystem. Determine whether players can pursue distinct strategies or mostly vary tactics within one strategy. Compare A control, E explosive reference, F2 run 2 resilient and F4 run 2 activation relay. Include B designed mix separately. Match roster sizes before drawing conclusions about design methods.

- Expand independent seeds. Record selection and untouched holdout splits per run before tuning. Sample at least 10 distinct decision contexts per seed where available. Report eligibility, exclusions, shortfalls, ties and uncertainty across seeds.
- Separate plant versus skip from placement among legal cells. Log real hands, costs, legal options and delayed effects. Keep injected-card probes separate from observed opportunities. Compare the same decisions after 6, 12 and 20 seasons. Keep peak and cumulative outcomes separate.
- Compare cluster, spread, wait and sacrifice policies with card-priority bots. Show whether action histories and final layouts differ. Include losing replays. Validate F5/F6 on fresh holdouts before any further optimization. Zero F6 means no observed sign reversal. Bot evidence cannot settle P7.

## Boundaries and delivery

Pause large roster searches. Preserve Greedy E, Roots, scoring, reach and production rules. No depth bonus, new player action or permanent birth cap. Investigate TG-7 separately and compare possible fixes before adoption.

Add regression checks for pairing, slot preservation, truncation accounting and decision sampling. Run npm test from prototypes/forestbloom-sim and node --test check.mjs from experiments/tree-generation, plus new tests. Checkpoint long runs and report progress every 15 minutes. Return changed files, commands, seed lists, raw result paths, test outcomes, replay examples, limitations and open design questions.
