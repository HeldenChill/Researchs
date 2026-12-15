# Combolands Pass 2: chain-slice simulator

Status: **approved by the owner 2026-12-15**; simulator built (`prototypes/combolands-sim/`), results not yet produced. The sample size in section 7 (200 seeds) is a Claude default; the owner agreed to try 10 seeds first, then 25 if a median sits near a threshold.
Inputs: `docs/explorations/combolands-logical-space/` files 00, 01, 03, 04, 08.

## 1. Intent

Pass 1 described Combolands on paper. Two things cannot be settled on paper:

1. **Can a program run the buildings from the CL-5 words alone?** The words passed two stress tests, but the same judge wrote them and graded them. A program cannot fill gaps by guessing.
2. **Where does the depth sit?** File 08 guesses: in chains, which the player cannot see. Only running weeks can show it.

This serves the theory test case, and later the Forest_Bloom mapping (own gate).

## 2. Scope

**Goals**

- All 27 Industrial and Neutral buildings as data rows run by one interpreter.
- Count rows that need more than words and parameters.
- Measure chain share, best-cell versus random-cell cascade (I6), and cap saturation.

**Non-goals**

- Other guilds, paints, perks, heirlooms, potions, councillors, shop, gold spending, rerolls, removes, ranks, hazards, meta progression.
- Quota, win and loss (CQ-2 unknown).
- I1, I3, I5, dominant strategy, player gate. The slice cannot measure them.
- A UI. Output is a text report and JSON.

**Anti-goal:** hand code inside a building that makes the words look sufficient. Any such code must be visible in the report.

## 3. Approaches

| Approach | Gains | Costs | Verdict |
|---|---|---|---|
| A. Buildings as data rows, one interpreter | Tests the word set; chain log comes free | Interpreter first; `modify` is hardest | **Picked by the owner, 2026-12-15** |
| B. One hand-written function per building | Faster, each rule easier to get right | Says nothing about the words | Rejected |
| C. Abstract toy pieces | Cheapest | Results are not about Combolands | Rejected |

Scope "chain slice" was proposed by Claude and accepted by the owner the same day.

## 4. Current and target

```mermaid
flowchart LR
    subgraph Now
        S[Sources] --> P[Paper basis and words] --> G[Gates P5 to P7 pending]
    end
```

```mermaid
flowchart LR
    R[27 building rows] --> I[Interpreter]
    C[Config and switches] --> I
    I --> L[Event log per week]
    A[Placing agents] --> I
    L --> M[Measures]
    M --> O[Report]
```

## 5. Parts

Location `prototypes/combolands-sim/`. Node 24, plain JavaScript modules, no dependencies, `node --test`.

| Part | Does | Depends on |
|---|---|---|
| `words` | The only code for When, Select, Do and Limit words | state |
| `rows` | 27 data rows: name, categories, tier, cap, placement rule, rules | nothing |
| `state` | Grid, pieces, per-piece counters, week, enchantment, seeded RNG | nothing |
| `week` | Order of 03 section 5.1: place, on-create, end-of-week tiers, LIFO queue, caps, enchantment, calendar | words, state |
| `log` | One entry per run: building, kind (base, activate or signal), cause run or none, targets, Mult, score, refused by cap | week |
| `agents` | Random-legal agent and greedy agent | week |
| `measures` | The numbers of section 7 | log |

Rule for rows: a row is plain data. A building the words cannot express gets a named entry in one `custom` file, and the report lists it with the missing idea. The report also lists every distinct parameter kind the rows use.

## 6. Source rules and assumptions

**Building rules:** [deilru buildings guide](https://deilru.com/combolands-buildings-guide/), tier 2, re-downloaded 2026-12-15. Each row carries its rule in our words.

**Common rules to add to file 01**, found on the same page and missing from the log:

- A triggered building runs its effect once. Timed buildings fire without waiting; when-built buildings fire again.
- Many timed buildings also fire at the end of the week they are placed. In this slice, Sawmill does not.
- "Creates on a random tile" prefers an empty tile of the set terrain, else overwrites one. Rocks cannot be overwritten.
- A building does not count itself; a target with two matching categories counts once.

**Unknown rules become switches.** Run every combination and report whether conclusions change.

| Switch | Options |
|---|---|
| CQ-7 when score reads Mult | at that run / at week end |
| CQ-8 queue order | all neighbours pushed then newest first / each neighbour resolved fully before the next |

**Claude's assumptions, not game facts.** All are config values.

| Item | Value |
|---|---|
| Island | 16 × 16; border Ocean; Ground and Sand about half each; Forest 10%, Rocks 10%. Second variant with 5% and 5% |
| Hand | 3 cards, uniform over the 27, no rarity weights, all unlocked |
| Factory "random pack", gold, rerolls, removes | Counted only, never spent |
| Run length | 80 weeks, no quota |

## 7. Measures and pre-registered thresholds

Written before any run. Do not edit after seeing results.

| Measure | Definition | Threshold |
|---|---|---|
| Rows outside the words | Count of `custom` entries | 0 means the word set ran closed on this slice |
| Parameter kinds | Distinct parameter names across rows | Report only |
| **Chain share** | `1 − predicted / actual` week score. Predicted: each due or newly placed building runs once, using `targets` and `Mult` of the layout at week start. Weeks with actual score 0 or less are skipped and counted in the report | Median ≥ 30% at weeks 25 to 48 (owner kept 30%, 2026-12-15). See split below |
| **Chain share split** | Every run is **base** (due this week or just placed: the one run the prediction expects) or **chain**. A chain run is **activate** (another building made it run: Sawmill, Outpost, Conduit, Way Station, Post Office) or **signal** (it reacted to an event: a Resource created or removed, a building created or removed). Score of each kind ÷ actual week score. Rest = **other** (base runs that scored differently because the layout changed mid-week) | Claim "depth sits in chains" only if the **activate** share alone has median ≥ 30%. If only total passes, report "mostly signal reactions, not chains" |
| **I6 cascade** | Runs in the week after placement. Best cell = card and cell with highest week score (tie: seeded random pick, since many cells score 0); compared with a random legal cell on the same state and seed | Median best ≥ 3 × median random (04). Median random taken as at least 1 |
| Branching ratio m | Runs caused by runs ÷ all runs, per week | 04 says 0.7 to 1.2. With this definition m cannot exceed 1, so only the lower bound applies (correction, recorded before any run) |
| Cap saturation | Share of runnable buildings that hit their cap | Fail if ≥ 50% in weeks 57 to 80 |
| Runs per week, free cells | V-5, V-4 | Report only |

**Sampling:** 200 seeds per switch combination and island variant; if a full report takes over about an hour, drop to 50 and say so in the report. States for chain share and I6 come from layouts grown by the greedy agent; the same report repeats them for random-grown layouts.

**Termination (V-1):** hard stop at 100 000 runs in a week counts as a failure.

## 8. Testing

- One test per word, on a tiny hand-built grid.
- One test per building row, expected value worked from the source rule.
- Order tests: tiers, LIFO, cap refusal, fresh cap after rebuild.
- Same seed gives same log.

## 9. Limits of the result

- Industrial and Neutral have few scoring buildings and no Marketplace-style hub. Chain numbers describe **this slice**, not Combolands.
- Source is a guide, not the game. Nothing is checked against a running build.
- Greedy "best cell" looks one week ahead; a player who plans chains may do better.

## 10. Left to the builder

File layout inside each part, row syntax, report format, run speed tactics.
