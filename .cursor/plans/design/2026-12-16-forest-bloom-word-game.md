# Forest_Bloom Word Game: Design

**Status:** DRAFT, waiting for owner approval.
**Date:** 2026-12-16
**Supersedes:** `2026-12-16-combolands-to-forest-bloom-mapping.md` (owner: it missed the direction).
**Decision IDs:** FBG-1 to FBG-7 (owner), marked *my call* where Claude decided.

## 1. Intent

The owner likes two things in Combolands: the **5 verbs** (`add`, `boost`, `change`, `activate`, `modify`) and **how the player plays** (one placement per turn from a small hand, chains fire, score must beat a rising target). Forest_Bloom has no game loop yet; its current simulation (water, nutrient, toxin fields, six internal axes) was an experiment toward a game, not the game.

The aim: Forest_Bloom plays like Combolands, but its pieces are **trees built from a small set of basis words**, not hand-written one by one. Variety comes from combining words and from **breeding and mutation on the board**. Trees interact and combo to collect **Vitality**. This is also a test of the logical-space theory: few basis words, many objects, emergent combos.

## 2. Goals, non-goals, anti-goals

| Goals |
|---|
| A complete game loop: hand, place, chain, Vitality, yearly target, loss |
| Trees are genomes of word slots; named trees are presets of slot fills |
| New tree types appear in play through breeding and mutation |
| The basis word set is small and each word passes Needed, Not composite, Visible |
| A headless simulator proves rows run and gives balance numbers |

| Non-goals (this design) |
|---|
| Unity build, art, UI |
| Keeping the current continuous ecology simulation (fields, axes) |
| Shop, heirlooms, council, paint, meta progression |
| Draining health Vitality (option 3), parked as a later experiment |

| Anti-goals (failure even if it works) |
|---|
| A Combolands reskin: trees that are buildings with leaf names, or words copied because Combolands had them |
| A word set that grows per tree, the way Combolands grew to 78 |
| A sixth verb |
| Combos the player cannot read or predict |
| One self-breeding line that wins every run |

## 3. Owner decisions

| ID | Decision |
|---|---|
| FBG-1 | Keep the 5 Combolands verbs and the when / select / do rule shape |
| FBG-2 | Discrete word layer runs the game; the current FB simulation is not kept as the engine |
| FBG-3 | New trees come from breeding on the board, with a seedling cap per season |
| FBG-4 | Trees have a fixed lifespan; on death they become a snag |
| FBG-5 | Vitality is a score that only rises; a rising target each year |
| FBG-6 | Build order: paper word set first, then a fresh small simulator |
| FBG-7 | A bred type joins the draw pool only when the player spends a keep-this-line pick; K picks per year |

## 4. Approaches considered

| Approach | Trade-off | Verdict |
|---|---|---|
| Fork the Combolands simulator | Fastest; drags guilds, paint, council and 56 Combolands words in; reskin risk | Rejected |
| **Paper word set, then fresh small simulator** | Slower start; clean; the word set is earned by trees, not inherited | **Picked (FBG-6)** |
| Straight to Unity | Seen sooner; balance needs thousands of simulated seasons | Rejected |

## 5. Design

### 5.1 Loop

```mermaid
flowchart LR
    Hand[Hand of trees] --> Place[Place 1 tree per season]
    Place --> Chain[Words fire: when, select, do]
    Chain --> Vit[Vitality add]
    Chain --> Breed[Pollinate: child seedling]
    Breed -->|cap per season| Hand
    Chain --> Age[Age plus 1]
    Age -->|lifespan reached| Snag[Snag piece]
    Snag --> Chain
    Vit --> Goal[Year target check]
```

| Element | Rule | Source |
|---|---|---|
| Turn | 1 season; 4 seasons = 1 year | FBG-5; season length *my call* |
| Action | Place 1 tree from hand on an empty cell | FBG-1 |
| Hand | 3 trees; refilled each season from the preset pool; seedlings join the hand | *my call*, Combolands G-2 role, not its value |
| Board | Square grid, about 10 x 10, no terrain at first | *my call*; terrain only if a tree word needs it |
| Chain | Trigger queue with a per-tree cap per season (Combolands G-7 role) | *my call* |
| Goal | Vitality total must reach the year's target at each year end; else the run ends | FBG-5 |

### 5.2 Tree = genome of word slots

A tree is a small fixed set of slots. Each slot holds a basis word (and a number where the word takes one).

| Slot | Holds | Example fills |
|---|---|---|
| Family tag | 1 to 2 tags other filters read | conifer, broadleaf, flowering, deadwood |
| Lifespan | seasons | 4 to 12 |
| Rule (1 or 2 per tree) | when + reach + filter + do | "every 2 seasons, adjacent broadleaf, add Vitality 10 each" |

