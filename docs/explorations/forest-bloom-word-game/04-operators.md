# 04. Season operators

Plan Task 4. Operators change the board each season. They are not words (project rule: basis and operators are separate) and add no word. Numbers marked *start* are start values for the phase 2 simulator.

## 1. Season order

```mermaid
flowchart TD
    Draw[Draw: refill hand to 3 from draw pool] --> Place[Place 1 tree from hand on an empty cell]
    Place --> Tick[Tick: every timed tree counts down by 1]
    Tick --> Queue[Queue trees at zero, oldest placed first]
    Queue --> Fire[Fire front tree if under its cap]
    Fire -->|activate adds targets to queue end| Fire
    Fire -->|queue empty| Age[Age plus 1 for every tree]
    Age --> Death[Age equals lifespan: tree becomes snag]
    Death --> Seed[Seedlings born this season: keep first N, drop rest]
    Seed --> YearQ{4th season of the year}
    YearQ -->|yes| Keep[Keep picks, then Vitality target check]
    YearQ -->|no| Draw
    Keep --> Draw
```

| Part | Rule |
|---|---|
| Draw pool | The 6 presets plus kept lines (FBG-7). Hand is refilled to 3; seedlings can make it larger |
| Place | Any empty cell. A snag cell is **not empty**: placing there is illegal until the snag is removed |
| Countdown | A timed tree (`every N`) holds a countdown. On placement it is set to its effective N. Tick lowers it by 1; at 0 the tree is queued and the countdown resets to effective N |
| Effective N | N plus all `modify timer` effects on the tree, minimum 1. If effective N drops below the current countdown, the countdown drops to it |
| Fire | Run each `do` step in order on each selected target. A tree fires at most **2 times per season** (*start*, per-tree cap). A queued tree at its cap is skipped |
| Activate | Queues each target that has a timed rule and is under its cap, at the end of the queue. Does not change the target's countdown. Never targets itself. A target with only `always` rules is ignored |
| Roots | Trees joined by a chain of touching trees (8 neighbours). Snags are not trees and do not join a chain |
| always rules | Not fired. Their effect holds while the tree stands: `boost` raises the target's multiplier, `modify` changes the target's effective N |
| Multiplier | A tree's `add` amount is multiplied by 1 plus the sum of boosts on it |
| Order | Queue order and ties use placement order, oldest first |

## 2. Death and snags (FBG-4)

- After the chain, every tree ages by 1. A tree whose age equals its lifespan becomes a **snag**: tags `deadwood`, no rules, it blocks its cell.
- A snag is removed only by `change: remove` (Rowan). Removing frees the cell.
- Snags do not decay on their own (spec, *my call*).

## 3. Breeding (FBG-3)

| Part | Rule |
|---|---|
| Trigger | `change: create child` on a selected partner. Partner = the target the rule picked |
| No partner | If the rule selects no target, nothing happens. No clone |
| Child parts | 6 parts, each taken whole from one parent by a seeded coin: `tags`, `lifespan`, and from each parent's first rule: `when`, `reach`, `select` (filter + pick), `do` |
| Repair | A `when` that does not fit the `do` is replaced by the `do`-parent's `when`: `boost` and `modify` need `always`; `add`, `activate`, `change` need `every`. Like FB's cost-floor repair, it keeps every child valid |
| Mutation | Chance 10% per child (*start*). One random part moves one step in its value list (table below). At the end of a list it moves to the only neighbour; it never leaves the list or invents a word |
| Where it goes | The hand |
| Seedling cap | N = 1 per season (*start*). Seedlings beyond N are dropped, first born kept |
| Name | Parents and generation: "Linden x Rowan, gen 1" |

Mutation value lists (order matters):

| Part | Values in order |
|---|---|
| tags | broadleaf, conifer, flowering |
| lifespan | 4, 6, 8, 10, 12 |
| every | 1, 2, 3, 4 |
| reach | range 1, range 2, range 3, roots |
| pick | 1, 2, all |
| add amount | 5, 10, 20 |
| boost amount | 0.5, 1 |

## 4. Keep picks and year end (FBG-5, FBG-7)

- At the end of each 4th season the player may spend **K = 1** keep pick (*start*) on a seedling type placed this year. That type joins the draw pool for the rest of the run.
- Then the Vitality total is checked against the year target. Below target: the run ends. Targets (*start*, rising): 400, 1000, 2000, 3500 (raised from the first guess after the hand-play in 05).

## 5. Review Focus check

| Case | Decided by |
|---|---|
| Pollinate with no partner | Section 3, no partner: nothing happens |
| Mutation out of range | Section 3, mutation: end of list moves to the only neighbour |
| Seedlings over the cap | Section 3, cap N, first born kept |
| Self-activating loop | Section 1, per-tree cap 2 per season |
| Placing on a snag | Section 1, place: illegal |
