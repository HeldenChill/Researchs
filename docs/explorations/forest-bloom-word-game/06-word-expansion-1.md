> Superseded for vocabulary by [12-vocabulary-grammar.md](12-vocabulary-grammar.md) (2026-12-17). Kept for history.

# 06. Word expansion 1: predator, rhythm, soil

FBG-11 allows new words when they create a new combo or a new balance tool. Same method as 01 and 02: tree intents first, then the words they earn, then the three tests. Owner picked the starting set: predator pair, one rhythm word, soil.

**Result: 3 new words (14 to 17), 3 new trees, 2 new operator rules.** Blight turned out to be an operator rule plus a tag value, not a word (section 3).

## 1. New tree intents

| Tree | Role | What it does, in play language | Right case | Wrong case |
|---|---|---|---|---|
| **Strangler Fig** | Predator | Every 2 seasons, kills 1 broadleaf tree next to it and takes Vitality from the tree's age | Kill an old tree near its end: big Vitality, clean snag | Kill a young tree: little Vitality, and the snag is **blighted** and spreads to its kin |
| **Yew** (conifer) | Slow giant | Does nothing for 4 seasons; then every season, Vitality for every tree within 2 | Protect it, let it mature; when old, it is the best Fig meal | Planted late, it never pays back |
| **Alder** | Soil maker | Every 2 seasons, enriches the soil under each tree next to it; trees on rich soil give more | Under your feeders, it builds up the board over time | Under trees about to die, the soil outlives them (still useful for the next tree) |

From FB (01 section 1): Yew uses the dropped growth stages (maturity gate); Alder brings back a small part of the dropped nutrient field as one cell counter.

## 2. Words earned

| Tree | Sentence (new words in **bold**) |
|---|---|
| Strangler Fig | every 2 seasons, pick 1 tree in range 1 with tags broadleaf: change: remove, then add 10 x **target age** |
| Yew | **mature 4**, then every 1 season, trees in range 2: add 15 each |
| Alder | every 2 seasons, trees in range 1: add 1 **to soil** |

| ID | Word | Kind | Forced by | Needed | Not composite | Visible | Combolands reference |
|---|---|---|---|---|---|---|---|
| FBW-15 | target age | amount source | Strangler Fig | yes: the reward must depend on which tree is killed | yes: no other word reads a tree's state | yes: age rings shown on every tree | `value {read}` (CL-20) |
| FBW-16 | mature M | when gate | Yew | yes | yes: `every 4` fires at 4, 8, 12; mature 4 then every 1 fires every season from 4 on | yes: a young tree is drawn small, with a countdown | none (FB growth stages) |
| FBW-17 | to soil | add setting | Alder | yes: Vitality is no longer the only counter | yes | yes: soil shading on the cell | `add {to: counter}` |

## 3. Operator rules (not words)

| Rule | What it does | Why it is an operator |
|---|---|---|
| **Clean or blight** | When `remove` hits a **living** tree: if its age is at least lifespan − 2 (old), it leaves a normal snag. Otherwise (young) it leaves a **blight** snag: tags deadwood + blight + the victim's own tags | A world rule on every removal, not part of any tree's sentence |
| **Blight spread** | At each season's end, every living tree in range 1 of a blight snag that shares a tag with it becomes a blight snag (no Vitality). Rowan's `remove` on deadwood clears blight like any snag | Same: a world rule. `blight` is a tag value of FBW-10 |
| **Soil bonus** | A tree's multiplier gets +0.25 per soil on its cell. Soil stays when the tree dies or is removed | Ties the counter to scoring; no tree states it |

`remove` on a snag (Rowan) is unchanged: snags are not living trees.

## 4. Quick cases (hand-checked)

| Case | Board | Result |
|---|---|---|
| Right | Fig next to Oak, age 10 of 12 | Old: 10 x 10 = **+100**, clean snag. Rowan next to it clears it next season for +20 |
| Wrong | Fig next to Oak, age 2 of 12, Oak inside a broadleaf web of 5 | Young: **+20**, blight snag (broadleaf). Next season the 5 broadleaf neighbours turn to blight, then theirs. Only a Rowan in range stops it; without one, the web is gone. **Nightmare** |
| Bred predator | Child S2-1 from 05 (remove 1 flowering tree in range 3, +20) | Same rules: it now pays 20 flat, and a young victim leaves flowering blight. A player keeps this line only next to old flowering trees |
| Yew | Yew placed season 1, 6 trees within 2 | Seasons 1 to 4: 0. From season 5: +90 a season. At age 10 a Fig meal worth 100 |
| Alder | Alder next to Oak, 3 fires (6 seasons) | Oak's cell soil 3: multiplier +0.75. Oak's 60 a fire becomes 105 |

## 5. New combos and balance tools

- **Harvest timing:** Fig plus long-lived trees. The player watches age rings and kills at the right moment. Yew is the best target, so it is both protected and raised to be eaten.
- **Blight as a threat:** one wrong kill can wipe out a tag group. Mixed tags (broadleaf next to conifer next to flowering) become a defence, so tag variety matters for the first time.
- **Rowan gains a second job:** fire wall against blight.
- **Soil gives the board memory:** dead trees still help the next tree on that cell, which pushes the player to replant on good cells.
- **Balance tools:** the old-age line (lifespan − 2), Fig's ×10, mature M, and the soil +0.25 are four new knobs for the simulator.

## 6. Owner gate

Approve the 3 trees (Strangler Fig, Yew, Alder), the 3 words (FBW-15 to FBW-17) and the 3 operator rules. The answer is recorded as FBG-12.
