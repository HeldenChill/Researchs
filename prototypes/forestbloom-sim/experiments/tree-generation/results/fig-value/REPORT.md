# Can players recognise a good Strangler Fig play? 2026-12-18

Scope: `memory/2026-12-18-forest-bloom-opus-fig-value-handoff.md`. Gameplay rules, engine source, production bots and earlier results are unchanged.

## Answer

**No reliable cue was found, for rosters A, B and D under these two follow-up bots.** The best readable rule did not beat leaving Fig unplayed on fresh seeds. Near-perfect foresight over the tested cells would add only about 1% per Fig hand. No human has been tested, so P7 stays open.

| Question | Result | Status |
|---|---|---|
| Does a simple visible rule beat always skipping Fig? | No. 0.995 [0.991, 0.998] with either follower | Rejected on fresh seeds |
| Does sacrifice beat placing Fig away from broadleaf? | No. 0.76 [0.73, 0.78] farmer, 0.63 [0.61, 0.65] Fig-aware | Rejected on fresh seeds |
| Does the rule improve whole games? | No. It never fired: its cue appears only after Fig has been played | No gain |
| Are there good Fig plays? | A few, not recognisable from the tested cues | Partly supported |
| Does board crowding change Fig's value here? | Not through blocked turns: no season lacked a legal cell after any branch | Not supported in A, B, D |

Terms. Ratios are Vitality gained over 12 seasons against leaving Fig unplayed, as geometric means with 95% whole-seed bootstrap intervals. **Sacrifice** plants beside the most broadleaf. **Safe** plants only where every adjacent broadleaf has 3 seasons or less left. **Avoid** touches no broadleaf. **Farmer** is the follow-up bot; **Fig-aware** is farmer but never plants broadleaf beside a living Fig.

## 1. The 30 winning contexts

All 1,669 historical contexts were replayed: 18,359 checks of hands, boards and stored outcomes, 0 mismatches.

My previous audit replayed each winner with the decision season's own random draws held fixed. Those draws, such as which hybrid is born that season, are invisible to a player. Varying them as well gives:

| Of the 30 contexts | Count |
|---|---:|
| Still clearly above skip on 20 new runs, draws fixed | 21 |
| Still clearly above skip with hidden draws varied | 15 |
| Also clearly above avoid | 11 |
| Also clearly above an inert tree on the same cell | 6 |
| Also with Fig actually removing a tree in at least half the runs | 3: A 474/46, B 24/12, D 19/40 |

**This corrects my previous "useful sacrifices exist".** Most of those gains did not come from sacrificing a tree. In 11 of the 15 survivors, Fig removed almost nothing in at least one winning branch. The inert tree is a diagnostic, not a legal play.

| Replay target | Hidden draws varied, farmer | Reading |
|---|---|---|
| B 455/51, safe | 5.54 | Fig removed nothing. In the 60-run exercise check: 5.57 with farmer, 0.60 with Fig-aware |
| B 454/59, safe | 0.87 (2.17 with draws fixed) | The earlier win depended on unseeable draws |
| D 473/43, sacrifice | 1.39 | Fig removed nothing; avoid was better (ratio to avoid 0.90) |

So the same board can favour or punish Fig depending on how the next seasons are played. Per-context detail: `winners.csv`.

## 2. Search for visible cues

Features covered adjacent broadleaf age and life left, recent production, blight and snags, soil, free cells, cluster size, nearby triggers, hand, seeds and displaced cards. No future draw or outcome was used. Rules were built on seeds 1 to 30 and checked on 451 to 480.

- For sacrifice with farmer, 113,244 one- and two-condition rules had enough cases. Five were positive in training, and all five lost on the check seeds (0.64 to 0.92).
- The other branches and follower gave the same picture. One avoid rule reached 1.03 on five check contexts, too few to rely on.
- A ridge score using every cue did not find a group worth playing: the top 5% of contexts scored 0.68 to 0.96.
- Cues do predict how bad Fig will be. Adjacent snags and blight, and older neighbours, mean less harm. Blight kills Fig early, so this marks boards where Fig does little, not boards where it pays.
- The placement heuristics were not the problem. Testing every legal cell beside broadleaf in 266 contexts, then playing only where a 10-run screen was positive, gave 1.01 [0.98, 1.03] with farmer.

The current explainer and combo lab are not a playable game with these rosters, so "visible" means visible if the interface shows age, life left, blight and recent earnings. That is an assumption.

## 3. Fresh-seed confirmation

Frozen before the run in `manifest.json`, with script hashes. **R1:** play Fig on the sacrifice cell only when broadleaf blight touches it and every adjacent broadleaf has 3 seasons or less left; otherwise skip. It was the least harmful readable rule, and no gain was expected. Seeds 1001 to 1080, 2,239 contexts, 20 runs each.

| Hidden draws varied | Policy over all contexts, farmer | When played, farmer | When played, Fig-aware |
|---|---|---|---|
| R1 | 0.995 [0.991, 0.998] | 0.79 [0.68, 0.92] | 0.79 [0.69, 0.90] |
| Farmer's own play | 0.71 [0.70, 0.73] | 0.71 [0.70, 0.73] | 0.75 [0.73, 0.76] |
| Avoid | 0.63 [0.61, 0.65] | 0.63 [0.61, 0.65] | 0.81 [0.79, 0.82] |
| Safe | 0.82 [0.80, 0.83] | 0.62 [0.59, 0.64] | 0.74 [0.71, 0.76] |
| Sacrifice | 0.55 [0.54, 0.57] | 0.47 [0.46, 0.49] | 0.51 [0.49, 0.53] |

