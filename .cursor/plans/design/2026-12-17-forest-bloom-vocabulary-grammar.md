# Forest_Bloom vocabulary and sentence grammar — design

Date: 2026-12-17. Status: approved by owner 2026-12-17. Approach B (typed sentence grammar) picked by owner.
Replaces as the vocabulary authority: `docs/explorations/forest-bloom-word-game/02-word-set.md` (14 words), `06-word-expansion-1.md` (FBW-15 to 17), the trigger words of `09-reaction-presets.md` and the "22 words" list in the explainer.

## 1. Intent

Owner rule (2026-12-17): **every behaviour is a visible word**, including world rules and player actions. Before a new word enters, check whether existing basis words can build it; only words that cannot be built enter. The **grammar** (how sentences resolve) is a set of fixed laws, hidden from the player, documented here. Build the vocabulary with a strict, clean structure before any further sim or tuning change.

- Goal: one sentence shape for tree, world and player; every word in exactly one slot; every sim behaviour traceable to a sentence; laws listed once.
- Non-goals: new mechanics, tuning, balance, phrases (named combinations, approach C) before playtest.
- Anti-goals: a behaviour in code with no sentence; a word that can be built from others; a law disguised as a word or a word hidden as a law; changing current sim results while restructuring.

## 2. Approaches considered

| Approach | Trade-off | Decision |
|---|---|---|
| A. Flat word list (extend doc 02) | Small change; no structure, composite words slip in, player actions have no place | rejected |
| **B. Typed sentence grammar** | Strict slots, code can validate; more upfront work, world sentences must reproduce current results | **picked** |
| C. B plus named phrases (for example `sacrifice`) | Readable; second list to sync | deferred until playtest |

## 3. Sentence shape

Every rule of every actor is one sentence with these slots, in this order. Empty slots take the default.

```mermaid
flowchart LR
  AC[ACTOR] --> WH[WHEN] --> IF[CONDITION] --> RE[REACH] --> KI[KIND] --> FI[FILTER] --> SE[SELECT] --> DO[DO steps]
  DO --> AM[AMOUNT]
  DO --> TO[TO]
```

| Slot | Question it answers | Default |
|---|---|---|
| ACTOR | who owns the sentence | (required) |
| WHEN | when does it fire | (required) |
| CONDITION | does it fire now (gate on a counter) | always true |
| REACH | where does it look | range 1 |
| KIND | what kind of thing is a target | trees |
| FILTER | which of those things | all |
| SELECT | how many, chosen how | all |
| DO | what happens to each target, steps in order | (required) |
| AMOUNT | how much (add, boost, modify) | step's number |
| TO | which counter or place receives it | Vitality (add), board (create) |

Actors (slot values, shown as an icon on the sentence card): **tree** (sentences in a genome), **world** (fixed sentences of the forest, same for every game), **player** (actions).

## 4. Words

Rule for counting: a **word** is a slot operator or a verb setting. **Values** (numbers, tag names, event names, counters, places, kinds) are not words, same as tag values in doc 02.

Status column: kept = unchanged from 02/06/09; widened = same word, more values; new = enters now; merged = removed as basis word because other words build it.

### WHEN

| ID | Word | Meaning | Status |
|---|---|---|---|
| FBW-6 | every N | fires once each N seasons, at season end | kept |
| FBW-7 | always | an aura: holds while the source lives, never fires as an event | kept |
| FBW-18 | on E | fires when event E happens in reach. Events: `planted`, `death`, `remove`, `activate`, `birth`, `choose` | widened: `choose` added (player picks), `neighbor planted` renamed `planted` and now emitted by any arrival on the board |

### CONDITION

| ID | Word | Meaning | Status |
|---|---|---|---|
| FBW-19 | reaches C L [not] | gate: the sentence (or a target, when written on the target) passes only if counter C is at least L; `not` flips it. L can be a number or a read value | new. Absorbs FBW-16 `mature M` (= `self age reaches M`) and the hidden breedAge, cooldown, lifespan death and old-age checks |

### REACH

| ID | Word | Meaning | Status |
|---|---|---|---|
| FBW-8 | range r | cells within Chebyshev distance r. Values 0 (self cell), 1, 2, 3, all | widened: 0 and all |
| FBW-9 | roots | living trees joined to the source by touching living trees | kept |
| FBW-20 | in P | things in place P. Places: `board`, `hand`, `store`, `pool` | new: cards and seeds live off the board |
| FBW-21 | event | the source and the affected thing of the event that fired this sentence | new: needed so a birth can charge both parents |

### KIND

| ID | Word | Meaning | Status |
|---|---|---|---|
| FBW-22 | of K | targets are of kind K: `trees`, `snags`, `cells`, `cards` (a seed is a card in the store) | new: replaces the hidden rule "a deadwood filter matches snags only" |

### FILTER

