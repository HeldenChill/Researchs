> Superseded for vocabulary by [12-vocabulary-grammar.md](12-vocabulary-grammar.md) (2026-12-17). Kept for history.

# 02. Basis word set

Plan Task 2. Words are earned by the six approved trees (FBG-8). Start empty; a word enters only if a tree cannot be written without it and it passes all three tests:

- **Needed:** remove it and some tree can no longer be written.
- **Not composite:** it cannot be built from other words.
- **Visible:** a player can see it and predict what it does.

Combolands words are a reference column only.

**Result: 14 words.** 5 verbs, 2 when, 2 reach, 1 filter, 1 select, 3 do settings.

## 1. Tree sentences

Each tree in one sentence; the words it needs are in **bold**.

| Tree | Sentence |
|---|---|
| Oak | **every** 2 seasons, trees in **range** 1 with **tags** broadleaf: **add** 10 Vitality each |
| Birch | **always**, trees in **range** 1: **boost** their Vitality by ×0.5 |
| Aspen | **every** 3 seasons, trees joined by **roots**: **activate** them |
| Linden | **every** 2 seasons, **pick** 1 tree in **range** 2 with **tags** flowering: **change: create child** of Linden and it |
| Rowan | **every** 1 season, snags in **range** 1 (**tags** deadwood): **change: remove**, then **add** 20 Vitality each |
| Willow | **always**, trees in **range** 1: **modify** their **timer** by −1 |

Two rules hold for every sentence, so they are not words:

- **Do runs once per selected target.** "add 10 each" is the default meaning of add on a selection.
- **Vitality is the only counter.** add with no target counter means Vitality.

## 2. Accepted words

| ID | Word | Kind | Forced by | Needed | Not composite | Visible | Combolands reference |
|---|---|---|---|---|---|---|---|
| FBW-1 | add | verb | Oak, Rowan | yes | yes | yes | base `add` |
| FBW-2 | boost | verb | Birch | yes | yes | yes | base `boost` |
| FBW-3 | change | verb | Linden, Rowan | yes | yes | yes | base `change` |
| FBW-4 | activate | verb | Aspen | yes | yes | yes | base `activate` |
| FBW-5 | modify | verb | Willow | yes | yes | yes | base `modify` |
| FBW-6 | every N | when | Oak, Aspen, Linden, Rowan | yes | yes | yes: a season counter on the tree | base `every` |
| FBW-7 | always | when | Birch, Willow | yes: an aura, not a repeated event; `every 1` would stack boosts each season | yes | yes: shown as a ring | base `passive` |
| FBW-8 | range r | reach | Oak, Birch, Linden, Rowan, Willow | yes | yes | yes: square of radius r | base `range` |
| FBW-9 | roots | reach | Aspen | yes: follows a chain of trees, not a distance | yes: no fixed range covers a chain of any length | yes: root lines drawn between touching trees | added `connected` (CL-15) |
| FBW-10 | tags | filter | Oak, Linden, Rowan | yes | yes | yes: tag icons on the tree | base `tags` |
| FBW-11 | pick N | select | Linden | yes: without it Linden breeds with every flowering tree | yes | yes | Combolands select `pick` |
| FBW-12 | create child | change setting | Linden | yes: the only way new trees appear (FBG-3) | yes | yes: seedling shown with both parents | none; Combolands `create kind target` copies one piece, not two |
| FBW-13 | remove | change setting | Rowan | yes | yes | yes | Combolands change op `remove` |
| FBW-14 | timer | modify setting | Willow | yes | yes | yes: the countdown number changes | Combolands `modify` timer |

Tag values (broadleaf, conifer, flowering, deadwood) are values of FBW-10, not words. Names are instances of a word, not words (Combolands reduce lesson).

## 3. Rejected

| Candidate | Test failed | Reason |
|---|---|---|
| adjacent | Not composite | Same as `range 1` on a square grid with 8 neighbours |
| placed (when) | Needed | No tree acts when placed |
| died (signal) | Not composite | Rowan's `every 1` + `tags deadwood` clears every snag the season after it appears; same result |
| per target | Not composite | Default meaning of do on a selection |
| Vitality as a named counter | Not composite | Only one counter exists |
| maturity gate (rule starts after N seasons), from FB growth stages | Needed | No approved tree needs it. Kept as a candidate if a later tree does |
| water, toxin, nutrient fields | Needed | FBG-2; no tree reads a soil field |

## 4. Tree slot schema

A tree is:

```js
{ name, tags: [1 to 2 values], lifespan: N, rules: [1 or 2 rules] }
rule = { when: { every: N } | { always: true },
         reach: { range: r } | { roots: true },
         filter: { tags: [...] },          // optional
         pick: N,                          // optional, default all
         do: [ step, ... ] }               // steps run in order on each target
step = { verb: 'add', amount } | { verb: 'boost', amount } | { verb: 'activate' }
     | { verb: 'change', op: 'create child' | 'remove' } | { verb: 'modify', what: 'timer', by }
```

Allowed values (start values; mutation order is fixed in 04):

| Slot | Values |
|---|---|
| tags | broadleaf, conifer, flowering (deadwood only on snags) |
| lifespan | 4, 6, 8, 10, 12 seasons |
| every N | 1, 2, 3, 4 |
| range r | 1, 2, 3 |
| pick N | 1, 2, all |
| add amount | 5, 10, 20 |
| boost amount | ×0.5, ×1 |
| modify timer by | −1 |

## 5. Owner gate G2

Approve the 14 words and the schema. The answer is recorded as FBG-9.