Policy values count contexts where a play is unavailable as skip.

- R1 fired in 49 of 2,239 contexts (2.2%): 4 clearly better, 14 clearly worse, 31 unclear. It missed 36 other contexts where sacrifice was clearly better.
- Sacrifice was clearly better in 40 of 1,764 eligible contexts (2.3%) and clearly worse in 1,184. A two-sided test at this level gives about 2.5% on each side by chance, so 40 is not evidence of 40 real opportunities.
- R1 fails its success test in both modes. The fixed-draw replication gives 0.995 as well. All of this holds in A, B and D separately: no interval for R1 lies above 1.
- At 6 and 20 seasons R1 gives 0.994 and 0.997; sacrifice as a policy gives 0.64 and 0.58.
- Choosing the best of four plays on 10 runs and scoring on 10 others gives 1.007 [1.000, 1.014] with farmer and 1.012 [1.003, 1.021] with Fig-aware. This approximates the ceiling for any rule over these plays.
- Safe and sacrifice chose the same cell in 120 of 927 contexts.
- Dealt hands differ between branches in 69% of runs by season 3 and 90% by season 12. With hands forced equal (seeds 1001 to 1030), sacrifice is 0.48 and R1 as a policy 0.998. Unmatched hands do not explain the result.

### Whole games, seeds 1101 to 1180

| Policy at every Fig hand | Farmer | Fig-aware | Wins of 240, farmer / aware |
|---|---|---|---|
| Always skip | 1 | 1 | |
| R1 | 1.00, never fired | 1.00, never fired | 0 / 0 |
| Avoid | 0.02 [0.02, 0.03] | 0.53 [0.46, 0.61] | 4 / 65 |
| Safe | 0.08 [0.07, 0.10] | 0.32 [0.26, 0.38] | 15 / 43 |
| Sacrifice | 0.01 [0.01, 0.01] | 0.02 [0.02, 0.02] | 1 / 3 |

Local losses compound over a game. "Win" means more than 5% above skip.

**Why R1 never fired** (checked after confirmation). In games that always skip Fig, there was no broadleaf blight at any of 3,805 Fig hands. In farmer games there was at 2,880 of 3,772. The cue that Fig is less harmful is created by earlier Fig plays. It also means most study boards were already shaped by Fig. On boards with no blight, sacrifice was worse still: 0.39 against 0.52 with blight (farmer).

## 4. Opportunities and delayed rewards

Change against skip, hidden draws varied, farmer:

| | Sacrifice | Safe | Avoid |
|---|---:|---:|---:|
| Cards planted over 12 seasons | -2.8 | -2.0 | -1.3 |
| Seeds born over 20 seasons | -6.7 | -5.3 | -3.5 |
| Legal cells at season 12 | +1.0 | +1.0 | +0.5 |
| Seasons with no legal cell | 0 | 0 | 0 |
| Seasons with no placement | 0 | 0 | 0 |

Space is not the limit in these rosters; the board is slightly emptier after Fig. The pattern fits a loss of breeding pairs, then seeds, then extra plantings. That chain is a hypothesis, not isolated. The F2 run 3 crowding effect was not seen here.

Two parts of the cost can be separated (historical contexts, farmer). An inert tree on the sacrifice cell costs 15% against skip. Fig's own rule brings that to 53%. Waiting does not rescue the play: the sacrifice ratio is 0.57, 0.47 and 0.49 at 6, 12 and 20 seasons.

## 5. Blind exercise

`exercise/exercise.html` has 12 boards with only pre-decision information. `exercise/ANSWER-KEY.md` holds seeds, outcomes and scoring notes. Boards were picked as 4 wins, 4 losses and 4 ambiguous, then re-scored on 60 new runs, so wins are far more common than in play. All four win boards have a different best choice under the other follower. The page states that the rest of the hand is played like farmer.

## Limits

- Two simple follow-up bots. A strong player might build around Fig, and this study cannot rule that out.
- Fig is always planted first. Planting it last, after better cards, was not tested.
- Contexts come from farmer games, at most 10 per game, seasons 0 to 59.
- Geometric means weight small and large games equally. Arithmetic totals on the historical data agree in direction (sacrifice 0.44, safe 0.64, avoid 0.74).
- The check seeds 451 to 480 had been seen in the earlier audit. Seeds 1001 to 1180 had not.

## Questions for owner and Codex

1. Is Fig meant to be a card players learn to leave unplayed? That is how it behaves here.
2. If it should sometimes be good, should the payoff depend on something players can see before planting? Today visible cues mostly predict how little Fig does.
3. Should the exercise go to players now, or after that decision?

## Reproduce

From `experiments/tree-generation`, with `ENGINE=guardtrace`:

```
bash fig-value/queue.sh ; HIDDEN=1 bash fig-value/queue.sh            # historical
node fig-value/explore.mjs hidden- ; node fig-value/cues.mjs hidden-
for p in 0 1 2 3 4 5 6 7 8 9 10; do node fig-value/allcells.mjs $p 11; done ; node fig-value/explore2.mjs
bash fig-value/full-queue.sh ; bash fig-value/confirm-queue.sh        # fresh seeds
node fig-value/confirm.mjs ; node fig-value/posthoc.mjs ; node fig-value/mechanism.mjs ; node fig-value/tables.mjs
node fig-value/exercise.mjs ; node --test fig-value/fig-value-check.mjs
```

Use `node --max-old-space-size=8000` for the analysis scripts. Tables: `contexts.csv`, `summary.csv`, `winners.csv`, `confirm.json`.
Tests: simulator 123/123, experiment checks 40/40 (31 earlier, 9 new).
