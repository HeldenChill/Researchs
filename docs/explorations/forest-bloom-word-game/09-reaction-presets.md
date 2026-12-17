> Superseded for vocabulary by [12-vocabulary-grammar.md](12-vocabulary-grammar.md) (2026-12-17). Kept for history.

# 09: Reaction presets proposal (plan Task 5, OWNER GATE)

Status: **proposal, awaiting owner approval.** Design: `.cursor/plans/design/2026-12-17-forest-bloom-tree-triggers.md` (T1 to T9). Engine: `chainMode: 'waves'`. All numbers below come from running the wave engine (branch `feat/forestbloom-triggers`), not from mental arithmetic.

## Proposed set

Two reworks, two new trees. Every other classic preset (Oak, Birch, Linden, Willow, Strangler Fig, Yew, Alder) stays as it is.

| Tree | Status | Genome | Role |
|---|---|---|---|
| Aspen | rework (was `every 3`) | broadleaf, life 8. `on neighbor planted`, roots, activate | initiator: a placement next to it wakes its whole root network |
| Rowan | rework (was `every 1`) | flowering, life 10. `on death`, range 1, deadwood: remove, add 20 | relay: turns a death into points and a `remove` event |
| Elder | new | flowering, life 10. `on remove`, range 1, activate | bridge: snag clearing wakes a second group |
| Hawthorn | new | conifer, life 10. `on activate`, range 1, add 5 | amplifier: scores each time it is woken |

Shared: breedAge 5 (Aspen 4), breedCooldown 3.

Chain path the set makes possible:

```mermaid
flowchart LR
    PL[Player places tree] --> AS[Aspen: neighbor planted]
    AS --> ACT[activate whole roots]
    ACT --> OAK[Oak, Hawthorn score]
    ACT --> FIG[Strangler Fig kills old tree]
    FIG --> RW[Rowan: death, clears snag, plus 20]
    RW --> EL[Elder: remove]
    EL --> ACT2[activate second group]
```

## Traced board (6×6)

Classic Oaks and Fig keep their timers at 9 (not due), so only reactions score.

```
     x0      x1      x2      x3      x4      x5
y0   .       .       .       [B]     .       .
y1   .       Oak     Oak     Aspen   Oak     .
y2   .       .       Hawth   .       Fig     .
y3   .       .       .       .       .       OldOak(age 10)
y4   .       .       .       .       Rowan   Elder
y5   [W]     .       .       Oak     Oak     .
```

`[B]` = bloom placement, `[W]` = weak placement. The hand is one Oak.

### Bloom: place Oak at (3,0), next to Aspen. Vitality 275, 5 waves

| Wave | What happens | Vitality |
|---|---|---|
| 1 | Aspen hears `neighbor planted`; activates all 11 trees joined by roots | 0 |
| 2 | Oaks add 10 per broadleaf neighbour: 30, 10, 30, 30, 10, 10, 10; Hawthorn 3 × 5 = 15; Fig removes OldOak, gets 10 × age 10 = 100 | 245 |
| 3 | OldOak death: Rowan clears its snag, +20 | 265 |
| 4 | Snag `remove`: Elder activates Rowan and Oak (4,5) | 265 |
| 5 | Oak (3,5) answers the new activation (source Elder, a new event under T6), +10 | 275 |

Replay (engine output):

```
w1 Aspen#3 on neighbor planted -> 11 cells +0
w2 Oak#12 +30, Oak#1 +10, Oak#2 +30, Oak#4 +30, Hawthorn#5 +15, Strangler Fig#6 +100, Oak#7 +10, Oak#11 +10, Oak#10 +10
w3 Rowan#8 on death -> 5,3 +20
w4 Elder#9 on remove -> 4,4 4,5 +0
w5 Oak#10 on activate -> 3,5 +10
```

### Weak: place Oak at (0,5), away from Aspen. Vitality 0, 0 waves

Nothing hears the placement. Same board, same hand: the placement alone decides 275 vs 0. That is the "one well-chosen placement" feel from the design.

## What this shows and what it does not

- Shown: a 5-wave chain through three trigger types (planted, death, remove) plus activate, with every tree reacting once, ending by rule (no wave cap hit).
- Shown: Elder bridges a death chain back into scoring through a new event source.
- Not shown: breeding with these genomes, `on birth`, autonomous share over a full game. That is Task 7 baseline.
- Risk: Aspen on placement is strong. Any placement next to a big root network wakes all of it. The sim baseline will show whether placements next to Aspen dominate.

## Owner decision

Approve, edit or reject: Aspen rework, Rowan rework, Elder new, Hawthorn new. After approval: Task 6 puts these genomes into `REACTION_PRESETS` and pins both traces as tests (275 and 0).
