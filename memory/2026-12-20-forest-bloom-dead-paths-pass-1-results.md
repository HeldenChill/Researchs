# Forest_Bloom · Dead paths · Pass 1 review

**Codex review complete.** All seven paired comparisons support their local mechanical claims. Use C1, C4 and C5 from [report 3](../prototypes/forestbloom-sim/experiments/dead-paths/pass-1/REPORT-v3.md) and the corrected C2, C3, C6 and C7 from [report 4](../prototypes/forestbloom-sim/experiments/dead-paths/pass-1/REPORT.md). All Pass 1 slots are spent. Owner approved the [Pass 2 study](2026-12-20-forest-bloom-dead-paths-pass-2-opus-handoff.md). Vocabulary expansion remains on hold.

| Pair | Verified result on the tested board |
|---|---|
| C1 | Changing Hawthorn's effect reach from square to cross left the activation unchanged and reduced base from 15 to 10. |
| C2 | Two simultaneous callers earned 10 each. A late second call added no waker and no repeat fire. Total fell from 20 to 10. |
| C3 | Explicit activation added 10 at planting. Countdown stayed at 3 and the next scheduled fire still earned 10 in both arms. |
| C4 | A boost on a zero-base relay increased root credit from 10 to 15. |
| C5 | With matching living broadleaf targets, Willow increased productive fires from two to four over four seasons, 20 to 40 Vitality. |
| C6 | Forced birth cost each parent one lifespan per child. The first seed became available in season 1. Both arms scored the same 10 from the common scoring step. |
| C7 | Both arms scored zero. Clearing the snag allowed a second placement that season for cost 1. Leaving it blocked placement and preserved both cards. |

## Evidence and limits

Codex independently checked the [ledger](../prototypes/forestbloom-sim/experiments/dead-paths/pass-1/evidence-v4/ledger.json), input differences, file hashes, 35 reaction runs, 25 fires, soil and root credit for all eight cases and two replays. The [nine return edges](../prototypes/forestbloom-sim/experiments/dead-paths/pass-1/evidence-v4/returns.json) include two replay edges. Both replays matched byte for byte. All 13 synthetic CPU limiter tests passed again. No game reruns during review. The saved CPU record gives 16 ms CPU over 41 ms wall for the controls. No full-second peak was measurable. The short validation and observation scripts had no CPU measurements.

The earlier map covers 17,460 non-soil sentences in 5,328 families. Candidate links alone cannot establish reachability. In particular 2,376 families need conifer or flowering targets absent from the generated broadleaf-only pool. The 324 snag sentences with a zero age-based add retain a useful removal step. Preserve the distinction between a redundant step and an inert sentence.

These are synthetic boards. C7 starts with a prepared store. State snapshots cover runs and marks, leaving individual state changes within a multi-fire run partly unresolved. The cases establish neither frequency in legal play nor profitability. The 19 historical traces still lack waker IDs.

**Approved next question.** From legal starts, when does clearing and replanting outperform keeping the original tree or waiting for natural death? Match available cards, energy and future draws. Account for the lost tree and all seeds spent. Keep terrain fixed and the 23-word vocabulary unchanged for that comparison.
