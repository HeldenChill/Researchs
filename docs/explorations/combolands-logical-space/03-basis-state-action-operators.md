# 03 — Basis, State, Action, Operators, Boundary (Playbook Steps 2 to 6)

Built from [01-raw-mechanics.md](01-raw-mechanics.md) (`CM-n`) and [00-p0-and-intent.md](00-p0-and-intent.md) (`R-n`, `V-n`). Every row is a paper reconstruction, not runtime-verified. Open facts are `CQ-n`, collected in section 7.

## 1. Resolution (Step 2, L4)

**Chosen resolution: the building, described by three fields.** A building type is one configuration row over three vocabulary fields:

| Field | Values | Source |
|---|---|---|
| `trigger` | on-create; every N weeks; on event (another fires, reroll, gold, removal); passive; on being triggered | CM-24 |
| `reach` | shape (adjacent 8, range N, orthogonal-only, direction, track-extended, global) plus a category filter | CM-25 to CM-29, CM-33 |
| `effect` | add score per match; add Mult; transform; create or remove; trigger others; give gold, reroll or remove | CM-30 |

Plus per-type parameters: categories carried, priority tier, weekly cap, duplicate-range limit.

| Rejected resolution | Why |
|---|---|
| Finer: per-effect script or per-cell physics | The player reasons in "this building fires that one". Finer detail is not perceived (L4 stopping rule 2) and would turn 132 buildings into hundreds of parameters |
| Coarser: guild as the unit | A guild is a pool of buildings, not a behaviour. Two buildings of one guild chain with each other; a guild cannot be placed |

So 132 buildings are **content rows**, not 132 basis elements (L2: a content item is a configuration row over the vocabulary).

## 2. Vocabulary (static, read by operators)

| Entry | Class | Notes |
|---|---|---|
| Building type table: trigger, reach, effect, categories, tier, cap, duplicate range | Vocabulary, config | CM-18, CM-19, CM-24 to CM-31 |
| Category set (Nature, Sacred, Residence, Stall, Ore, Ship …) | Vocabulary | CM-29. The match rule "searcher filter contains target category" is an operator, not a category |
| Terrain types: land, water, rock, forest, flower, berry, wall, rail, plot | Vocabulary | CM-66 |
| Guild membership of each type | Vocabulary, used only by the draw | CM-41, CM-42 |
| Heirloom, paint, potion, councillor perk tables | Vocabulary | CM-49 to CM-59 |
| Quota schedule, weeks per milestone, rank modifiers | Level and run config | CM-1, CM-2, CM-61 to CM-63 |

## 3. State 𝒮 (Step 3: what a save file must hold)

### 3.1 Inside a run

| ID | Variable | Type | Source |
|---|---|---|---|
| X-1 | Terrain per cell | enum per cell | CM-66, CM-67 |
| X-2 | Building per cell (type or empty) | enum per cell | CM-10 |
| X-3 | Paint mark per building (none, ghost target category, rainbow) | enum per building | CM-51 |
| X-4 | Upgrade flags per building | set per building | CM-49 |
| X-5 | Per-building counters: weeks until next timed trigger; growth or transform timer | int per building | CM-24, CM-32 |
| X-6 | Per-building runs used this week | int 0 to cap, per building | CM-19, CM-20. Reset each week |
| X-7 | Population score, current milestone | int, may be negative | CM-34, CM-40 |
| X-8 | Gold | int ≥ 0 | CM-47 |
| X-9 | Week index in milestone, milestone index | ints | CM-1 |
| X-10 | Extra-week pool remaining | int | CM-3 |
| X-11 | Item stocks: rerolls, removes, consumables in slots | ints, list ≤ slots | CM-12, CM-50, CM-53 |
| X-12 | Heirlooms held | list ≤ slots | CM-49 |
| X-13 | Votes per councillor; active quest | ints; quest id | CM-55 to CM-57 |
| X-14 | Current hand | 3 building types | CM-9 |
| X-15 | Draw pool state and RNG seed | pool, seed | CM-9, CM-18 random order |
| X-16 | Enchantment multiplier | real ≥ 1 | CM-39 |
| X-17 | Shop offer | list | CM-48 |

### 3.2 Across runs (meta state)

| ID | Variable | Source |
|---|---|---|
| X-18 | Guild levels and XP, Neutral level | CM-7, CM-43 |
| X-19 | Unlocked guilds, buildings, heirlooms, councillors, shop | CM-46, CM-58, CM-64 |
| X-20 | Lifetime counters used by unlocks (gold earned, buildings built, heirlooms equipped, consumables used, runs) | CM-46 |
| X-21 | Highest rank cleared per guild pair | CM-61, CM-65 |

