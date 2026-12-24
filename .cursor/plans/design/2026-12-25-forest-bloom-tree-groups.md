# Forest_Bloom · Tree groups that mean something

Status: **approved by the owner on 2026-12-25.** Direction A was picked the same day. Items marked "Claude" are proposals, not owner decisions. Steps 1 to 3 of section 9 are done: [balance report](../../../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md). Changes made since then, and what is still open: [session memory](../../../memory/2026-12-25-forest-bloom-tree-groups-session.md).

## 1. Why

The owner wants groups to be "meaningful in both logic and visual". Today a group is only a label.

- Trees in one group share no behavior. Flowering holds a breeder, a cleaner and a waker.
- Only Oak and Fig look for a group, and both look for broadleaf. That is 7 of 11 trees, so nearly any neighbor fits.
- Color is the loudest sign on the board, and it shows the group. So it says almost nothing.
- A child gets its group and its job from two separate coin flips. In 22,000 test children of plain trees, 32.8% had a group that did not match their job giver.

```mermaid
flowchart LR
  P1[Parent 1] -->|coin flip| G[Group and color]
  P2[Parent 2] -->|coin flip| J[Job]
  G --> C[Child]
  J --> C
  C --> X[Problem: color may not fit the job]
```

## 2. Target

**The group is the job.** It follows from what the tree does, so it can never be wrong.

```mermaid
flowchart LR
  P1[Parent 1] -->|coin flip| J[Job]
  P2[Parent 2] -->|coin flip| J
  J --> G[Group]
  G --> V[Color]
  G --> B[Blight spreads inside the group]
  G --> W[Other trees look for the group]
```

| Group | Job | The tree's first "does" step |
|---|---|---|
| Broadleaf | makes points from what it counts | `add`, fixed number |
| Conifer | makes points from age | `add`, reads age or years lived |
| Flowering | birth and death | `create child` or `remove` |
| Pioneer (new) | helps others, makes no points itself | `boost`, `activate`, `modify`, or `add` to soil |

Rowan and Fig also earn points, but their first step removes something. So they are Flowering.

**Goals**

1. A player who sees a color knows the tree's job, for bred trees too.
2. Every group is looked for by at least one tree from another group.
3. Every child can act.

**Not goals:** team bonus for touching trees of one group (approach C, may come later), cell and region upgrades, new art direction, final balance.

**This fails if** groups become one more thing to memorize instead of a shortcut.

## 3. Approaches

| | Group means | Trade-off |
|---|---|---|
| **A. Job (picked by the owner)** | what the tree does | Oak, Fig, Hawthorn and Yew need new targets or numbers. Old balance results no longer apply |
| B. Timing | when it acts | Few changes, but color says when, not what |
| C. Team bonus | 3 touching trees get a power | Rewards gathering, but adds a rule, and one tree's color still says nothing |

## 4. The 14 trees

**Bold** = changed or new. The numbers are starting values by Claude, to be tested.

