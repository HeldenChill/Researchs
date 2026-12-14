# 00 — P0 Written Backward (Playbook Step 0)

This P0 is **inferred from sources, not Crux's stated design**. It reconstructs what the shipped game must deliver, so later steps have a completeness target (P3) and pre-registered measures (L14). Mechanic IDs `CM-n` and source IDs `S-n` resolve in [01-raw-mechanics.md](01-raw-mechanics.md).

## 1. Intent

| Item | Content |
|---|---|
| Origin intent | A small itch.io prototype, Tiny Towns, by the designer of Terra Nil [S-1]. Terra Nil's signature is a placement that starts a spreading restoration effect |
| Current intent | A roguelike score puzzle: place one building per week so that buildings trigger each other and the score clears a rising quota [CM-1, CM-10, CM-24] |
| Drift | The city fantasy became a shell. Reviews describe the final island as a "stamp collection", not a town [S-1]. The drift looks deliberate: the score puzzle is the product |

## 2. Required mechanics and experiences (`R-n`, completeness target for P3)

| ID | Requirement | Evidence |
|---|---|---|
| R-1 | One placement per week is the only regular move | CM-10, CM-14 |
| R-2 | A placement can start a chain: one building fires others, which fire others | CM-17, CM-24, CM-30 |
| R-3 | Where a building goes decides what it reaches and what reaches it | CM-25 to CM-29, CM-33 |
| R-4 | Score is additive per effect, scaled by Mult, and can be negative | CM-34, CM-35, CM-40 |
| R-5 | Choice is limited: a hand of 3 drawn from 2 guilds plus Neutral | CM-9, CM-41 |
| R-6 | Pressure: a rising quota within a fixed number of weeks, softened by a limited pool of extra weeks | CM-1 to CM-3 |
| R-7 | Run-level tools change the rules of matching and scoring: heirlooms, paints, potions, councillor perks | CM-49 to CM-59 |
| R-8 | Gold competes with score for cells and turns | CM-11, CM-47 |
| R-9 | Loops terminate: no single action may run forever | CM-19 to CM-22 |
| R-10 | A lost run still advances the account (guild XP, unlocks) | CM-7, CM-43, CM-46 |
| R-11 | Difficulty can be raised by rank: higher quota, hazards, penalties | CM-2, CM-61 to CM-63 |
| R-12 | The payoff is shown: score counts up, icons drop onto the counter on big chains | CM-69 |

## 3. Target interestingness (pre-registered)

Measures and thresholds are written now, before any Pass 2 simulation (L14). None is measured in Pass 1.

| Type | Why the game claims it | Measure | Threshold, pre-registered | Detector |
|---|---|---|---|---|
| **I6 chain reaction** (primary) | The whole design rests on one placement setting off a cascade [S-1 section 4] | M6 cascade profile: runs triggered per placement; best cell versus random legal cell | Median best-cell cascade at least 3 times the random-cell median, at mid-run states (milestone 4 to 6) | Event log of runs per week, from a Pass 2 simulator. Not built |
| **I1 affordance shift** (secondary) | Paints and perks change what buildings can see (Ghost Paint, Druid: Nature counts as Sacred) [CM-51, CM-59] | M5: change in the number of buildings that can target a given building, before and after the item | At least 30% of paint or perk uses raise the target count of some building by 2 or more | Pass 2 simulator diff of target sets. Not built |
| **I3 solution diversity** (secondary) | 21 guild pairs, each a different engine [CM-41] | M3: distinct winning engine classes per pair, by strong agents | At least 2 distinct engine classes win in 15 of 21 pairs | Not built; needs agents |
| **I5 strategic depth** (claimed, at risk) | Ranks exist to keep skill paying [CM-61] | Skill gap between a strong and a greedy agent at rank 10 | Win rate gap at least 30 points at rank 10 | Not built. Reviews report the game becomes easy once break-tools are known [S-1 section 8], so this target is likely to fail |

## 4. Viability conditions (L16), separate from targets

| ID | Condition | Check |
|---|---|---|
| V-1 | A week always ends: every chain terminates | Per-building cap bounds runs per week (CM-19): runs per week ≤ 10 × buildings plus Philtre uses. Paper check in P4 |
| V-2 | The player always has a legal move | Hand of 3 with at least one placeable card, or a discard (CM-11). Check: discard is always available |
| V-3 | Score can reach the quota without the run being solved by one tool | Pass 2: quota met by more than one engine class per pair (shares data with I3) |
| V-4 | The island does not fill before the run ends | About 80 weeks on a small island [S-1]; Pass 2: free cells at milestone 10 greater than 0 for typical play |
| V-5 | A week resolves fast enough to read | Pass 2: runs per week bounded; S-10 reports slow turns in edge cases |

## 5. Player loop (Cook skill atom)

```mermaid
flowchart LR
    Look["Read island and hand"] --> Pick["Pick card and cell"]
    Pick --> Sim["Week resolves: chains fire"]
    Sim --> Show["Score counts up, icons drop"]
    Show --> Learn["Player sees which neighbour fired"]
    Learn --> Look
```

Hand action at the payoff moment: **one click to place one building**. Everything after it is watching. The interesting moment is the click whose consequence the player predicted.

What the player sees (L13): the score counter and dropping icons [CM-69]. What the player does not see: the reach of a building before placement [CM-70], the trigger order inside a week [CM-18], the cap state of each building [CM-19]. These gaps are recorded as perceivability risks for P7.

## 6. Progression sketch (L15)

| Restricts | How | Evidence |
|---|---|---|
| Vocabulary | Guild pair per run; guild levels unlock buildings; secret guilds behind quests | CM-41, CM-43 to CM-46 |
| Initial state | Generated island per run; rank hazards | CM-62, CM-66 |
| Actions | Shop locked in early runs; consumable slots; councillors unlock by Neutral level | CM-50, CM-58, CM-64 |
| Goals | Quota rises per milestone; rank raises it further; councillor quests add side goals | CM-1, CM-2, CM-55 |

Full treatment of these elements is in [05-game-layer.md](05-game-layer.md).