### 3.3 Derived, never stored

| Value | Derived from |
|---|---|
| Mult of a building | 1 + sum of Mult sources reaching it now (walls enclosing, councillor votes, neighbours) |
| Effective categories of a building | Type categories, paint (X-3), perks from votes (X-13: Druid, Ranger), heirlooms |
| Who can trigger whom (trigger graph) | X-1 to X-4, reach and effective categories |
| Wall enclosure | Wall cells in X-2 |
| Milestone Score | X-9, early weeks, quest result (CM-8) |
| Quota of the current milestone | Milestone index, rank |

### 3.4 Observation 𝒴 (read only)

Score counter and count-up, dropping icons on big chains, tooltips, Compendium, end-of-run island snapshots [CM-69 to CM-71]. Not shown: reach preview, trigger order, cap state, the trigger graph.

## 4. Action 𝒜 (Step 4)

### 4.1 In-run actions

| ID | Action | Domain | Cost | Source |
|---|---|---|---|---|
| A-1 | Place a card from the hand on a free legal cell | 3 cards × free cells | Ends the week | CM-10, CM-14 |
| A-2 | Discard the hand for gold | | Ends the week? CQ-4 | CM-11 |
| A-3 | Reroll the hand | | 1 reroll | CM-12 |
| A-4 | Remove a building or tile | any cell with a remove | 1 remove, or 5 gold for a hazard | CM-53 |
| A-5 | Use a consumable: paint a building, potion, blueprint | slot × target | Item; does not end the week | CM-15, CM-21, CM-51, CM-52 |
| A-6 | Buy in the shop, refresh the shop | between milestones | Gold | CM-48 |
| A-7 | Pick 1 of 3 councillor quests, reroll quests | before a milestone | Free once, then gold | CM-55, CM-60 |
| A-8 | Manual trigger (Martial) | owned building | Per its rule; detail unverified, CQ-5 | S-1 |
| A-9 | Pay a bribe to finish a milestone (Spymaster vote 4) | | Gold, amount unknown | CM-59 |

### 4.2 Meta-actions (change configuration, not state)

| ID | Meta-action | When |
|---|---|---|
| MA-1 | Choose guild pair | Run start |
| MA-2 | Choose rank | Run start |
| MA-3 | Equip heirloom loadout (if offered at run start) | Run start; CQ-6 |

Rule-editing actions (Step 4 category): **A-5 paint is one.** Ghost and Rainbow paint change which categories a building matches, so they edit the data a fixed matcher reads. See section 5.2.

Empty-action check: the defining moment (place one building) has full UI. Reach preview is missing (CM-70), a perceivability gap, not an empty action.

## 5. Operators 𝒪 (Step 5)

### 5.1 One week

| Order | Operator | Reads | Writes | Source |
|---|---|---|---|---|
| 1 | `applyAction` | A-1 to A-5, X-14 | X-2, X-3, X-8, X-11 | CM-10 to CM-15 |
| 2 | `resolveOnCreate` for buildings placed this week | X-2, vocabulary | trigger queue | CM-16 |
| 3 | `resolveHeirlooms` | X-12 | trigger queue, X-7, X-8 | CM-16 |
| 4 | `resolveEndOfWeek`: due buildings enqueued by tier, random order inside a tier | X-5, tier table, X-15 seed | trigger queue | CM-18 |
| 5 | `run(b)` repeated while the queue is not empty, last-in first-out | X-6 cap, derived reach and categories | X-7 via `score`, X-8, X-2 via create or remove or transform, queue via `triggerOthers`, X-6 | CM-17, CM-19, CM-20, CM-30 |
| 5a | `match(b, t)`: target t is in reach of b and an effective category of t is in b's filter | X-1 to X-4, X-13 perks | none (pure) | CM-29, CM-51 |
| 5b | `score(b)` = round(sum of effect values × Mult(b)) | derived Mult | X-7 | CM-34, CM-35 |
| 5c | `capCheck(b)`: refuse if X-6(b) = cap; count only positive-value runs | X-6 | X-6 | CM-19, CM-20 |
| 6 | `enchant`: week total × enchantment, then enchantment −0.1, floor 1 | X-16 | X-7, X-16 | CM-39 |
| 7 | `advanceCalendar`: week +1; timers −1; X-6 reset to 0 | X-5, X-9 | X-5, X-6, X-9 | CM-14 |
| 8 | `milestoneCheck` at week 8 or quota met early | X-7, X-9, X-10, quota | X-9, X-10, X-8 bonus, run end | CM-1 to CM-4 |
| 9 | `drawHand` | X-15, guild pool | X-14 | CM-9 |

