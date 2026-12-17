# Forest_Bloom multi-placement economy core and bots — design

Date: 2026-12-17. Status: approved by owner in conversation (E1 to E7 recorded in `memory/2026-12-17-forest-bloom-seed-energy.md`). Implementation plan: `.cursor/plans/implement/2026-12-17-forest-bloom-multi-placement-economy.md`.

## Scope

In (E4 economy core only):

- E6 engine split: `runSeason` becomes a repeatable **placement step** plus one **season-end step**.
- E1 each placement is its own event scope (once-per-event history reset per placement chain). Season-end run has its own scope.
- E2 timers fire once, at season end, origin auto. Placement chains are purely player-started.
- Placement loop: 3 fresh pool cards per season (no refill), stored hybrids playable beside them. First placement free, extra placements cost 1, 2, 3… energy, reset each season.
- Storage: every birth (placement chain or season end) goes to the store at season end, playable from next season. Never expires (lifetime A).
- Conversion: origin-based (A), only store items convert. Yield fixed 1 per seed.
- E5 five bots: greedy baseline, network builder, fuel farmer, saver, spreader.
- Report: 5 bots plus old single-placement loop on matched seeds, doc 11.

Out (stay design notes): rarity, Potency, Uniqueness, familiarity badges, smart conversion, yields B and C, genome eligibility, simultaneous timing, expiry and decay, soil, sprout cap.

## Current flow (single mode, waves)

```mermaid
flowchart TD
  A[runSeason with one placement] --> B[place tree and emit neighbor planted]
  B --> C[reset per tree, tick timers into queue]
  C --> D[answered reset once per season]
  D --> E[runWaves: placement events and timers mixed in one run]
  E --> F[age, deaths, blight]
  F --> G[boardBreed]
  G --> H[runWaves end run, same answered set]
  H --> I[settleBirths by breedMode]
  I --> J[season plus 1]
```

Problems for multi-placement: only one placement fits; placement chain and timers share one run, so player gain and autonomous gain mix (against E2); one answered set per season blocks a second placement from re-firing the same network (against E1).

## Target flow (seasonMode multi)

```mermaid
flowchart TD
  S[startSeason: 3 fresh pool cards, cost counter 0, energy 0] --> P{bot plays a card}
  P -->|yes| Q[play: check cell, card, payment]
  Q -->|rejected| P
  Q -->|ok| R[convert paid seeds to energy, pay cost]
  R --> T[placeStep: new answered set, place, emit neighbor planted origin player, runWaves]
  T --> P
  P -->|stop| U[endSeason]
  U --> V[reset per tree, tick timers, new answered set, runWaves origin auto]
  V --> W[age, deaths, blight, boardBreed, end run]
  W --> X[all births to store, bornSeason now]
  X --> Y[season plus 1, energy lost]
```

`runSeason` (single mode) keeps its behaviour exactly; both modes share extracted helpers, and the golden hand-play test guards it.

## State changes

```mermaid
classDiagram
  class State {
    store : list of StoreItem
    energy : number
    placementsThisSeason : number
    stats.extraPlacements
    stats.converted
    stats.hybridsPlanted
    stats.poolPlanted
    stats.storeMax
  }
  class StoreItem {
    id : number
    genome : Genome
    bornSeason : number
  }
  State --> StoreItem
```

## Rules

| Rule | Value |
|---|---|
| Cost of next placement | `placementsThisSeason` (0 free, then 1, 2, 3…) |
| Energy per converted seed | `cfg.energyYield` = 1 |
| Seed available | `bornSeason < state.season` |
| Pay and plant same seed | rejected |
| Leftover energy | kept until season end, then lost (cannot happen at yield 1 when bots pay exactly) |
| Rejected play | no state change at all |
| Pool card not played | discarded at next `startSeason` |

## Bots (E5)

| Bot | Plays per season | Card choice | Cell choice |
|---|---|---|---|
| greedy | free one only, never converts | best by one-season clone lookahead over hand plus 3 newest distinct store genomes | same lookahead over `candidates(state, 6)` |
| network | free plus every affordable extra | store reaction hybrids first (any rule with `when.on`), then hand | largest touched root network |
| farmer | free plus every affordable extra | hand only, seeds used only as fuel | most adjacent living trees |
| saver | free only, except last season of each year: all affordable extras | store hybrids first in spend season, else hand | largest touched root network |
| spreader | free plus every affordable extra | hand first, then store | farthest from any tree or snag |

Affordable extra: a card is left and available seeds (minus the card when it comes from the store) are at least the next cost. Bots pay with oldest seeds first (bornSeason, then id). Empty board: centre cell. Ties: lower y, then lower x.

## Measures (report, doc 11)

Per bot and the old loop, seeds 1 to 10, 20 years: final Vitality, Vitality by year, placements and extras, births, hybrids planted, seeds converted, store at end and max, trees at end, board fill, gainPlayer and gainAuto, maxWaves, waveCapHits. Economic results only; no player-evidence claims.

## Risks

- Store growth with lifetime A may slow greedy lookahead and inflate memory; greedy caps store candidates at 3 distinct genomes and the report has a runtime stop rule.
- E1 lets several placements re-fire one Aspen network each season; that is intended, the report shows its size via gainPlayer.
