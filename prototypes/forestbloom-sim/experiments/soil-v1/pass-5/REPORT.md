# Soil v1 pass 5 · Is distribution worth its complexity?

2026-12-19 and 20, branch `feat/forestbloom-soil-v1`, uncommitted. Experimental mechanics only. No default, score rule or roster changed.

## Answer

**Weighted distribution does not earn its complexity.** If the game has transport at all, the best supported rule is the plainest one: *split equally among neighbouring trees*. In 72 planning comparisons it never lost to all-cells splitting, converter targeting or capacity weights, and lost once to weighted shares.

**On the current map, transport itself barely matters.** Best plans used a mover in almost no case, and changing the rule changed the best midgame move on under 4% of boards. Richer land would make it matter. Better weighting would not.

| Question | Finding | Confidence |
|---|---|---|
| A. Geography | Choosing good land is worth about 31% to 34%. Movers do not erase that: they reach one step and start from rich cells | Good in the small planning game |
| B. Cultivating ahead | Stored Potential pays when a strong tree follows. It loses when a weak one does | Good on fixed boards |
| C. Cost of a mover | A poor use of a turn on current land. Pays from about 3 times the Potential | Good for the decks tested |
| D. Simplicity | Trees-only equal split matched or beat every other rule in at least 71 of 72 planning comparisons | Good in planning, very small effect in full games |
| E. Emergence | Placement steers an equal split, so weights are not needed for variety | Moderate |
| F. Exploits | Targeting converter cells makes funnels and loops strongest. All-cells splitting blocks them | Good on fixed boards |
| G. Decisions | The rule rarely changes card, cell or timing on current land. On rich land it does | Good, within the tested bots and decks |

## 1. Audit of the existing work

Codex's core was sound. All saved files reproduce byte for byte, before and after my changes. A second model, written from the rules in Python, matches all 756 deterministic fixed-board rows to 1e-12.

**Correct already:** conservation, one budget per activation, scarce stock shared without favouring a cell, self excluded, border normalisation, same-wave order, cloning, breeding and scalar behaviour. Turning a board 90° turns the result for every non-random rule. The old per-cell push fails that test, as it should.

**Corrected, each with a failing test or a direct check first** ([first run](audit-red-run.txt)):

| Problem | Fix | Effect on results |
|---|---|---|
| Traces hid shortages: asking for 3 with 1 in stock read as 1 of 1 | Trace keeps the full request | None |
| Activations that moved nothing left no trace | One entry with a reason: no stock or no destination | None |
| Every game shared one tie-break sequence unless a seed was set | Sequence now starts from the game seed | None, the saved runs set a seed |
| Receivers and method were mixed, so "covered" could not be combined with single or weighted | Optional `among: 'covered'` on a shared transfer | Enables the factorial below |
| The planner copied the live tie-break sequence and could foresee random targets | Corrected planner in this folder. The pass 2 file is unchanged | 5 of 36 random-rule planner games changed |

**Biases in the existing experiments, kept and labelled:**

- `land.mjs` gives the mover four neighbours and only one useful one. Equal split over all cells loses there by construction: 119 of 120.
- `later.mjs` places all four converters in advance, which helps preparation.
- Farmer conversion does not depend on δ, so its two δ rows are not separate evidence.
- `highest` means the lowest-stock neighbour, not the highest capacity.

**Behaviour to know:** a tree with two transfer rules has two budgets. Movers act in planting order, so a younger mover can pass on what an older one just sent.

## 2. Who receives against how it is divided

4,840 farmer games, 40 new seeds (1501 to 1540), 80 seasons, δ 0.75, identical boards and hands. Random rules average five draws per seed. Budget 2, cross converters. [All settings](study.md).

