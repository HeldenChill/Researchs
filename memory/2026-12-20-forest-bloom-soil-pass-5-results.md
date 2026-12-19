# Forest_Bloom · Soil v1 · Pass 5 distribution results · 2026-12-20

**Pass 5 complete and reviewed.** [Whole session](2026-12-20-forest-bloom-soil-simulation-session.md) · [Claude's report](../prototypes/forestbloom-sim/experiments/soil-v1/pass-5/REPORT.md) · [Example boards](../prototypes/forestbloom-sim/experiments/soil-v1/pass-5/boards.md). Uncommitted on `feat/forestbloom-soil-v1`. Nothing adopted as a final rule. Earlier decisions in [pass 4](2026-12-19-forest-bloom-soil-pass-4-results.md) and [pass 2](2026-12-19-forest-bloom-soil-pass-2-results.md).

**Owner intent (2026-12-19).** Players should both adapt the forest to the land and reshape the land for the forest. The owner prefers equal shares across all neighbouring cells, including empty ones, for readability. They requested simulations before choosing whether extra rules add enough value.

## What the two equal rules buy

With 6 P available and a budget of 3, a mover sends 1 each to three eligible neighbours. If only one has a tree, trees-only sends all 3 there. Both leave 3 at the source. Placement steers the second rule. The first lets a player prepare the other two cells before planting. Only the eligibility test differs.

**Adapting.** In [912 planning searches](../prototypes/forestbloom-sim/experiments/soil-v1/pass-5/plan-game.md), planning for real terrain gained a median 30.9–33.6% across settings against a flat-land plan replayed in eight orientations. With unlimited scoring cards, none of the 560 plans offered active transport used it. Tied scores here tell us little about allocation.

**Reshaping.** [576 further searches](../prototypes/forestbloom-sim/experiments/soil-v1/pass-5/limited.md) allowed at most two strong scorers. Mean score gains below compare each deck with the same deck of scorers and converters without transport. Each pair of values gives strong scorer 60 then 150. The search could skip the mover.

| Starting P up to | Equal, all cells | Equal, trees only | Weighted by low stock | Trees-only vs all, wins / ties / losses |
|---|---|---|---|---|
| 8, current map | 0% / 0% | 0% / 0.2% | 0% / 0% | 4 / 20 / 0 |
| 24, sensitivity | 1.5% / 3.8% | 12.3% / 18.9% | 3.7% / 8.0% | 22 / 2 / 0 |
| 48, sensitivity | 5.0% / 6.2% | 41.2% / 42.8% | 14.7% / 15.8% | 24 / 0 / 0 |

These 72 comparisons reuse 12 maps at three richness levels and two scorer strengths. Six plantings, immortal trees, 5×5 maps, 24 seasons, δ 0.75, transfer budget 2. The search was heuristic. Trees-only beat all-cells 50 times with 22 ties and beat low-stock weights 49 times with 22 ties and one loss. Most wins came on richer land. The jump from 8 to 24 leaves the threshold unknown.

**Preparing empty land.** The [delayed planting study](../prototypes/forestbloom-sim/experiments/soil-v1/pass-5/later.mjs) starts with 24 P and four converters already in place. With strong successors (40), all-cells beat trees-only in 22/24 settings, but beat using the turn for a scorer in only 14/24. With weak successors (10), it lost all 24 against each alternative. With intermediate successors (20), it beat trees-only twice and never beat a scorer. These fixed schedules test preparation under favourable conditions. They do not estimate how often it arises in play.

**Opportunity cost.** At k 0.25 and δ 0.75 one extra P typically adds a quarter of the target's base points for one firing. A weak scorer pays each season. On current land with scorer 150, a local depositor improved 9/12 maps (mean +1.5% over converters), an all-cells mover 0/12. Cultivation can work without transport.

## Evidence outside the planning game

- [Full games](../prototypes/forestbloom-sim/experiments/soil-v1/pass-5/study.md) included 4,840 farmer rows with repeated draws and settings on 40 seeds, plus 216 planner games on 24 seeds. In the cross-converter setting the farmer's median gains over idle were +0.14% for all-cells and +0.20% for trees-only. Planner histories diverged too much for a stable ranking.
- [Midgame decisions](../prototypes/forestbloom-sim/experiments/soil-v1/pass-5/decide.jsonl) sampled 60 boards from 30 games. Looking 16 seasons ahead, both equal rules chose the same card and cell on 60/60 boards. With the same rule and different imagined futures, agreement fell to 3/60. The mover never ranked first. This limits conclusions about human decisions.
- [Loop tests](../prototypes/forestbloom-sim/experiments/soil-v1/pass-5/exploit.md) showed why targeting deserves caution. With 40 plantings over 80 seasons at δ 0.25, trees-only and converter targeting grew centre Mc and scored 24,700 and 31,630 against 6,340 for four scorers. All-cells scored 3,560. Growth levelled off at δ 0.5 in this fixture. Circulating P alone created no value. Breeding and automatic removal loops remain untested.

## Implementation and review

Claude finished the partial implementation, separated converter coverage from allocation, preserved full requested amounts in traces, logged blocked transfers and seeded tie-breaking per game. The pass 5 planner now samples its own tie-break sequence. Five of 36 random-rule planner results changed. The historical pass 2 planner remains intact. Ties and zero-weight cases in experimental code are provisional.

Codex reran 211 tests, checked all 63 [manifest](../prototypes/forestbloom-sim/experiments/soil-v1/pass-5/MANIFEST.json) hashes, reran [independent checks](../prototypes/forestbloom-sim/experiments/soil-v1/pass-5/verify.py) with zero failures and replayed 912 + 576 saved plans with zero score difference. The Python model agreed on 756 deterministic fixed-board rows. Replay verifies the saved plans' scores. The review did not repeat the long searches or establish global optimality.

## Lessons for later experiments

- Check for a ceiling first. Unlimited scorers made every rule tie.
- Compare a rule change with the noise from other imagined futures.
- Planner copies must get their own tie-break sequence as well as their own draws.
- Searches should keep scores, not boards, and save rows as they finish.

## Open decisions and proposed next comparison

Claude favours trees-only if transport stays. Codex recommends parking weights and comparing both equal rules with no transport and with local production plus conversion. Hold maps, deck access, budgets and turn costs fixed within each comparison. Vary starting richness between 8 and 24 before proposing a default. Track where scorers move, which empty sites actually pay later, and when a mover earns its slot. Include a playable check of whether people can predict the split and enjoy steering it.

The owner has yet to decide whether to keep transport, include empty cells, change starting richness, accept the repeated harvest loop or retire weights. The comparison above is a proposal. No new implementation or balance change was requested.