```mermaid
sequenceDiagram
    participant P as Player
    participant W as Week
    participant Q as TriggerQueue
    participant B as Building
    P->>W: place card on cell
    W->>Q: on-create of new building
    W->>Q: heirlooms
    W->>Q: due buildings by tier
    loop until queue empty
        Q->>B: run newest entry
        B->>B: cap check and match targets
        B->>W: score times Mult
        B->>Q: push triggered neighbours
    end
    W->>W: enchant, advance calendar, reset caps
    W->>P: new hand, score shown
```

### 5.2 Two-level operator: paint and perks

Matching is a **fixed interpreter** (`match`) reading **variable rule data**: effective categories. Paint (X-3), councillor perks (X-13) and some heirlooms (X-12) write that data. This is the playbook's two-level operator case (Step 5): the space and operator split stays at the interpreter level. Paint is not a basis axis; it is state (which building is painted) consumed by a fixed operator.

### 5.3 Interaction terms and propagation loops

| Term | Why nonlinear | Loop it closes |
|---|---|---|
| `score × Mult` | Product of two quantities fed by different buildings | Wall layout times chain count |
| `triggerOthers` inside `run` | Output of one run is the input of the next | B fires C fires B until caps: the cascade (I6) |
| create or remove inside `run` | Changes X-2, which changes future `match` | Forester creates forest, Woodcutter removes it, removal triggers fire, Forester refills |
| transform | Changes a building's type and so its reach and categories | Fountain to House to Residence, then Town Hall links |
| gold from `run` feeding A-6 | Score engine buys rule-editing items | Run loop to week loop, see L19 in [05-game-layer.md](05-game-layer.md) |

Hand-written versus emergent (L6): one pair "Marketplace triggers Stall" is a written rule. The cascade length on a given island is not written anywhere; it depends on the layout grown over many weeks. That is the emergent claim, untested until Pass 2.

### 5.4 Two time scales

Week (discrete turn) wraps the trigger queue (an inner fixpoint loop bounded by caps). Milestone wraps 8 weeks. Run wraps 10 milestones. Meta wraps runs.

## 6. Boundary Ω (Step 6)

| Kind | Condition | Source |
|---|---|---|
| Win | All 10 milestones met | CM-5 |
| Loss | Week 8 passed below quota and X-10 = 0 | CM-3, CM-5 |
| Milestone end | Quota met (early end) or week limit | CM-4 |
| Safety | Per-building weekly cap bounds the inner loop; Philtre runs are bounded by item stock | CM-19, CM-21 |
| Safety, unclear | Delete and rebuild resets a cap; build outside area (unconfirmed) | CM-22, CM-68 |
| Endless | Continues after the win; no end condition found | CM-6 |

## 7. Category check (Step 5, anti case-study rule)

| Item | Classified as | Reason |
|---|---|---|
| Paint mark on a building | State (X-3) | Changes during a run, must be saved |
| Paint item in a slot | State (X-11) | Stock |
| What paint does | Operator data read by `match` | Ghost and Rainbow are rows in the paint table |
| Category or tag | Vocabulary | Static per type; effective categories are derived |
| Match rule | Operator (`match`) | A function, not a coordinate |
| Mult | Derived | Recomputed from sources each run; never saved |
| Enchantment multiplier | State (X-16) | Has its own weekly decay |
| Weekly cap | Parameter (per type) | The count used is state X-6 |
| Guild | Vocabulary plus meta-action MA-1 | Not a state axis; selects the draw pool |
| Heirloom | Vocabulary row; held list is state X-12 | |
| Councillor perk | Vocabulary row; votes are state X-13 | |
| Trigger graph | Derived | Recomputed from layout |

## 8. Open questions

| ID | Question |
|---|---|
| CQ-1 | Does 152 (wiki) versus 132 (draws) count hazards, resources and transformed forms? |
| CQ-2 | Quota formula per milestone and rank |
| CQ-3 | Initial reroll and remove stock |
| CQ-4 | Does discarding the hand end the week? |
| CQ-5 | Exact Martial manual trigger rule |
| CQ-6 | Is there a pre-run heirloom loadout (S-5 mentions "heirlooms equipped")? |
| CQ-7 | Inside one run, does `score` use the Mult at that instant or at week end? |
| CQ-8 | Is the trigger queue strictly LIFO for breadth (all neighbours pushed, newest first) or depth-first per neighbour? |