| Receivers : method | V vs no transport | W/T/L | V vs equal, all cells | P moved | Onto cells ever converted | P converted vs none |
|---|---|---|---|---|---|---|
| All : equal | +0.14% | 24/9/7 | | 64.4 | 35% | 0 |
| Occupied : equal | +0.20% | 24/10/6 | +0.01% | 64.4 | 37% | −0.6 |
| Covered : equal | +0.25% | 27/9/4 | +0.08% | 26.4 | 100% | +5.6 |
| All : single random | +0.08% | 23/9/8 | −0.01% | 63.6 | 37% | 0 |
| All : lowest stock | +0.34% | 27/9/4 | +0.11% | 77.4 | 48% | +3.4 |
| All : weighted random | +0.16% | 26/9/5 | +0.05% | 67.8 | 41% | +1.5 |
| All : weighted share | +0.21% | 25/9/6 | +0.08% | 68.3 | 40% | +2.1 |
| Covered : capacity | +0.25% | 27/9/4 | +0.08% | 26.4 | 100% | +5.6 |

- **Receivers:** targeting covered cells moves less than half as much Potential and converts more of it. Movement volume is not a measure of use.
- **Method:** every median gap to plain equal stays within 0.25% across all five settings.
- **Capacity:** budgets of 4 and 8 did not raise the gains. Source stock runs out first.
- **Converters:** three converter cards in the pool raised the equal rule's gain from 0.14% to 0.42%. Converter access did more than any weighting.
- **Randomness:** five draws on one board differed by a median 0% to 0.37%, at most 10.6%.

The farmer ignores soil, so these are default effects and not what a player could reach.

**Planner:** 216 games, 24 seeds, 40 seasons. Inconclusive. Equal scored a median 4% below no transport (7/3/14), and covered beat equal 15/3/6. Ranges run from −53% to +139%, because histories diverge.

## 3. Does the rule change decisions?

**Midgame boards.** 60 boards from 30 games. All 14 cards were tried on up to 12 cells, looking 16 seasons ahead with four imagined futures.

| Compared with equal, all cells | Same best card and cell |
|---|---|
| No transport | 98.3% |
| Trees only, equal | 100% |
| Converter cells, equal | 98.3% |
| Weighted share | 96.7% |
| Same rule, different imagined futures | 5% |

The last row is the noise level. What gets drawn next matters far more than how Potential is divided. The mover was never the best card, with a median rank of 8 of 14.

**Planning game.** Six plantings on 5 × 5 land from the game's generator. The search chooses card, cell and turn. It matched exhaustive search on small boards, and a larger deck never scored worse than a smaller one.

With unlimited scorers, every mover option was unused on all 16 maps, for all six rules. That test could not separate the rules, so I added one with at most two strong scorers, a weak scorer worth 10, and richer maps. **Only "up to 8" is the current map.**

| Potential up to | Strong scorer | Converters add | Equal, all cells | Equal, trees only | Converter cells | Weighted share | Capacity |
|---|---|---|---|---|---|---|---|
| 8 | 60 | 0% | 0% | 0% | 0% | 0% | 0% |
| 8 | 150 | 0.3% | 0% | 0.2% | 0% | 0% | 0% |
| 24 | 60 | 3.4% | 1.5% | **12.3%** | 1.9% | 3.7% | 4.1% |
| 24 | 150 | 8.5% | 3.8% | **18.9%** | 5.4% | 8.0% | 8.5% |
| 48 | 60 | 62.4% | 5.0% | **41.2%** | 11.0% | 14.7% | 21.5% |
| 48 | 150 | 82.8% | 6.2% | **42.8%** | 12.3% | 15.8% | 22.9% |

Mean gain over the best plan without a mover, 12 maps per row ([all tables](limited.md)). Rows with the same richness reuse the same maps.

- **Trees only against the rest**, 72 comparisons on 12 maps: 50 wins, 22 ties, 0 losses against all cells. The counts are the same against converter cells and against capacity. Against weighted shares it won 49, tied 22 and lost 1.
- **Where decisions changed:** at 24, the trees-only plan used a different card mix from all-cells on 10 of 12 maps. At 8 with the weaker scorer, nothing changed.
- **Targeting can lose:** converter cells scored up to 5.2% below plain equal on some maps.

**Why current land is too poor.** At δ 0.75 one Potential becomes 0.25 Mult, and a charge usually takes it after one fire. It is worth about a quarter of the target's points, once. A mover can only export its own cell, at most 8. A weak scorer pays every season.

## 4. Geography, preparation and cost

