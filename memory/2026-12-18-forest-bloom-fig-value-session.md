# Forest_Bloom: audit and Fig value session, 2026-12-18 (latest)

**RESUME HERE.** One session, two handoffs from Codex, both executed. Claude implements and reports; owner and Codex keep design decisions. **Nothing is committed** (main, dirty). Gameplay rules, production bots and earlier results are unchanged. Playbook is now **v3.31**.

Work dir: `prototypes/forestbloom-sim/experiments/tree-generation/`.

```mermaid
flowchart TD
  A[Opus review handoff] --> B[Metric audit: results/audit]
  B --> C[Claim: useful sacrifices exist]
  C --> D[Fig value handoff]
  D --> E[Replay 1669 contexts, 0 mismatches]
  E --> F[Vary hidden draws: 30 winners become 15]
  F --> G[Cue search fails, rule R1 frozen]
  G --> H[Fresh seeds: no gain]
  H --> I[Blind exercise ready, P7 open]
```

## Part 1: metric audit

Handoff `2026-12-18-forest-bloom-opus-review-handoff.md`. Details in the [audit note](2026-12-18-forest-bloom-metric-audit-session.md) and `results/audit/REPORT.md`.

- Codex's F2r3 counts reproduced exactly: 24/93 under the old rule, 1/25 under strict. Neither should rank rosters.
- At 20 seasons, F2r3 plant-or-skip calls are close to coin-flip rates.
- F2r3 cluster has no legal move in 19.5 of 80 seasons on average; spread 1.3. Spread is 0.78 [0.65, 0.86] of best.

## Part 2: can players recognise a good Fig play?

Handoff `2026-12-18-forest-bloom-opus-fig-value-handoff.md`. Report `results/fig-value/REPORT.md`; frozen plan `manifest.json`; scripts in `fig-value/`.

- **No reliable visible cue** in A, B, D under farmer or Fig-aware follow-up.
- Frozen rule R1: play Fig on the sacrifice cell only if broadleaf blight touches it and every adjacent broadleaf has 3 seasons or less left. As a policy 0.995 [0.991, 0.998] against always skip; 0.79 when played.
- When played, fresh seeds, farmer / Fig-aware: sacrifice 0.47 / 0.51, safe 0.62 / 0.74, avoid 0.63 / 0.81.
- Near-perfect foresight over the tested cells adds about 1% per Fig hand.
- Whole games: every regular Fig policy loses to always skipping. Best is avoid with Fig-aware, 0.53.
- R1 never fired in whole games: broadleaf blight appears only after Fig has been played.
- Of the 30 earlier winners, 15 survive when hidden draws vary, 11 also beat avoid, 3 look like a paying sacrifice (A 474/46, B 24/12, D 19/40). This corrects the audit.
- B 455/51 (safe) is 5.6 with farmer and 0.6 with Fig-aware: value depends on later play.
- Fig costs births and later plantings. Crowding was not a factor in A, B, D.
- Blind exercise: `results/fig-value/exercise/exercise.html`, 12 boards. Key: `ANSWER-KEY.md`.

## State

- Tests: `npm test` 123/123; `node --test check.mjs fig-check.mjs decisions-check.mjs audit/audit-check.mjs fig-value/fig-value-check.mjs` 40/40.
- `fig-value-check.mjs` verifies script hashes against `manifest.json`. Editing a frozen script makes it fail on purpose; put new work in new files.
- Raw data: `results/fig-value` about 80 MB, `results/decisions` about 90 MB, `results/audit` about 9 MB.
- Seeds used: 1-50, 101-120, 201-244, 301-310, 401-430, 451-480, 1001-1080, 1101-1180, 9001-9008 (combo lab). Pick new ranges for any confirmation.

## Next session

Owner and Codex decide:

1. Is Fig meant to be a card players learn to leave unplayed? If not, should its payoff depend on something visible before planting?
2. Run the blind exercise now? Claude's recommendation: yes, it may reveal cues not tested.
3. Should decision metrics use effect size with the chance rate beside it, judged at 6 to 12 seasons? Claude's recommendation: yes.
4. Is F2r3 cluster losing all moves for a quarter of the game intended? Should 0.80 stay a hard line?
5. Commit: needs owner GO, and a choice to commit or ignore the raw data.

Not done: TG-7 (untouched), P7, planting Fig last, stronger players who build around Fig, what triggers the few surviving wins.

Previous: [metric audit](2026-12-18-forest-bloom-metric-audit-session.md), [Fig and decision study](2026-12-18-forest-bloom-fig-and-decisions-session.md).
