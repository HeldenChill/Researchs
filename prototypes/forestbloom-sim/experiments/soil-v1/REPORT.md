# Soil Language v1: implementation and experiment report

2026-12-19. Branch `feat/forestbloom-soil-v1`, not merged, not pushed. [Design](../../../../docs/superpowers/specs/2026-12-19-forest-bloom-soil-language-v1-design.md), [plan and assumptions A1 to A9](../../../../.cursor/plans/implement/2026-12-19-forest-bloom-soil-v1.md).

## Short answer

The rules work as approved and the accounting balances. On controlled boards, cultivation creates real sequencing decisions, and position in the chain matters as Shape D predicts. Four weaknesses need an owner view:

1. **Depletion does not stop runaway growth.** It only subtracts a fixed amount from income.
2. **Concentration always wins.** A bigger reserve on one cell pays more per Mult than a smaller one.
3. **The map hardly changes the best plan** at the starting values. Local deposits replace both rich land and transport.
4. **Sacrifice cannot produce extra Potential** under the age-scaled deposit I chose.

None of this shows what people would notice or enjoy.

## What was built

| Part | Where |
|---|---|
| Cell state, seeded map, operations, charge, death deposit, ledger | `src/soil.js` |
| Config: `soilModel`, `soilK`, `soilDelta`, `soilLegacy`, `soilEarlyYield`, `soilMap` | `src/config.js` |
| Engine hooks | `src/waves.js`, `rules.js`, `season.js`, `board.js`, `reach.js`, `breed.js`, `replay.js` |
| Words | `src/vocab.js`: deposit is the existing `add` with `to: potential`. `transfer` and `convert` are new and listed apart in `SOIL_WORDS`, so the approved 23 words are unchanged |
| Example trees, test instruments only | `src/soil-examples.js` |
| Tests | `test/soil.test.js` (39) |

Verification:

- 168 of 168 tests pass: the original 129, unmodified, plus 39 new.
- Scalar soil is bit-identical to `main` over 60 games (3 scorings, 5 bots, 4 seeds): the same hash from both checkouts.
- 14 deliberate faults put into the engine were each caught by the new tests.
- Over 8 full bot games, Potential and cultivated Mult match their ledgers to 1e-6 and M0 never changes.
- The 30, 40, 50, 60 example and the 2.5, 2, 1.5, 1 sequence reproduce exactly.

Process note: the soil tests were written as one batch before the code, and failed as a batch on missing exports. They were not run red one at a time. The fault check above covers that gap.

## Results

Starting values: k 0.25, δ 0.25, M0 0.5 to 1.5, starting Potential 0 to 8, legacy 4.

### 1. Accumulation, depletion and runaway growth

On a farmed cell, Mc changes each season by k × income − δ × productive fires. Above zero it grows forever. At or below zero it stays near nothing. There is no middle state.

| Potential per season, one fire | Net Mc per season | V per season at 50 | At 200 |
|---|---|---|---|
| 1 | 0 | 30 | 30 |
| 1.5 | +0.13 | 214 | 776 |
| 2 | +0.25 | 398 | 1,523 |

Shape D multiplies cells along the chain. If all L cells are farmed above the line, score grows as time to the power L. Measured degrees with depletion on: 0.99, 1.98, 2.97, 3.96 and 5.94 for L = 1, 2, 3, 4, 6. Depletion lowers the slope and leaves the degree alone. At L = 4 the fixture reaches 16 billion per season by season 800.

Bot games do not show this, because the bots rarely farm one cell. Extended roster, 80 seasons, 20 seeds (scorer 10):

| Bot | Median V scalar | v1 | v1 without depletion | v1 over no depletion, paired | Peak Mc, worst |
|---|---|---|---|---|---|
| farmer | 34K | 18K | 21K | 0.81 | 10.25 |
| network | 9,082 | 5,415 | 6,077 | 0.88 | 4.25 |
| saver | 4,850 | 3,642 | 3,960 | 0.95 | 6.75 |
| spreader | 5,547 | 4,692 | 5,265 | 0.89 | 5.61 |
| scorer | 15K | 9,487 | 14K | 0.73 | 5.97 |

Depletion lowered the score in 88 of 90 paired games. Non-finite results: 0. The largest single run was 23% of a v1 game and 28% of a scalar game.

### 2. Cultivation against immediate exploitation

Small game: a fixed 3-tree chain, 6 placements, all legal orders played. Choices are scorer S, converter K, depositor D and mover M, all placed around the chain head.

| Seasons played | Best order | Gain over six scorers |
|---|---|---|
| 6 | KKDSSS | 36% |
| 12 | KKDDSS | 155% |
| 24 | KKDDSS | 386% |

- **Cultivate first, score later.** The same six cards in the worst order lose 18% to 45%. Order is a real decision.
- **Greedy play never cultivates.** A one-season lookahead always plays SSSSSS and loses 27% to 87% across these horizons.
- **Immediate scoring wins when returns are low:** all scorers is best at k = 0.05, and on good land without Potential at δ = 1 at every horizon tested.
- **At the starting values cultivation is close to dominant**, from 6 seasons on. The choice becomes contested only near δ = 1 or k = 0.05.

### 3. Concentration

A reserve boosts every fire until it runs out, and each fire costs the same. Total bonus therefore grows with about the square of the reserve:

| Starting Mc | Extra V per Mult, 10 base |
|---|---|
| 0.25 | 10 |
| 1 | 25 |
| 4 | 85 |