- **Adapting:** the best plan for the real land beat a plan made for flat land by a median 31% to 34%, averaged over its eight turns and flips.
- **Reshaping moves the forest.** On the richest maps, strong scorers left the best natural land (median natural Mult 1.46) for rich Potential (1.09 without a mover, 1.15 with one). Converters did this, not transport.
- **Making Potential on the spot competed well.** With strong scorers on current land, a depositor helped on 9 of 12 maps by a mean 1.5%. An equal mover helped on none.
- **Preparing empty land.** 72 fixed-board settings, with three later trees planted 1 to 9 seasons on:

| Later trees worth | All-cells split against trees only W/T/L | Against planting a scorer instead W/T/L |
|---|---|---|
| 10 | 0/0/24 | 0/0/24 |
| 20 | 2/20/2 | 0/6/18 |
| 40 | 22/0/2 | 14/0/10 |

Even with strong successors the mover wins at mid horizons and falls behind the scorer again by season 24. **Trees only gives up this option**, since it never sends Potential to empty land. Potential on the mover's own cell still waits there.

## 5. Exploits

Fixed boards, [full table](exploit.md).

**Funnel.** 48 Potential beside a chain, 24 seasons, δ 0.75. No transport scores 720.

| Movers beside | All cells | Trees only | Converter cells |
|---|---|---|---|
| Head | 810 | 1,823 | 2,520 |
| Tail | 750 | 810 | 1,080 |

The head setup has three movers and the tail two, so position is not fully isolated.

**Harvest loop.** Four movers around one scorer die every 8 seasons, leave 4 Potential each and are replanted. Centre Mult at season 80:

| δ | All cells | Trees only | Converter cells | Four plain scorers, total V | Converter cells, total V |
|---|---|---|---|---|---|
| 0.25 | 0 | 13.8, growing | 18.3, growing | 6,340 | 31,630 |
| 0.5 | 0 | 0.25 | 0.5 | 6,340 | 6,780 |
| 0.75 | 0 | 0 | 0 | 6,340 | 5,360 |

- The loop needs 40 plantings in 80 seasons, so it is not automatic. At δ 0.25 it dominates. At 0.75 plain scorers win.
- Movers in a ring circulate Potential forever and gain nothing from it. Movement alone creates no score, Mult or Potential.
- No self-sustaining network appeared without replanting. Breeding loops and removers were not tested for this.

## 6. Example boards

R strong scorer, W weak scorer, K converter, M mover. Numbers are planting turns. [Six boards, including failures](boards.md), each replayed before printing.

**Placement steers an equal split.** Map 2001, Potential up to 24, strong scorer 150.

```text
Natural Mult                  Starting Potential            Trees only: 19,374            All cells: 14,091
 1.12 0.97 0.70 0.55 0.83       2.0  5.6 12.2 15.7 17.6         .    .    .    .    .         .    .    .    .    .
 0.96 0.91 0.82 0.77 0.99       1.5  5.8 13.6 17.9 17.8         .    .    .    .    .         .    .    .    .    .
 0.66 0.79 1.04 1.18 1.30       0.5  6.1 16.3 21.9 18.1         .    .    .   M5    .         .    .    .    .   K6
 0.50 0.73 1.16 1.40 1.46       0.0  6.2 17.8 24.0 18.3         .    .   M6   R2   K3         .    .    .   K3   R2
 0.71 0.92 1.30 1.50 1.48       0.4  5.6 15.3 20.6 16.7         .    .    .   K4   R1         .    .   K5   R1   M4
```

Both movers touch R2 and no other tree, so their whole budget goes there. The player aimed by placement, with no targeting rule.

**Targeting converter cells fails.** Map 2008: 13,669 against 14,411 for plain equal. Both plans use the same six cells and differ only in when two converters were planted. The search found no better order under targeting.

**Current map.** Map 2001, scorer 60: every rule gives the same plan of two strong and four weak scorers, 5,330. No soil card earns its turn.

## 7. Complexity against benefit

| Rule | What a player must read | Planning gain over all cells | Main risk |
|---|---|---|---|
| Equal, all cells | Reach | Baseline | Most is spent on unused cells, so movers feel weak |
| **Equal, trees only** | Reach, which neighbours are trees | +10.6% to +34.7% on rich land, 0.2% or less on current | Cannot prepare empty land. Growth loop at δ 0.25 |
| Equal, converter cells | Reach of every nearby converter, and whether it fires now | +0.4% to +5.9% | Hidden state, strongest funnel |
| Weighted share | Stock on every neighbour, plus a formula | +2.2% to +9.4% | Arithmetic |
| Capacity | Every converter's reach and strength | +2.6% to +15.8% | Both of the above |
| Single or weighted random | Odds | Not tested in planning | Luck. No median gain in full games |

