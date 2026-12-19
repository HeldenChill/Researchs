# Soil v1, simulation pass 2

2026-12-19, branch `feat/forestbloom-soil-v1`. Answers the [pass 2 handoff](../../../../../memory/2026-12-19-forest-bloom-soil-pass-2-opus-handoff.md). k = 0.25 throughout. Default δ stays 0.25.

> **After this experiment** the owner chose captured Mc for Soil v1. This report and manifest describe the original run at `40dce3d`. Baseline scripts retain the earlier timing for reproduction. Set `CAPTURED=1` for the approved timing in land, legal spreading, sacrifice and games. The saved 600 games used the earlier timing.

## Answer

Land, transport and sacrifice can each become a real choice with the existing rules. Spreading can win too, but legal plans managed it only at δ = 0.25.

**Candidate δ range: 0.5 to 0.75, for land and transport only.** It is inconclusive for spreading and sacrifice. First settle the charge timing below, because it moves every threshold.

| Choice | Wins when | Loses when | Cost | Evidence limit |
|---|---|---|---|---|
| High-M0 land | Short games, or most games at δ 1 and up. At δ 0.75: 6 and 8 seasons | δ 0.25 at every horizon; δ 0.5 from 8 seasons | None measured | One chain, six cards |
| High-P land | δ 0.25 always, δ 0.5 from 8 seasons. At δ 0.75 from 12 seasons, if generation is 2 or the patch next door is stocked | δ 0.75 with generation 1 and an empty patch; δ 1.25 and 1.5 always | Converter cards and waiting | Same |
| Moving Potential | Local generation is weaker than transport, the reserve is stocked, and play lasts past setup. Up to 61% better | Equal rates, empty patch, 6 seasons, or δ 1.5: no gain | One card, one slot | Same; more converters raise its value |
| Spreading Mc | Budget is large against what one cell can spend, cells multiply each other, or stock already lies on both cells | Scarce Mc, long play, or independent scorers (never wins) | Extra converter, often a mover | Legal wins: 9 of 90, all at δ 0.25 |
| Sacrifice with bonus | δ 0.25 with a valuable site, or a standing remover on a fast cadence | Most settings at δ 0.75 and up | Remover card, replant card, lost fires, blight | One site, fixed policies |
| Sacrifice without bonus | Never in 81 comparisons | Always | Same | Same |

## Charge timing needs a decision

The approved rule charges the Mc a cell holds after the run. A head fired by a timer uses its Mult in wave 1, and a converter beside it adds new Mult in that same wave. The charge then takes that new Mult before any fire has used it.

One converter making 0.5 Mult per season, 24 seasons, 240 V without it ([table](results/timing.md)):

| δ | Converter on the head | Converter on the next cell |
|---|---|---|
| 0.25 | 930 | 1,050 |
| 0.5 and up | 240 | 360 |

From δ 0.5 up, that converter is worth nothing on the head, although both cells should be equal. This is my implementation of the written rule, not a counting error, and I did not change it. I added `soilChargeCaptured`, off by default, which charges only Mult the fire could use. With it:

- The head gives 355 and the next cell 360.
- Legal spreading wins 7 of 45 comparisons at δ 0.5, 0.75 and 1, where it won 0 of 45 before.
- High-P land starts winning at 6 seasons for δ 0.5. At δ 1 it wins some settings from 12 seasons.

## 1. Land and transport

96 boards per converter strength, all legal orders of six cards, read at 5 horizons. The pass 1 control reproduces all 30 saved rows. [Full tables](results/land.md).

At δ 0.75, high P minus high M0:

| Patch | Deposit, transfer | 6 | 8 | 12 | 16 | 24 seasons |
|---|---|---|---|---|---|---|
| empty | 2, 2 | −175 | −193 | +15 | +180 | +798 |
| empty | 1, 4 | −175 | −228 | −325 | −320 | −295 |
| stocked | 2, 2 | −175 | −193 | +15 | +180 | +798 |
| stocked | 1, 4 | −175 | −138 | +208 | +158 | +138 |