| Group | Tree | When | Where | Whom | Does |
|---|---|---|---|---|---|
| Broadleaf | Oak | every 2 years | next to it | **each Pioneer** | scores **20** |
| Broadleaf | Hawthorn | when woken | next to it | **each Flowering** | scores **20** |
| Broadleaf | **Maple** | every 2 years | next to it | **one tree per group** | scores 30 each |
| Conifer | Yew | every year | cross, 2 cells | each tree | scores **3 per year of its age** |
| Conifer | **Sequoia** | every 2 years | itself | itself | scores 10 per year of its own age |
| Conifer | **Cypress** | when a birth happens next to it (until 2026-12-25: when a tree dies) | next to it | each living tree | scores 3 per year of its age |
| Flowering | Linden | every 2 years | next to it | oldest tree | makes a child |
| Flowering | Rowan | when a tree dies next to it | next to it | each dead tree | clears it, scores 20 |
| Flowering | Fig | every 2 years | next to it | **the oldest Broadleaf or Conifer** | takes 2 years of its life, scores 10 per year of its age. The last years kill it, and the ground gets 1 soil per year it lived (until 2026-12-25: killed a random one at once) |
| Pioneer | Birch | always | next to it | each tree | boosts by 0.5 |
| Pioneer | Aspen | when a tree is planted next to it | roots | each tree | wakes it |
| Pioneer | **Walnut** (in Willow's place since 2026-12-25) | every year | next to it | each tree | wakes it. It acts, then pays 1 year of its life |
| Pioneer | Alder | every 2 years | next to it | cells | feeds soil by 1 |
| Pioneer | Elder | when something next to it is removed | next to it | each tree | wakes it |

Lives: Maple 10 years, Sequoia and Cypress 12, all others as now. New trees can breed at half their life and rest 3 years between births, like most trees.

### Why these changes

- **Oak and Hawthorn** look for a smaller group, so each hit pays more. Oak's targets drop from 7 of 11 kinds to 5 of 14, Hawthorn's from all to 3 of 14.
- **Fig** only takes trees that make points. It asks a real question: cash in an old scorer, or keep it? Plain Figs can no longer kill each other, which was 2 of the 6 deaths in the pixel demo's first Next year. Fig also stops sharing a group with its victims, so their blight cannot reach it.
- **Yew** gave 15 per tree once it was 4 years old. Now 15 is what a 5-year-old neighbor gives. The extra age condition goes.
- **Maple** rewards mixing colors. The answer is visible: count the colors around it.
- **Sequoia** rewards waiting, and is the best victim for a Fig.
- **Cypress and Rowan listen to opposite things** since 2026-12-25: Cypress to births, Rowan to deaths. Before, both waited for a death.
- In the older idea list "Cypress" was a working name for a tree that extends lives. This design reuses the name.

### Who looks for whom

```mermaid
flowchart LR
  Oak[Oak, Broadleaf] --> P[Pioneer]
  Haw[Hawthorn, Broadleaf] --> F[Flowering]
  Fig[Fig, Flowering] --> B[Broadleaf]
  Fig --> C[Conifer]
  Maple[Maple, Broadleaf] --> All[one of each group]
```

The other trees take any tree, or dead trees.

## 5. Words: 23 to 24

| Item | Kind | Used by |
|---|---|---|
| **`one per group`** (FBW-25) | new word, slot SELECT: keeps one target from each group, the oldest | Maple |
| `pioneer` | new value of `tags T` | group |
| `years lived` | new value of `read V`, for dead trees | Bred trees only, since Cypress hears a birth |

`one per group` passes the entry test: no mix of the 23 words can count different groups. The two experimental soil words stay outside the count.

The owner allows up to 30 words, so 6 stay free. Next step after this design: check the 29 older tree ideas against the 24 words and propose a word only where a good tree cannot be said without it. Candidates on Claude's list, none chosen: `protect` (a tree cannot be removed) and `swap` (two trees trade places).

## 6. Laws

- **L14, new. The group follows the job.** A tree's group is read from its first "does" step. It is not inherited on its own and cannot mutate. Every tree has exactly one group, so Linden loses `broadleaf`.
- **L15, new. Every child can act.** If a mix can never do anything, the child takes the whole rule of the parent that gave its job. Examples: Rowan's "dead trees" with "wake", or Sequoia's "itself" with "boost". A child that would breed with itself or kill itself counts as unable to act.
- **L10, changed.** The separate coin flip for the group is gone.
- **Blight** is gone from this set since 2026-12-25 (owner). Every killed tree leaves a clean dead tree. [Poison as a tool](2026-12-25-forest-bloom-poison-hurry.md) took its place.

L15 answers an open question from 2026-12-24: 65 of 1,307 mixed children (about 5%) could never act. Claude proposes that none should.

## 7. On the pixel page

- **Color = group = job.** Green, dark blue-green and pink stay. Pioneer needs a fourth color. Claude proposes silver-white, like birch bark and willow leaves. Gold is taken by points and frames.
- **Hybrids:** color now always matches the "does" part, in all three hybrid looks.
- **Signs:** the "whom" sign shows the group's color. Fig shows two colors, Maple shows four.
- **New drawings:** Maple, Sequoia, Cypress. Cypress is tall and narrow, Sequoia tall with a thick trunk, Maple wide with pointed leaves.
- **Art faults this settles:** Hawthorn has a round crown but was tagged conifer. Alder looks like a conifer but was tagged broadleaf.
- All look variants stay: nine score looks, three card ways, three hybrid looks, Flat and 3D.

## 8. What the code must learn

The simulator is in `prototypes/forestbloom-sim/src`, the page in `prototypes/keycap-flat/src`.

| Need | Today |
|---|---|
| Group from the first step (L14) | Tags are written by hand and inherited in `breed.js` |
| Able-to-act check (L15) | Only a repair for `always` exists |
| `one per group` | `selectTargets` knows a random pick and an oldest pick |
| A dead tree remembers the years it lived | Not stored, so reading its age gives 0 |
| "Itself" as target | Works: checked, range 0 finds the tree's own cell and age |
| 14 kinds | The page counts on 11 in several places |

The new set is a separate choice beside `classic` and `reaction`. Old sets, tests and saved results stay as they are.

## 9. Order and checks

1. **Simulator:** new set, L14, L15, `one per group`, years lived. Update doc 12.
2. **Rule checks, no long run:** breed all pairs of the 14 trees. Every child's group matches its job, and every child can act.
3. **Balance run,** under the [CPU budget](../../../memory/2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first): one worker, target 50% of one logical processor, pause at 70% over one second. Compare with the 11-tree set. The exact number of games goes to the owner before it starts.
4. **Pixel page:** 14 trees, fourth color, signs. Then the owner plays.

Questions for the balance run:

| Question | Worry sign (Claude) |
|---|---|
| Does one tree dominate? | One kind makes more than half of all points. Yew made 52 to 73% for the farmer bot in earlier tests with other scoring |
| Is Fig still harmful? | Replacing Fig in its slot multiplies the score. Earlier: 4.3 to 5.5 times |
| Is each group worth planting? | Leaving out a whole group changes nothing, or always helps |
| Do Cypress and Rowan both have a place? | One is better on nearly every board |

These signs show where to look. They do not prove that the game is fun or readable. Only the owner playing can show that.

## 10. Decisions by Claude to check

1. Fig takes Broadleaf **and** Conifer. In chat the example was Broadleaf only.
2. The three new trees and every number in section 4.
3. Yew loses its age condition.
4. L15: no child without a use.
5. Silver-white for Pioneer.
