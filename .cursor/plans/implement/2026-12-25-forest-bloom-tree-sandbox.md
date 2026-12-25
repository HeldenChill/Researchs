# Tree sandbox Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans, inline, no subagents. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Find which 14 drawn trees answer a planting most often without breaking score, by bot games in three stages.

**Architecture:** One script swaps candidate trees into the draw pool of the unchanged simulator and records per game how many plantings start a chain. `balance.mjs` gains one optional argument so the script can build the game itself.

**Tech Stack:** Node 24, `node:test`, no dependencies.

**Spec:** `.cursor/plans/design/2026-12-25-forest-bloom-tree-sandbox.md` (sentences of the 8 new trees, limits, ranking, game counts).

```mermaid
flowchart LR
  subgraph today
    A[playJob] --> B[newGame]
  end
  subgraph after
    C[sandbox.mjs] --> D[playJob with its own maker]
    D --> E[newGame, then swaps and a planting watch]
    D --> F[evidence sandbox.jsonl]
  end
```

## Global Constraints

- Paths below are in `prototypes/forestbloom-sim/experiments/tree-groups/`. No file in `prototypes/forestbloom-sim/src/` changes.
- A swap takes the same index in the pool. 14 trees. Every group keeps 2 or more.
- CPU: every node run through `prototypes/keycap-flat/capped.ps1` (45% of one logical processor), one node process at a time.
- Limits: score × 0.8 to × 3 of today (geometric mean per seed pair), no game cut by the CPU limit, median share of one drawn tree at most half, each new tree acts in at least half of the games. For farmer and for network, each alone.
- Rank: share of plantings that start a chain, then chains of 3+ steps per game.
- No commit unless the owner asks.

## Review Focus

- A planting answered by two trees counts once, and year-end chains never count.
- A bot that plays on a copy of the game (scorer) must not move the planting count.
- A game with no planting or no score must not give a result that is not a number.
- A stopped run resumes without playing or writing a game twice.
- Bred children of new trees must not stop the engine.

---

### Task 1: The new trees, the swap and the planting watch

**Files:** Create `sandbox.mjs`, `sandbox.test.mjs`. Modify `balance.mjs` (`playJob`).

**Interfaces, produced:**

- `playJob(job, pacer, seen, make = newGame)`: `make(job)` returns the state.
- `NEW_TREES`: object name to genome, tags from `groupOf`.
- `setKey(swaps)`: `swaps` is `[[slotName, newName]]`, key is `slot:new` sorted and joined by `+`, `''` for today.
- `groupsOk(swaps)`: boolean.
- `sandboxGame(job)`: `newGame` for set `groups`, pool swapped by `job.swaps`, plus the watch.
- `watchPlantings(state)`: returns `marks`, the chain log length at each new `answered` set.
- `countAnswered(log, marks)`: segments between marks that hold an act of origin `player`.

- [x] **Step 1: Tests.** Hand boards, mutation off.

| Test | Board and act | Assert |
|---|---|---|
| groups of the new trees | `NEW_TREES` | broadleaf, flowering, pioneer, flowering, broadleaf, conifer, pioneer, conifer in the spec's order |
| swap keeps the place | swap Cypress for Fern | same pool names except that index, `groupsOk` true |
| a group may not fall to 1 | two Broadleaf swapped for Fern and Mangrove | `groupsOk` false |
| Maple on planting | plant Oak beside it | Vitality 30 |
| Planting breeder | Oak beside it, plant Yew beside it | 1 born |
| Planting waker | Yew beside it, plant Oak beside it | Yew and the waker acted |
| Fern | neighbor dies of age, another stands | births 1 |
| Mushroom | dead tree beside it, season end | Vitality 10 |
| Coffin Tree | Oak of age 11 beside it dies | Vitality 120 |
| Mangrove | the same death, Yew beside it | soil 1 on the Yew cell |
| Century Tree | age 11, and age 10 | Vitality 330, and 0 |
| watch | Aspen twice beside one planting, one planting far away, season end | 1 of 2 answered |
| watch with a copy | `cloneState` then plant on the copy | marks unchanged |

- [x] **Step 2: Run, see them fail** (`sandbox.mjs` not found).

Run: `capped.ps1 -script "--test --test-isolation=none --import ../../paced.mjs sandbox.test.mjs" -dir <tree-groups> -log <file>`

- [x] **Step 3: Write the code. Run, all pass.** Then run `balance.test.mjs` the same way: its saved games must not change.

### Task 2: Play, stages and verdict

**Interfaces, produced:**

- A row: `{ set, swaps, bot, seed, vitality, stopped, plantings, answered, chains, made, acted, topSort }`. `set` is `setKey`, `acted` lists the new trees that acted.
- `limits(rows, set, bot)`: list of `{ name, ok, value }` for score, cut, share, acts, against today's rows on the same bot and seeds.
- `gain(rows, set, bot)`: `{ mean, low, high }` of the answered share against today, paired by seed, 95%.
- `singles()`: 112 swaps lists. `combos(rows)`: at most 80. `finalists(rows)`: at most 3.
- `node sandbox.mjs 1 | 2 | 3 | report`. Evidence: `evidence/sandbox.jsonl`.

Stage 2 takes the two best passing places of each new tree, then the ten best of those, then every pair and triple with different places and different new trees, group rule kept, highest sum of single gains first, at most 80.

Stage 3 takes the three passing sets with the highest answered share and plays them and today on farmer and network seeds 101 to 200 and scorer 101 to 108. A set wins when farmer and network both pass the limits and `low` is above 0.

- [x] **Step 1: Tests** on made-up rows: each limit fails alone and passes at its edge, a 0 score pair counts as equal, `singles()` has 112 different sets, `combos` never repeats a place or a new tree and stays at most 80, `finalists` skips failing sets.
- [x] **Step 2: See them fail. Step 3: write the code, see them pass.**

### Task 3: Run and report

- [x] Stage 1 in the background, then 2, then 3. After each stage report games played, games cut and the highest second of CPU.
- [x] Count rows per set and bot from the file before reading results.
- [x] Open the highest game of each winner before naming a cause for its score.
- [x] Write the results into `REPORT.md` and the session memory. State what was not measured.