- **Scarce generation makes the neighbouring reserve decide the winner.** With deposit 1 at δ 0.75, high P wins from 12 seasons only if the patch is stocked. With deposit 2 the patch changes no winner.
- **Weaker generation does more than stronger transport.** On high-P land with a stocked patch, movers help in 0 of 30 settings at 2, 2; 13 at 2, 4; 17 at 1, 2; and 18 at 1, 4.
- On high-M0 land, movers never help at δ 0.75 or above.
- **Supply is the usual limit.** At δ 0.75, 16 seasons, rates 1 and 4, the best plan pulled all 24 Potential, converted 48 and left 36 of its conversion capacity idle.
- **Converters can be the limit too.** With a converter of 4, movers help in 30 of 30 settings at 1, 4 ([separate run](results/land-converter4.md)).

## 2. Concentration and spreading

**This corrects pass 1**, which said concentration always wins. That held for its fixtures only.

Direct placement, no card costs: 13,500 comparisons over 5 boards, 5 budgets and all splits by eighths ([tables](results/spread-direct.md)).

| Budget ÷ what one root cell can spend in the horizon | Spread wins on a chain | Two branches | Diamond | Two roots, one target |
|---|---|---|---|---|
| 0.5 to 1 | 181 of 495 | 41 of 495 | 130 of 495 | 58 of 495 |
| 2 to 4 | 289 of 342 | 211 of 342 | 264 of 342 | 170 of 342 |
| 4 or more | 348 of 351 | 326 of 351 | 340 of 351 | 311 of 351 |

- **Why spreading wins:** cells on one path multiply each other, so a plentiful budget is worth more split.
- **Why stacking wins:** each extra cell pays its own charge, so a scarce budget drains faster when split.
- Two separate scorers do not multiply each other. Spreading won 0 of 2,700 there, with 270 ties.
- One board shows both: 8 Mc on a flat 3-chain at δ 0.75. Over 4 seasons a split gives 1,413 against 945. Over 24 seasons stacking gives 2,123 against 2,096 ([replay](results/spread-examples.txt)).

**Legal plans** ([table](results/spread-legal.md), [traces](results/legal-traces.txt)): six cards from seven, all orders, stock on the head, on the second cell, or split.

- At δ 0.25 cultivating both cells won 9 of 15. With stock split 12 and 12 it won at all five horizons, by up to 36% in this group. The largest gain anywhere was 79%.
- At δ 0.5 and up it won 0 of 75. The second cell alone usually won, which is partly the timing effect above.

## 3. Selective sacrifice

The engine now reads an optional `sacrifice: { factor, minAge }` on a tree. Direct removal at or past `minAge` deposits factor × legacy, once. Age death, blight, snag clearing, younger trees and ordinary trees keep the old amounts. No existing tree uses it. Tests cover each case.

One site, 48 seasons, one card per season; unused cards plant fillers. Net V against natural death, for a site tree worth 30 per fire ([all tables](results/sacrifice.md)):

| Remover | Cut at age | Bonus | δ 0.25 | δ 0.5 | δ 0.75 | δ 1 |
|---|---|---|---|---|---|---|
| New card each time | 4 | 1.5 | +7,388 | +1,215 | −1,680 | −1,950 |
| New card each time | 6 | 1.5 | +3,420 | −630 | −983 | −1,140 |
| Standing | 4 | 1.5 | +9,058 | +2,885 | −10 | −280 |
| Standing | 6 | 1.5 | +4,590 | +540 | +188 | +30 |
| Standing | 2 | 1.5 | +20,315 | +13,490 | +6,253 | −1,060 |

- **More Potential does not mean more Vitality.** At δ 0.75 and 10 base, cutting at age 6 with 1.5× raised death deposits from 48 to 72 and still lost 1,348 V.
- **Harvest risk is large.** Paying the full bonus at age 2 rewards cutting a tree every three seasons. The strongest results come from that. A minimum age near old age closes it.
- **Blight:** with a related tree beside the site, cutting at age 2 or 4 killed it early every time (16 and 9 losses). Cutting at 6 lost none, since it counts as old.
- **Slow snags hurt.** When snags take 3 seasons to clear, a standing remover loses in every tested case, as its fixed cadence then hits trees of the wrong age.
- Free-remover rows are diagnostics, not legal play.