| ID | Word | Meaning | Status |
|---|---|---|---|
| FBW-10 | tags T | keeps targets with any of tags T. Value `mine` = the source's own tags | widened: `mine` (blight spread) |

### SELECT

| ID | Word | Meaning | Status |
|---|---|---|---|
| FBW-11 | pick N by W | keeps N targets chosen by W: `random`, `oldest`, `player` | widened: `by` makes the hidden choosers visible (random pick, oldest-first forced breed, the player's choice) |

### DO verbs and settings

| ID | Word | Meaning | Status |
|---|---|---|---|
| FBW-1 | add | adds AMOUNT to counter TO of each target (Vitality by default, scaled by the source's multiplier) | kept |
| FBW-2 | boost | aura: adds AMOUNT to the target's multiplier | kept |
| FBW-3 | change | changes what a target is; needs one setting below | kept |
| FBW-13 | remove (change) | target leaves: a tree becomes a snag, a snag or card disappears | kept |
| FBW-12 | create child (change) | a new card bred from source and target, sent TO a place | kept |
| FBW-23 | create copy (change) | a new card copied from the target card, sent TO a place | new: `create child` cannot copy one card (it mixes two and may mutate) |
| FBW-4 | activate | target fires its `every` rules now and its `on activate` rules | kept |
| FBW-5 | modify | aura or step: changes a setting of the target | kept |
| FBW-14 | timer (modify) | target's `every N` changes by AMOUNT (minimum 1) | kept |
| FBW-24 | tags (modify) | target gains tags AMOUNT (values or `mine`) | new: blight is a tag that must be put on a snag |

### AMOUNT and TO

| ID | Word | Meaning | Status |
|---|---|---|---|
| FBW-15 | read V × k | amount is value V times k. V: any counter of the target or source, `seeds` (store size), `placements` | widened from `target age` |
| FBW-17 | to C | the counter or place that receives the step. Counters: `vitality`, `soil`, `energy`, `age`, `lifespan`, `cooldown`, `placements`. Places: as `in` | widened from `to soil` |

### Count

23 words (5 verbs; 3 when; 1 condition; 4 reach; 1 kind; 1 filter; 1 select; 3 change settings: remove, create child, create copy; 2 modify settings; 2 amount/to). Merged out: FBW-16 `mature`. Rejected as words, now values: `neighbor planted` (event value), `deadwood` (tag value, and kind `snags`).

Composite checks done (built from basis, no new word): `plant` = `create copy to board` + `remove` the card; `draw` = `create copy` from `in pool` to hand; `sacrifice` = `remove` seed + `add 1 to energy`; `mature M` = `reaches age M`; snag rot = `add 1 to age` on snags + `reaches age N: remove`; soil bonus = `always, range 0: boost read soil × 0.25`; self-reach = `range 0`.

## 5. Sentences

Sentences describe the current multi-placement mode (births to store). Format: `ACTOR | WHEN | CONDITION | REACH | KIND | FILTER | SELECT | DO`.

### Trees (reaction preset set, doc 09)

| Tree | Sentence |
|---|---|
| Oak | tree, every 2, —, range 1, trees, tags broadleaf, all, add 10 |
| Birch | tree, always, —, range 1, trees, —, all, boost 0.5 |
| Aspen | tree, on planted, —, roots, trees, —, all, activate |
| Linden | tree, every 2, —, range 1, trees, —, pick 1 by oldest, create child to store; add −1 to lifespan (event) |
| Rowan | tree, on death, —, range 1, snags, —, all, remove; add 20 |
| Willow | tree, always, —, range 1, trees, —, all, modify timer −1 |
| Strangler Fig | tree, every 2, —, range 1, trees, tags broadleaf, pick 1 by random, remove; add read age × 10 |
| Yew | tree, every 1, self reaches age 4, range 2, trees, —, all, add 15 |
| Alder | tree, every 2, —, range 1, cells, —, all, add 1 to soil |
| Elder | tree, on remove, —, range 1, trees, —, all, activate |
| Hawthorn | tree, on activate, —, range 1, trees, —, all, add 5 |

Linden's lifespan cost moves to world sentence W7 (see below) so the tree sentence stays one effect; trace must match current numbers.

### World (fixed, every game)

| ID | Sentence | Replaces hidden code |
|---|---|---|
| W1 | world, every 1, —, in board, trees, —, all, add 1 to age | `t.age++` |
| W2 | world, every 1, target reaches age read lifespan × lifeScale, in board, trees, —, all, remove | lifespan death |
| W3 | world, on death, target not reaches age read lifespan − 2, event, snags, —, all, modify tags blight + mine | clean or blight snag |
| W4 | world, every 1, —, in board, snags, tags blight, all, then range 1, trees, tags mine: remove; modify tags blight + mine | blight spread (two-step: see open item O1) |
| W5 | world, always, —, in board, trees, —, all, boost read soil × soilBonus | soil multiplier |
| W6 | world, every 1, self reaches age breedAge and cooldown not reaches 1, in board, trees, —, pick 1 by oldest of range 1 trees that pass the same condition, create child to store; add breedCooldown to cooldown (event) | board breeding |
| W7 | world, on birth, —, event, trees, —, all, add −1 to lifespan; add breedCooldown to cooldown (only for births made by a tree sentence) | forced breed cost and cooldown start (see O2) |
| W8 | world, every 1, —, in board, trees, —, all, add −1 to cooldown | cooldown tick |
| W9 | world, every 1, —, in store, cards, —, all, add 1 to age | seed availability |
| W10 | world, every 1, —, in hand, cards, —, all, remove | unused pool cards discarded |
| W11 | world, every 1, —, in pool, cards, —, pick handSize by random, create copy to hand | fresh hand |
| W12 | world, every 1, —, range 0, —, —, —, add −read energy to energy; add −read placements to placements | season resets |
| W13 | world, every 1, —, in board, snags, —, all, add 1 to age; target reaches age snagRot: remove | snag rot (off when snagRot is Infinity) |

### Player

| ID | Sentence |
|---|---|
| P1 plant | player, on choose, energy reaches read placements, in hand or in store, cards, store cards need age reaches 1, pick 1 by player, create copy to board at a chosen empty cell; remove; add −read placements to energy; add 1 to placements |
| P2 sacrifice | player, on choose, target reaches age 1, in store, cards, —, pick N by player, remove; add energyYield to energy |
| P3 end season | player, on choose, —, —, —, —, —, (no step: the law L1 starts the season end) |

## 6. Grammar laws (hidden, fixed, documented)

| ID | Law |
|---|---|
| L1 | Season = play phase (player sentences, each placement a chain) then season end (world and tree `every` sentences, then deaths, then breeding, then the end chain). Player choosing P3 starts season end. |
| L2 | Chains resolve in waves: collect all fires against an unchanged board, then apply. |
| L3 | Apply order inside a wave: add, boost, modify, activate, create child, remove (helpful first, removal last). |
| L4 | Locked targets: a step whose target changed or left during the wave fizzles. |
| L5 | Once per event: a listener answers each (event type, source, affected) once per chain scope. Scope = one placement chain, or the season-end run (E1). |
| L6 | A tree never hears its own `planted`. |
| L7 | Wave cap 200 per chain. |
| L8 | Multiplier = 1 + boosts + soil term; it scales only `add` to Vitality. |
| L9 | `every N` countdown clamps to the current N; minimum N is 1. |
| L10 | `create child` mixing: each slot from one parent, repair for aura verbs, one-step mutation with mutationChance. |
| L11 | Breeding pairs per season: each tree at most once; pairs ordered by age sum, then lower order. |
| L12 | A rejected player sentence changes nothing. |

## 7. Explainer

Update `docs/explorations/forest-bloom-word-game/ForestBloom-Word-Game-Explainer.html` from its source `prototypes/forestbloom-explainer/page.html`, still SVG, with Motion Canvas animation where a word needs motion (owner: "using animation to explain each word if need"):

- New section "Sentence shape": the slot strip of section 3, one example per actor.
- One card per word (23): word, slot colour, meaning, one sentence that uses it, old/new status badge. Animate the words whose meaning is motion: `every`, `on`, `reaches`, `range`, `roots`, `in`, `event`, `pick by`, `activate`, `remove`, `create child`, `create copy`, `modify timer`, `modify tags`, `read`, `to`. Static card for the rest (`always`, `boost`, `add`, `change`, `of`, `tags`, `modify` frame).
- World and player sentence tables (section 5) as cards with actor icon.
- Laws section collapsed by default, plain list.
- Keep per-verb colours and bright outlines (owner feedback memory).

## 8. Build order (proposal)

1. Paper: this vocabulary as doc 12 (`12-vocabulary-grammar.md`), docs 02, 06, 09 marked superseded for vocabulary. Owner gate.
2. Explainer update (section 7).
3. Code, strict mode: `src/vocab.js` schema + validator for tree genomes, world and player sentences as data; every existing test stays green and all expected values unchanged.
4. Later gate: engine runs world sentences from data instead of hand code, golden tests and doc 11 numbers must match.

## 9. Open items for owner

- O1. W4 blight spread needs a sentence acting from each blight snag on its neighbours: written as two reaches. Accept the two-reach form, or add a word?
- O2. W7 charges lifespan only for births from tree sentences (Linden), not board breeding. That is today's behaviour. Keep?
- O3. Pair selection L11 is a law; the visible part is `pick 1 by oldest`. OK?

**Owner answers 2026-12-17:** O1 two-reach form accepted (world sentences may add one `then REACH KIND FILTER` clause; no new word, 23 words stay). O2 keep: lifespan cost only for tree-sentence births (Linden). O3 accepted: L11 hidden law, visible `pick 1 by oldest`.

## 10. Left to the builder

Explainer layout and animation timing; validator error messages; file split inside `src/`.
