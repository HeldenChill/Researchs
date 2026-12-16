# 05. Hand-play: 3 seasons

Plan Task 5. Presets from 03, operators from 04. Coins are stated, not rolled. `#1` means the tree's first fire this season (cap 2).

## Start

6 x 6 board, columns a to f, rows 1 to 6. Seven trees stand from earlier seasons, so the first season shows a full chain (a real run starts empty; see findings).

```
     a    b    c    d    e    f
1    .    .    .    .    .    .
2    .    .    W    .    .    .
3    .    B    O    A    .    .
4    .    R    L    A2   .    .
5    .    .    .    .    .    .
6    .    .    .    .    .    .
```

| Tree | Cell | Age / life | Countdown | Notes |
|---|---|---|---|---|
| Oak O | c3 | 2 / 12 | 1 | Willow c2 covers it: effective every 1 |
| Birch B | b3 | 3 / 4 | none | Boosts a2 to c4: O, L, R, W |
| Aspen A | d3 | 1 / 8 | 1 | Willow covers it: effective every 2 |
| Aspen A2 | d4 | 1 / 8 | 2 | every 3 |
| Linden L | c4 | 1 / 8 | 1 | every 2 |
| Rowan R | b4 | 1 / 10 | 1 | every 1 |
| Willow W | c2 | 1 / 6 | none | Timer −1 on b1 to d3: O, B, A |

Placement order (queue ties): O, B, A, A2, L, R, W. All seven touch, so they form one root network. Hand: Birch, Oak, Willow.

## Season 1

**Place:** Birch B2 at d2. It boosts c1 to e3: W, O, A. Prediction before placing: Oak's multiplier goes from 1.5 to 2, and B2 is one more broadleaf next to Oak, so Oak's fire goes from 5 x 10 x 1.5 = 75 to 6 x 10 x 2 = 120.

**Tick:** O 1 to 0, A 1 to 0, A2 2 to 1, L 1 to 0, R 1 to 0. Queue: O, A, L, R.

| Step | Tree | Rule | Targets | Effect | Vitality |
|---|---|---|---|---|---|
| 1 | O #1 | add 10, broadleaf in range 1 | W, B2, B, A, L, A2 (6) | 6 x 10 x 2 | 120 |
| 2 | A #1 | activate roots | O, A2, L, R (timed, under cap) | queue: L, R, O, A2, L, R | 120 |
| 3 | L #1 | pick 1 flowering in range 2 | R | child S1-1 | 120 |
| 4 | R #1 | remove deadwood in range 1 | none | nothing | 120 |
| 5 | O #2 | as step 1 | 6 | +120 | 240 |
| 6 | A2 #1 | activate roots | A, L, R (O at cap) | queue: L, R, A, L, R | 240 |
| 7 | L #2 | as step 3 | R | child S1-2 | 240 |
| 8 | R #2 | as step 4 | none | nothing | 240 |
| 9 | A #2 | activate roots | A2 (rest at cap) | queue: L, R, A2 | 240 |
| 10, 11 | L, R | | | at cap, skipped | 240 |
| 12 | A2 #2 | activate roots | none: all at cap | **cap stops the A to A2 loop** | 240 |

**Age:** B reaches 4 = lifespan: **Birch b3 becomes a snag**.
**Seedlings:** S1-1 and S1-2 born, cap N = 1: keep S1-1, drop S1-2.

**Child S1-1, Linden x Rowan, gen 1:**

| Part | Coin | Linden | Rowan | Child |
|---|---|---|---|---|
| tags | Rowan | broadleaf, flowering | flowering | flowering |
| lifespan | Linden | 8 | 10 | 8 |
| when | Linden | every 2 | every 1 | every 2 |
| reach | Linden | range 2 | range 1 | range 2 |
| select | Rowan | flowering, pick 1 | deadwood, all | deadwood, all |
| do | Rowan | create child | remove, add 20 | remove, add 20 |

Repair: every + remove fits. Mutation coin: no. Result: "every 2 seasons, clear all snags in range 2, +20 each": a slower Rowan with twice the reach. Goes to hand.

## Season 2

Hand: Oak, Willow, S1-1.
**Illegal:** placing Oak at b3 is refused: b3 holds a snag.
**Place:** Oak2 at b2. Willow covers b2: effective every 1, countdown 1.

**Tick:** O 1 to 0, A 2 to 1, A2 1 to 0, L 2 to 1, R 1 to 0, Oak2 1 to 0. Queue: O, A2, R, Oak2. Birch B is gone, so Oak's multiplier is 1.5.

