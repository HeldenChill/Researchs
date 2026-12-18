# Forest_Bloom — Fig study and decision study, 2026-12-18 (later session)

**Earlier. Resume from the [Fig value study](2026-12-18-forest-bloom-fig-value-session.md). The [metric audit](2026-12-18-forest-bloom-metric-audit-session.md) corrects the noise and horizon readings below.** The owner pasted a request to execute `2026-12-18-forest-bloom-claude-fig-handoff.md` (R1–R5 and Q1–Q3 approved). Claude owns implementation and experiments; owner and Codex own design decisions. Sections 1 (Fig) and 2 (decision metrics, F2 run 3 first) are **done**. TG-7 has **not** been investigated. **Nothing is committed** (main, dirty). Playbook updated to **v3.30**.

Work dir: `prototypes/forestbloom-sim/experiments/tree-generation/`.

## Session flow

```mermaid
flowchart TD
  H[handoff read] --> V[guardtrace engine: guard plus counters]
  V --> R[loo.json reproduced exactly]
  R --> P[paired Fig vs Inert games: A B D, seeds 1-30, 4 bots]
  P --> S[sacrifice vs avoid replays on real hands]
  S --> FR[Fig REPORT]
  FR --> D1[decision sampler, single rollout, selection seeds 101-120]
  D1 --> X[drift found: placement matters 99 percent everywhere]
  X --> C[CRN fix: K=5 shared continuations, noise category]
  C --> HO[holdout 201-240: decisions, policies, F5 F6 recheck 301-310]
  HO --> DR[decision REPORT, README section 12, playbook v3.30]
```

## Results: Fig (`results/fig/REPORT.md`)

- Reproduction is exact: A 5.268, B 4.324, D 5.511. The engine copy `guardtrace` matches `loo.json` Vitality.
- Truncated games were counted at their Vitality when stopped. They are not the cause: completed pairs alone give 5.75, 4.58 and 6.06. All stops were birth-guard hits (fig arm 2/1/4, inert arm 6/6/7); there were 0 timeouts.
- The effect is concentrated by bot: farmer 24.6, 24.6 and 31.2×; spreader 6.5–10×; saver and network under 2.3×. Inert does better in 99–104 of 120 pairs.
- First divergence: median season 10, 16 and 18 (A, B, D). Of 360 pairs, 312 first differ on the board or in Vitality, 39 in play, 1 in RNG state, and 8 never diverge.
- Measured mechanism:
  - Fig removes mostly young broadleaf, and each young removal makes a blight snag.
  - Blight spreads to adjacent kin every season and never rots (snagRot off).
  - Blight spread is 3–7× higher with Fig.
  - Tree-seasons are about halved and births drop 2–6×.
  - Fig's own payout is tiny (174, 224 and 2848 against a loss many times larger).
- Replays: A farmer 18 shows the gain (fig arm 28k vs inert arm 695k). The counterexample is B network 13, where blight comes from G5 or hybrid removals in the inert arm: path dependence.
- Sacrifice replays (contexts A 299, B 277, D 253):
  - At 12 seasons, sacrifice vs avoid is 0.74, 0.89 and 0.62.
  - Sacrifice vs skip is 0.50, 0.55 and 0.32.
  - Avoid also loses to skip. A suspected reason is that farmer later plants broadleaf next to Fig, and skip saves one placement cost.
  - Diagnostic: one forced young kill does about as much harm as a sacrifice.
  - Diagnostic: clearing blight gives 2.0–2.3×.
  - Conclusion: Fig is a trap card under these bots, with no exploit found in ordinary play.

## Results: decisions (`results/decisions/REPORT.md`)

- Metric problem: one rollout per option, on the game RNG, measures drift. "Placement matters" was about 99% at 20 seasons in every roster.
- Fix (CRN): after the decision season, every option continues on the same 5 continuation seeds (`seed*100000+season*100+k`). A decision counts only if all 5 agree, with ties within 5%; otherwise it is **noise**.
- Holdout plant-vs-skip noise at 6, 12 and 20 seasons:

| Roster | 6 seasons | 12 seasons | 20 seasons |
|---|---:|---:|---:|
| F2r3 | 45% | 79% | 87% |
| F2r2 | 55% | 83% | 87% |
| F4r2 | 49% | 82% | 90% |
| A | 46% | 66% | 75% |
| B | 47% | 64% | 74% |
| A16 | 39% | 60% | 70% |
| E | 7% | 26% | 67% |

