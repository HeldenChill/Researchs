# Forest_Bloom tree generation: map, generator, roster experiments, 2026-12-18

**[Continue with approved decisions](2026-12-18-forest-bloom-session-close.md).** Branch main, **nothing committed**. All work in `prototypes/forestbloom-sim/experiments/tree-generation/`; its `README.md` is the full report (sections 1-11). Follows the [handoff](2026-12-18-forest-bloom-claude-handoff.md) and [owner direction](2026-12-18-forest-bloom-tree-generation.md); design ideas in [value inversion](2026-12-18-forest-bloom-value-inversion.md). Playbook v3.28 holds the lessons.

## Owner decisions this session

| ID | Decision |
|---|---|
| TG-1 | Compatibility statuses invalid / unsupported / inert / valid (built in `lib.mjs` classify) |
| TG-2 | Defer engine expansion; use existing capabilities |
| TG-3 | Follow doc 12: `on activate` should respect reach. Test separately (variant `tg3`) |
| TG-4 | Keep death (tree removed) and remove (snag removed) distinct |
| TG-5 | Test soil on empty cells separately (variant `tg5`) |
| TG-6 | Fix engine crash + regression tests: **done** in `src/rules.js` (forced create child with pick ignores snag cells), `test/tg6-forced-pick.test.js`; `npm test` 123/123 |
| TG-7 | Investigate birth runaway; keep experimental guard; no gameplay rule yet |
| TG-8 | Keep Roots unchanged; study it by controlled experiments |
| Keep | Scoring, explosive growth, original presets, Greedy E as reference ecosystems. No new gameplay rules without approval |

## Files

| File | Role |
|---|---|
| `lib.mjs` | enumerate 52920 one-rule sentences; grammar gate (`validateSentence`), engine gate (`compileTree`), inert check, statuses; controls |
| `traces.mjs`, `check.mjs` | hand boards on real engine; 13 experiment checks (`node --test check.mjs`) |
| `roster.mjs` | game runner with pool override, ENGINE=src/guard/tg3/tg5, Inert padding, per-season log folding, 30 s runaway cap, content-hash disk cache `results/cache/` (key `v2-`) |
| `make-variant.mjs` | copies src to git-ignored `variants/` with exact replacements: `guard` (stop chain at 5000 births), `tg3`, `tg5` |
| `rosters.mjs` | reference rosters A, B (A+G1-G5), D (A+5 greedy), E (greedy new 11); candidate ids C (stable) and S (snag+pick, rejoined after TG-6) |
| `run-priority.mjs` → `results/priority.json` | groups A-E, padded baselines, noise bands |
| `run-loo.mjs` → `results/loo.json` | leave one out for every tree of A, B, D, E |
| `run-phase3.mjs` → `results/phase3.json` | Greedy E one-factor and interaction variants |
| `metrics.mjs`, `run-phase4.mjs` → `results/phase4*.json` | F1-F6 metrics, 18 hill climbs, final scoring, Pareto |
| `noise.mjs`, `run-variant.mjs` | null controls; TG-3/TG-5 runs (`results/variant-*.json`, raw engine, 10 seeds) |

Long runs: `ENGINE=guard node --max-old-space-size=8192 <script>`; cache makes reruns resume. Run `node make-variant.mjs` first in a fresh checkout (variants are git-ignored).

## Key results

- **Generator:** 52920 grammar-valid, 33570 unsupported, 1512 inert, 17838 valid. 11 controls round-trip exactly. Elder 2 cells from a snag never hears Rowan's remove (chain needs geometry).
- **Priority groups (section 7):** G3 timed snag harvester only clear single gain (1.41), G5 conifer culler harmful (0.70); random trees mostly weak (random 11-sets 0.004-0.59 of A).
- **Noise:** reordering the same pool moves score about ±20%; any added card dilutes draws (+Inert 0.58). Score = geometric-mean Vitality vs same-size Inert-padded baseline.
- **Corrections (Codex):** E has 5 Roots trees. Retained vs own roster: A−Yew 27.8%, B−Yew 59.3%, D−Yew 27.9%, E−C14161 72.3%. In-slot replacement: D−Yew 42.9%. D's own order lucky (reorder band 0.63-0.89).
- **LOO:** removing Strangler Fig multiplies Vitality 4.3-5.5× in A, B, D (cause not isolated; blight hypothesis). Enablers: Aspen, Alder, Linden, C4310 roots soil, roots activators C10467, C15395. Single points: Yew in A (0.27), Rowan A/D (0.38). E spread, min 0.48.
- **Greedy E factors:** roots→range 1 0.047; soilBonus 0 0.104; varied lifespan/breeding 0.140; birth activation off 0.48; death activation off 0.53; age→fixed 0.64; tags 0.73; pairs 0.02-0.10. Roots largest but soil and uniform genome nearly as strong.
- **Phase 4 (main and holdout samples):** A F1 1, F5 1, F6 0.45; B F1 0.63, F2 6.4, F3 0.53, F4 23, F5 6; D F1 2.79, F5 0; E F1 157-175, **F6 0** (no observed sign reversal); F2 run 3 F1 1.27, F3 0.66, F6 0.68 (decomposer economy); F4 run 2 F1 2.83, F6 0.65 (activation relay, Yew 77%). F5/F6 searches overfit selection seeds. Pareto 15 of 22.
- **TG-3:** one game peak 3.06M (37× src), hybrids 78%. **TG-5:** hybrids 7% to 38%. Raw engine, 10 seeds, not padded: rerun pending.
- **TG-7 loop confirmed:** bred `on birth, create child` hybrids from the original 11; each birth heard again; lifespan death only at season end; births grow exponentially within one chain (2 of 120 games in A hit the guard).

## Historical questions, answered in session close (README section 11)

R1 keep E as explosive reference; its zero inversion is the L22 question. R2 investigate Strangler Fig. R3 more seeds and contexts for F5/F6. R4 placement-style specialist bots. R5 longer F6 horizon (12-20 seasons). Q1 direct kill/deadwood/soil choices: diagnostic interventions or new player verb. Q2 TG-7 design response. Q3 deeper study of F2 run 3 and F4 run 2 (recommended). Also pending: replay outliers (E, C +5 #8, TG-3 peak), rerun TG-3/TG-5 on guard with 30 seeds and padded baselines.