| Step | Tree | Targets | Effect | Vitality |
|---|---|---|---|---|
| 1 | O #1 | Oak2, W, B2, A, L, A2 (6; snag b3 is deadwood) | 6 x 10 x 1.5 | 330 |
| 2 | A2 #1 | O, A, L, R, Oak2 | queue: R, Oak2, O, A, L, R, Oak2 | 330 |
| 3 | R #1 | snag b3 | **removed**, +20 | 350 |
| 4 | Oak2 #1 | W, O (2) | +20 | 370 |
| 5 | O #2 | 6 | +90 | 460 |
| 6 | A #1 | A2, L, R, Oak2 | queue: L, R, Oak2, A2, L, R, Oak2 | 460 |
| 7 | L #1 | R | child S2-1 | 460 |
| 8 | R #2 | none | nothing | 460 |
| 9 | Oak2 #2 | W, O | +20 | 480 |
| 10 | A2 #2 | A, L | queue: L, R, Oak2, A, L | 480 |
| 11 | L #2 | R | child S2-2 | 480 |
| 12, 13 | R, Oak2 | | skipped | 480 |
| 14 | A #2 | none | end of loop | 480 |
| 15 | L | | skipped | 480 |

**Seedlings:** keep S2-1, drop S2-2.

**Child S2-1, Linden x Rowan, gen 1:** coins give tags Linden (broadleaf, flowering), lifespan Rowan (10), when Rowan (every 1), reach Linden (range 2), select Linden (flowering, pick 1), do Rowan (remove, add 20). Repair: fits. **Mutation coin: yes**, part reach: range 2 moves to range 3.
Result: "every season, remove 1 flowering tree in range 3, +20". **A tree that eats living flowering trees.** No rule forbids it (finding 3).

## Season 3

Hand: Willow, S1-1, S2-1.
**Place:** Willow2 at e3. It covers d2 to f4: A's effective N becomes 3 − 1 − 1 = 1; A2's becomes 2 (countdown 3 drops to 2).

**Tick:** O, A, L, R, Oak2 reach 0; A2 2 to 1. Queue: O, A, L, R, Oak2.

| Step | Tree | Effect | Vitality |
|---|---|---|---|
| 1 | O #1 | +90 | 570 |
| 2 | A #1 | queue O, A2, L, R, Oak2 | 570 |
| 3 | L #1 | child S3-1 | 570 |
| 4 | R #1 | no snag | 570 |
| 5 | Oak2 #1 | +20 | 590 |
| 6 | O #2 | +90 | 680 |
| 7 | A2 #1 | queue A, L, R, Oak2 | 680 |
| 8 | L #2 | child S3-2 | 680 |
| 9 | R #2 | nothing | 680 |
| 10 | Oak2 #2 | +20 | 700 |
| 11 | A #2 | queue A2 | 700 |
| 12 to 14 | L, R, Oak2 | skipped | 700 |
| 15 | A2 #2 | all at cap: end | 700 |

Seedlings: keep S3-1, drop S3-2.

## Best chain

```mermaid
sequenceDiagram
    participant W as Willow
    participant B as Birch
    participant A as Aspen
    participant A2 as Aspen 2
    participant O as Oak
    participant L as Linden
    W->>O: timer minus 1, fires every season
    B->>O: multiplier 2
    O->>O: fire 1, plus 120
    A->>O: activate through roots
    A->>A2: activate through roots
    O->>O: fire 2, plus 120
    A2->>A: activate back
    A->>A2: activate back
    Note over A,A2: cap 2 stops the loop
    A->>L: activate
    L->>L: child with Rowan
```

## Check

**Must show:**
- Chain of 3+ predictable trees: season 1, Willow + Birch + Aspen + Oak, predicted 120 before placing.
- Birth with slot table: S1-1.
- Death to snag: Birch b3, season 1.
- Cap stopping a loop: season 1 step 12.
- Illegal placement on a snag: season 2.

**Missing words: none.** Every step used only FBW-1 to FBW-14 and the operators of 04.

## Findings for the owner

1. **The Aspen pair is the engine.** Two Aspens in one root network fire every timed tree twice a season. With cap 2, Oak scores 240 a season. The per-tree cap is the main balance knob; cap 1 would halve it.
2. **Linden breeds on every fire,** so it makes 2 children a season and the cap drops one. Breeding may need its own limit per tree, not only per season.
3. **Breeding can make predators.** S2-1 removes living flowering trees. Options: allow it (risk and reward), or a repair rule that `remove` only fits a `deadwood` filter.
4. **Year target.** This pre-seeded board reaches 700 in 3 seasons, so the first guess (60) was far too low; 04 now uses 400 as a start. A real run starts empty and needs the simulator to set targets.
5. **Activation and timers are separate.** Activation does not reset a countdown. Without this rule the Aspen pair would also shift every timer; with it, the player can still predict timers.