- Robust plant-vs-skip reversal at 6 seasons: F2r3 0.37, F2r2 0.43, F4r2 0.35, A 0.24, B 0.25, A16 0.27, E 0.02.
- Calls that flip between 6 and 20 seasons: F2r3 24 of 93 (26%, the most), A 13%, A16 3%.
- Policies (holdout; viable ≥0.8× best, distinct ≥1.0 pooled SD on season-40 layout plus actions):
  - F2r3 spread scored 0.78 (0.90 on selection seeds) and sits 1.46 SD from cluster. It has the higher peak and about 40% of cluster's cumulative, so it is a candidate second strategy that is not established.
  - Sacrifice sits 0.26–0.40 SD from cluster in every roster: a tactic within clustering.
  - Specialists: 0 are both viable and distinct on holdout.
  - E: cluster wins 39 of 40 seeds.
- Board saturation: with snagRot off, cluster fills the F2r3 board by about season 58 in 40 of 40 games.
- F5/F6 recheck with the old code on seeds 301–310: B F5 6→1, D F5 0→4, D F6 0.26→0.61. They are unstable; do not optimise them.
- Size control: B is close to A16, so B's differences cannot be separated from roster size.

## Files

| File | Role |
|---|---|
| `make-variant.mjs` (edited) | `guardtrace` variant; CLI takes an optional variant name |
| `rosters.mjs` (edited) | `PHASE4` names plus a `STUDY` map (F2r2, F2r3, F4r2, A16). `ROSTERS` is unchanged on purpose |
| `fig-study.mjs`, `fig-analyze.mjs`, `fig-replay.mjs` | paired games, summary, season-by-season replay |
| `fig-sacrifice.mjs`, `fig-sacrifice-analyze.mjs` | real-hand Fig branches and diagnostics |
| `decisions.mjs`, `decisions-analyze.mjs` | context sampler (`CRN_K` env) and robust-decision metrics |
| `policies.mjs`, `policies-analyze.mjs` | cluster, spread, wait, sacrifice and specialists; layouts; losing replays |
| `validate-f5f6.mjs` | old F5/F6 on fresh seeds |
| `fig-check.mjs` (6 tests), `decisions-check.mjs` (3 tests) | regression checks |
| `results/fig/*`, `results/decisions/*` | raw jsonl, about 100 MB; summaries and two REPORT.md files; `splits.json` and `splits.json.note` |
| `README.md` section 12 | pointers |

## Commands

```
cd prototypes/forestbloom-sim/experiments/tree-generation
node make-variant.mjs guardtrace
ENGINE=guardtrace node --max-old-space-size=8192 fig-study.mjs A,B,D 1-30 ; ENGINE=guardtrace node fig-analyze.mjs
ENGINE=guardtrace node fig-sacrifice.mjs A,B,D 1-30 ; node fig-sacrifice-analyze.mjs
CRN_K=5 ENGINE=guardtrace node --max-old-space-size=4096 decisions.mjs <roster> 201-240 crn-hold ; node decisions-analyze.mjs crn-hold
ENGINE=guardtrace node policies.mjs F2r3,A,F2r2,F4r2,B,A16,E 201-240 hold ; node policies-analyze.mjs hold
ENGINE=guard node validate-f5f6.mjs
```

Runtime: E needs about 55–70 s per seed with K=5, so split its seed range into chunk files and concatenate them. Other rosters take 5–20 s per seed.

## Gates at session end

`npm test` (forestbloom-sim) passes 123/123. `node --test check.mjs fig-check.mjs decisions-check.mjs` passes 22/22.

## Next session candidates (owner and Codex decide)

1. Review both reports. Decide whether CRN robust rate plus noise share replaces F6, and whether K stays at 5.
2. TG-7 (Q2): compare possible fixes against the guard, with no permanent rule yet.
3. Open design questions:
   - Is F2r3's high noise desirable?
   - Does a peak-versus-cumulative trade-off count as a strategy?
   - Is snag saturation intended?
   - Is young-removal blight intended?
   - Is farmer playing hand order a bot limitation?
4. Commit only with an owner GO. Ask first whether the roughly 100 MB of raw jsonl should be committed or ignored.
5. Still pending from before: outlier replays, guarded TG-3/TG-5 comparisons, the lab toggle, and the P7 player test.