Reading costs are my reasoning about the rules, not measurements of players.

## Recommended minimal system

If transport stays: **"Move up to N Potential, split equally among neighbouring trees."** One rule, no weights, no tie-breaks, no randomness. Keep all-cells splitting only as a separate ability if preparing empty land should be a role.

I do not recommend more distribution work before deciding whether land should hold more Potential. On current land no rule made transport worth a turn.

This departs from your preference for including every destination in one respect: empty cells are left out. It keeps the part you valued, which is an equal split.

## Owner decisions

1. **Should transport exist at all?** On current land a depositor plus converter reshaped land better. Dropping transport is a supported option.
2. **If it stays, should empty cells receive?** Trees only gives aim and simplicity. All cells gives preparation.
3. **Should land hold more Potential?** Cultivation started to matter near 3 times the current maximum. I changed no default.
4. **Is the δ 0.25 harvest loop wanted?** You approved endless growth from sustained cultivation. This is a cheap form of it. It disappears at 0.5.
5. **Retire the weighting conditions?** They were approved for comparison, and this evidence does not support keeping them.

## Uncertain, and what needs people

- The planning game uses immortal trees, six plantings, 5 × 5 land, one generator and simplified cards. It is a heuristic search beyond the small boards where I checked it.
- Scarce scorers and rich maps are sensitivity settings I chose because the default hit a ceiling. They show where rules could matter, not how the game plays.
- Random rules were left out of the planning game, and δ 0.5 was run only with unlimited scorers.
- Many rows share the same maps or seeds. Counts across rows are not independent.
- **Needs playable testing:** whether people see where Potential will go, whether steering by placement is noticed or enjoyed, and whether a mover feels useful.

## Files and checks

Engine: `src/distribution.js`, `soil.js` (tie-break start), `vocab.js`, `replay.js`. Codex's change in `waves.js` is untouched. New here: [audit tests](audit.test.mjs), [harness tests](harness.test.mjs), `planner`, `study`, `decide`, `plan-game`, `exploit`, `boards`, the summary scripts and `verify.py`. Codex's scripts and results are unchanged.

- Full suite: 211 of 211. It was 193 at the start of this pass, plus 18 new.
- Scalar games keep the same hash as `main`. All 504 pass 4 rows and all pass 5 rows reproduce with the corrected engine.
- [Independent checks](verify.txt): 0 failures. Largest ledger residual below 1e-6, no non-finite scores.
- Two long runs were interrupted: one by low system memory, caused by my search keeping too many boards, and one by its time limit. Runs now resume from saved rows.

| Data | Rows | Seeds |
|---|---|---|
| Codex: `games`, `living` | 2,028 | 1401 to 1440 |
| Codex: `land`, `neighbors`, `later` | 800, 4,572, 504 | fixed boards |
| `farmer` | 4,840 | 1501 to 1540 |
| `planner` | 216 | 1401 to 1424 |
| `decide` | 960 | 1601 to 1630 |
| `plan-game` | 912 | maps 2001 to 2016 |
| `limited` | 576 | maps 2001 to 2012 |

From this folder with Node 24.2 or later and Python 3. [MANIFEST.json](MANIFEST.json) has revision, parameters and hashes.

```sh
node --test audit.test.mjs harness.test.mjs distribution.test.mjs
node games.mjs; node games.mjs --living; node land.mjs; node later.mjs; node neighbors.mjs; node summarize.mjs
node study.mjs farmer; node study.mjs planner; node study-summary.mjs > study.md
node decide.mjs; node plan-game.mjs --workers=12; node plan-summary.mjs > plan-game.md
node plan-game.mjs --limited --workers=12; node limited-summary.mjs > limited.md
node exploit.mjs > exploit.md; node boards.mjs > boards.md
python verify.py > verify.txt; node manifest.mjs
```

The two planning runs take roughly an hour each on 12 workers.