## 4. Full games

600 games, seeds 1 to 10, six rates. The scarce roster halves the example depositor (2 to 1) and doubles the example mover (1 to 2). Cards, targets and cadence are the same, and Alder is unchanged. [Tables](results/games.md).

- **Scarce against original: no visible effect.** Median V ratios were 0.98 to 1.03 across all bots and rates. Example cards are 3 of 14, and Alder and death deposits still supply Potential.
- **Most Potential is never reached.** 83% to 93% stayed unused, and over 80% of that lay on cells no converter ever aimed at. That is missed opportunity. Separately, 28% to 48% of conversions and 32% to 63% of transfers fired on empty stock.
- **Looking 8 seasons ahead pays.** The planner beat its one-season version by a median 3.0 to 5.5 times, winning 9 or 10 of 10 seeds.
- **Seeing the soil adds little that is certain.** Against the same planner blind to soil, the median ratio was 1.01 to 1.60, winning 5 to 7 of 10. It planted soil cards no more often than chance (about 7% per card).
- Draws and boards are identical across rosters and rates for farmer. The 8-season planner diverges: 0 to 3 of 10 boards match, so its comparisons share seeds but not histories.
- Largest single run: 17% of a game. Ledger residuals at most 1.4e-12. Non-finite results: 0.

Planner limits: free placement only, up to 12 cells per card, 2 imagined futures, farmer follow-ups, 40 seasons. It uses its own random stream, and a check confirms that changing the real future does not change its choice.

## Not tested

- Legal spreading on branches and networks, and scattered rather than adjacent reserves.
- Sacrifice by Strangler Fig or other removers that score, and by an optimising player.
- Longer full games for planners, more than one map style, and any human reading of the board.

## Owner questions

1. **Charge timing:** should a run's charge spare Mult converted during that same run? This matters most.
2. **Spreading:** is it enough that it wins when Mc is plentiful? At δ 0.5 to 0.75 the tested legal plans never reach that.
3. **Sacrifice:** which trees qualify, and is a minimum age near old age acceptable? Should an automatic remover count as deliberate?
4. **Potential in full games:** Alder and deaths hide the scarce roster. Should death deposits shrink too?

## Changes and reproduction

Engine: `src/soil.js`, `src/season.js`, `src/waves.js`, `src/breed.js`, plus `test/soil-sacrifice.test.js` (8 tests). Full suite 176 of 176, up from 168. Scalar games keep the same hash as `main`, and the pass 1 growth and inheritance tables reproduce.

Run from this folder with Node 24.2 or later. [MANIFEST.json](MANIFEST.json) holds file hashes.

```bash
node check.mjs
for d in 0.25 0.5 0.75 1 1.25 1.5; do
  node land.mjs $d > results/land-$d.jsonl
  node land.mjs $d 4 > results/landK4-$d.jsonl
  node spread-direct.mjs $d > results/spread-$d.jsonl
  for w in head split second; do node spread-legal.mjs $d $w > results/legal-$d-$w.jsonl; done
  for r in original scarce; do for b in farmer scorer plan1 plan8 blind8; do
    node games.mjs $r $b $d > results/games-$r-$b-$d.jsonl; done; done
done
node sacrifice.mjs > results/sacrifice.md; node timing.mjs > results/timing.md; node examples.mjs > results/spread-examples.txt
node land.mjs sum results/land-*.jsonl > results/land.md     # each script has the same "sum" mode
CAPTURED=1 node land.mjs 0.5 > results/captured-land-0.5.jsonl     # timing sensitivity; also spread-legal and sacrifice
```

The legal search takes about 13 minutes on 18 processes and the games roughly 20 on 14.

Failures on the way: an early summary of the timing reruns read unfinished files and crashed. It was rerun after they completed.