Position adds to this. The same 2 Mc on a 3-chain returns 270 extra V at the head, 180 in the middle, 90 at the end, and 105 spread evenly. The simple advice "put everything on the head" was never beaten in these fixtures.

A fixed charge per fire also punishes busy cells near the line. With income of 2 Potential per season, one fire a season scored 13,375 over 100 seasons. Two fires scored 2,248.

### 4. Transport and geography

- At equal strength (2 per season) the mover never enters the best plan, even with 48 Potential next door. A depositor does the same job at once, without a source that runs out.
- Transport wins when it moves at least twice what a depositor makes. Mover 4 against depositor 2 gives MDKKSS.
- Natural Mult from 0.5 to 3 under the head never changed the best order, KKDDSS.
- Choosing land is a real choice only when δ is high. At δ = 1 the good but empty land wins up to 16 seasons, and the poor but rich land wins at 24. At δ = 0.25 the Potential-rich land wins at every horizon, by 1% to 34%.

### 5. Inheritance

One scorer site, replanted 12 times, life 8, a converter beside it:

| Legacy | V at δ 0.25 | V at δ 0 |
|---|---|---|
| 0 | 960 | 960 |
| 4 | 1,125 | 6,130 |
| 8 | 1,730 | 11,300 |
| 16 | 12,070 | 21,640 |

With legacy 4 or 8, later generations inherit a small constant benefit. With 16 they grow without end. The line sits at legacy × k = δ × fires per life, here 8.

Early removal never paid, even with a free remover: 1,730 for natural death against 1,445 at age 6 and at most 1,230 at age 4. With a deposit that rises in line with age, removing early cannot raise Potential per season, whatever the yield. That follows from my schedule A4, not from the approved design. Removers that score for themselves, such as Strangler Fig, were not tested here.

### 6. Full games and meaningful choices

- **Stock roster:** it has no converter, so no cultivated Mult ever appears. v1 with and without depletion are identical, and scores fall to 0.43 to 0.90 of scalar. This measures missing actions, not balance.
- **Extended roster** (11 stock trees plus 3 examples): 82% to 91% of Potential is never converted, and 76% to 96% of charges fall on cells with no Mc. These bots do not plan for soil, so this is a floor and not a forecast.
- **Midgame decisions:** 36 states from 12 farmer games, every card on every candidate cell. Looking 16 seasons ahead, showing the soil changed the best card in 36% of states. Ignoring soil cost a median 7%, and over 5% in 58% of states. One season ahead the median cost was 0%.
- A soil tree was the single best card in only 6% of those states, and the best soil tree was worth about 0.7 of the best other tree. The test allows no follow-up planting, so it undervalues preparation.

**Do meaningful choices emerge?** In part. Timing and chain position matter strongly, and reading the soil matters over a long view. Geography, transport and sacrifice add little at these values.

## Limits

- Scalar is not an equal control. It has no Potential, so `convert` writes permanent free soil and the other two words add zero. Its map is flat, and `v1 flat` separates that effect.
- In no-depletion rows of `matched.md`, "Charges on empty Mc" reads 100% because every charge is zero.
- The small game uses immortal trees, one fixed chain and one fire on the head per season. "Best" is proven only inside that game.
- The three midgame states taken from each game are not independent. No bot plans several soil moves.
- One map style, one lifeScale and one set of example trees were tested.
- Readability for people was not tested.

## Engine behaviour to know

- Inside a wave the order is deposit, transfer, convert, whatever order the tree lists them. Two transfers by one tree run in cell order, so a relay may move Potential in one season or two depending on its orientation.
- `add to soil` on stock Alder deposits Potential under v1, since Mult cannot be added directly.
- Rules reach only cells with living trees unless they say `kind: 'cells'`. `range 0` now means the source cell.
- A tree with two productive rules in one run pays once. It pays again in each separate placement run of a season.

## Questions for the owner

1. **Growth.** Is endless growth above the line wanted? If not, which rule should bend it: a charge that scales with reserve or value, or finite Potential income? I added nothing.
2. **Concentration.** Is stacking one head cell the intended skill, or should spreading sometimes win?
3. **Potential sources.** Should living deposits be scarcer than transport, so the map matters?
4. **Sacrifice.** Should removal ever yield more than a natural death? If so, the age schedule must change.
5. **Two rules in one tree:** one charge per activation (current) or one per rule?
6. **Alder under v1:** deposit Potential (current), or be redesigned with the roster?
7. **Starting δ.** Around 1 made land choice contested in the small game. Should the next pass centre there?

## Reproduce

From `prototypes/forestbloom-sim`:

```bash
npm test
node --test test/soil.test.js
node experiments/soil-v1/scalar-identity.mjs src        # compare with the same command on main's src
cd experiments/soil-v1
node fixture.mjs                                        # trace using every operation
node growth.mjs; node inherit.mjs; node small-game.mjs
node matched.mjs extended farmer > results/matched-extended-farmer.jsonl   # stock|extended, any of 5 bots
node matched.mjs sum results/matched-*.jsonl
node paired.mjs results/matched-extended-*.jsonl
node decisions.mjs 1 > results/decisions-1.jsonl        # seeds 1 to 12
node decisions.mjs sum results/decisions-*.jsonl
```

Seeds: matched 1 to 20 (scorer 1 to 10), decisions 1 to 12. Raw output is in [results](results/).
