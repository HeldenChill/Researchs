# Claude Opus handoff · Forest_Bloom Soil v1 · Pass 4

**Implement, run and report the transport experiment in this brief.** Work in the existing local checkout at `G:\Projects\Researchs`. Owner and Codex retain gameplay decisions. This brief is self-contained for execution. Read the [owner decisions](2026-12-19-forest-bloom-soil-pass-2-results.md), [soil mechanics](../docs/superpowers/specs/2026-12-19-forest-bloom-soil-language-v1-design.md) and [pass 3 report](../prototypes/forestbloom-sim/experiments/soil-v1/pass-3/REPORT.md) for context.

## Question

When does moving Potential help a converter produce additional Vitality? Pass 3 found that widening mover reach alone increased movement but reduced conversion. At δ = 0.75 the farmer moved a median 479.3 P instead of 264, yet converted a paired median 24.1 P less. Test the value of inward pull and outward push against the same card with movement disabled. Isolate direction from converter reach, target order and changes in placement.

## Starting point

- Inspect `git status --short --branch`, `git log -1 --oneline` and `node --version`. Expected branch `feat/forestbloom-soil-v1`, reference commit `40dce3d` **plus local edits and untracked pass 3 files**. Use the current working tree. A clean checkout of that commit lacks required inputs.
- Work from `prototypes/forestbloom-sim`. Run `npm.cmd test` and `node experiments/soil-v1/pass-3/check.mjs`. Previous baseline was 177 tests passing on Node 24.12.0. Report discrepancies. Inspect pass 3's [setup and game loop](../prototypes/forestbloom-sim/experiments/soil-v1/pass-3/supply.mjs), runner and summary, the pass 2 planner, and the actual transfer and wave code in `src/soil.js` and `src/waves.js`.
- Keep changes inside `experiments/soil-v1/pass-4/`. Preserve the engine, production roster, UI, historical experiments, memory, art and all unrelated changes. No installs, resets, branch changes, commits, merge or push. If required files are absent or existing outputs would be overwritten, stop and identify the conflict.

## 1. Prove the direction and timing

Write behavioral tests first. Show that leaving the mover unchanged fails the idle and push controls, then implement the experimental variants on clones. Preserve the card slot, name, trigger, tags, cadence, target kind and cross reach. Change only the transfer step on `Ex Transfer`.

| Mode | Direction | P requested per target |
|---|---|---:|
| Idle | in | 0 |
| Pull | in | 2 |
| Push | out | 2 |

Use the real `runSeason` path. On a flat 7×7 board, put a mover at (3,3) and a converter at (3,2). Both fire every season and target cells. The converter covers itself plus its four orthogonal neighbors and converts 1 P per target. Start with 2 P on one cell and zero everywhere else. Explicitly enable `soilChargeCaptured: true` because historical experiment helpers may disable it.

- Start on the converter. Pull puts 2 P on the mover before conversion. The mover ends with 1 P and 0.25 Mc. Idle leaves that same balance on the converter.
- Start on the mover. Push gives the northern cell both units first. That converter ends with 1 P and 0.25 Mc. Rotate the converter to (3,4) and repeat. The northern cell retains 2 P and nothing converts because the southern converter cannot reach it. Verify this ordering in traces.
- These fixtures have no productive fire. One converted P gives 0.25 Mc without depletion. Verify both cell balances, conservation, zero transfers under idle and isolation of the original roster.

## 2. Run 504 matched games

Reuse pass 3's `setup(seed, bot, delta, arm)` with `baseline` for self plus cross conversion or `convertOnly` for self plus square. Replace only the cloned mover in the returned pool. Keep the same actions, actual season loop, farmer and plan8 policies. Preserve k = 0.25, ordinary legacy 4, scarce generation, Alder, Shape D and captured timing. No sacrifice traits. Legacy 4 is an experimental control, not a final decision.

1. Reproduce farmer seed 1201 at δ = 0.75 for both pull reaches against `../pass-3/games.jsonl`. Compare V, initial P, movement, conversion, depletion, hands and boards. Confirm idle moves zero P.
2. Cross three modes, two converter reaches and δ = 0.5 and 0.75. Farmer runs 80 seasons on seeds 1301–1330. Plan8 runs 40 seasons on seeds 1301–1312. This gives 12 settings × 42 bot-seed pairs. Keep control replays separate.
3. Save raw rows with pass 3 accounting, seed, bot, direction, reach, rate, turns, hands and board hashes. Distinguish positive transfers, empty requests, disabled actions and games without movers. Report missing or duplicate rows, non-finite scores and absolute ledger residuals above 1e-6. Check same starting maps and hands. Verify fixed farmer histories and quantify planner divergence.

## 3. Return evidence

Compare pull versus idle, push versus idle and push versus pull within each bot, rate and reach. Report paired median changes in Vitality, P converted, Mc spent and unused P on untargeted cells. Include wins, ties, losses, ranges and all seeds. Count repeated transfers separately from conversion. Do not treat repeated seeds across settings as independent games for inference.

Replay one helpful and one harmful example if available. Trace source, destination, conversion and subsequent scoring or stranded stock. Use the idle counterfactual. Discuss cell order, converter capacity, diverted stock and changed decisions. Only claim mechanisms supported by traces.

Save scripts, tests, raw JSONL, selected traces, summary tables, a reproducible manifest and `REPORT.md` under pass-4. Verify the 504 cases independently. Rerun the experiment tests and full simulator suite. Return paths, commands, actual counts, limitations, failed or skipped checks and one recommended owner decision. Stop after this pass.