Named trees (Oak, Willow, ...) are **presets**: fixed slot fills, like FB's founder species today. A preset is data, never code.

### 5.3 Basis word set (built on paper, phase 1)

Start empty. A word enters only when a preset tree or a breeding rule cannot be written without it, and only after it passes the three tests (Needed, Not composite, Visible). Combolands words are a **reference to compare against**, not a source list. Each accepted word gets an ID (FBW-n) and the tree that forced it, the way CL-12 to CL-17 recorded theirs.

Expected first candidates, to be earned, not assumed: when (`placed`, `every`, signal for neighbour placed / grew / died), reach (`adjacent`, `range`, roots = connected), filter (family tag), do (the 5 verbs).

### 5.4 Breeding and mutation (FBG-3)

| Part | Rule | Source |
|---|---|---|
| Trigger | A tree word `change: create` with kind = child of the acting tree and its selected partner (pollinate). No new verb | *my call* |
| Child genome | Each slot from one parent, chosen by seeded rng (FB's whole-group inheritance) | *my call* |
| Mutation | Small chance one slot moves to a neighbouring value (range 2 to 3, adjacent to roots); never invents a word | *my call* |
| Where it goes | The player's hand; placing it costs a turn | *my call* |
| Cap | At most N seedlings per season; extras are lost | FBG-3; N tuned in sim |
| Identity | New slot combination = new named type with lineage (parents, generation) | *my call* |
| Keeping a line | A placed seedling's type is one-off unless the player spends a keep pick; then it joins the draw pool for the rest of the run. K picks per year, tuned in sim | FBG-7 |

### 5.5 Lifespan and snags (FBG-4)

- Age +1 each season; at lifespan the tree `change: transform`s into a **snag** and sends a died signal.
- A snag is a piece with tag deadwood and no rules. Other trees' words can read it or remove it (decompose frees the cell).
- Snags do not decay on their own at first (*my call*); add slow decay only if boards clog in simulation.

### 5.6 Vitality (FBG-5)

- One counter, raised only by `add`. Year targets rise; first curve shaped like Combolands' quota curve, scaled, then tuned in simulation.

## 6. Phases

| Phase | Output | Gate |
|---|---|---|
| 1. Paper | `docs/explorations/forest-bloom-word-game/`: word set with FBW IDs, 5 to 6 preset trees, breeding and lifespan rules, a hand-played 2 to 3 seasons with at least one readable combo and one breeding | Owner approves word set and presets |
| 2. Simulator | `prototypes/forestbloom-sim/` (Node, `node --test`): copies only engine pieces needed from `prototypes/combolands-sim/src` (rng, trigger queue, caps, verb functions); rows = presets; breeding, lifespan; greedy agent; measures (Vitality per year, distinct types born, line dominance) | Owner reviews numbers |
| 3. Balance and Unity | Later, own design | Later |

## 7. Constraints

- Basis-operator separation (project rule): breeding, inheritance and the trigger queue are operators, not words or axes.
- No sacred numbers: slot count, hand size, board size, lifespan range are starting values for the simulator to test.
- Forest_Bloom repo is not touched in phases 1 and 2.
- Mermaid labels: no `()`, `#`, `->` and other banned characters.

## 8. Left to the builder

- Exact slot encoding in the simulator, data format of presets, file split.
- Which Combolands engine functions are worth copying versus rewriting smaller.
- Numbers: keep picks K per year, seedling cap N, mutation chance, year targets, per-tree cap; start values in the simulator, tuned with the owner.

## 9. Risks

| Risk | Guard |
|---|---|
| Self-breeding line dominates | Seedling cap; keep picks K (FBG-7); measure line dominance in phase 2 |
| Word set creeps per tree | Three tests; owner gate per new word |
| Combos unreadable once mutated | Mutation only to neighbouring values; lineage shown |
| Board clogs with snags | Decompose words; optional slow decay |

## Amendment FBG-13 (2026-12-16, after phase 2 results)

| Change | Rule |
|---|---|
| No fire cap (owner) | Replaced by a natural stop (*my call*): a tree answers each caller once per season. An activation from a tree that already called it this season is ignored. Each tree fires at most once by its timer plus once per distinct caller, so every chain ends |
| No seedling cap (owner) | Every child goes to the hand |
| Longer, bigger forest (owner) | 80 seasons (20 years) on a 12 x 12 board, so the forest fills like a Combolands island (about 80 placements) |
| Smarter bot (owner) | Looks 3 seasons ahead per candidate (placement, then 2 seasons with no placement) and picks the best Vitality gain; candidates are legal cells within 2 of a tree or snag, plus a few far cells. A blight that kills scorers shows up inside the horizon |
| Year targets | Kept as a rule; set later from the new curve. Sweeps run with targets off |
| Golden test | The 05 hand-play test keeps fire cap 2 and seedling cap 1 (the rules it was played under) |
