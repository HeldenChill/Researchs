# Forest_Bloom: what should happen when Fig kills?

**Status:** 2026-12-25. **Decided:** the owner put D2 with C into the set: two years per act, and the dead host feeds the soil. The other tested kills stay as switches. Results in section 5.
**Asked by the owner:** the poison after a kill reaches 8 cells and even kills Fig itself. Wanted: a new mechanism. Owner's first two: kill and absorb, kill and do something with soil.
**Evidence:** `experiments/tree-groups/probe-poison.mjs`, 20 farmer games. CPU: [budget](../../../memory/2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first).

## 1. What the poison does

| Fact | Where |
|---|---|
| **Poison kills Fig itself: true on the pixel page.** It uses the old trees, where Fig and its victim are both Broadleaf | `breach-trees.html` |
| **No longer true in the new 14-tree set.** Fig is Flowering, its victims are Broadleaf or Conifer, and poison only takes the victim's group | `groups.js`, `season.js` |
| Poison takes 189 more trees after 718 kills, **0.26 per kill** | 20 farmer games |
| **96% of the kills hit a tree with more than 2 years left** | 691 of 718 |

So in the new set about four of five lost trees are lost to the kill itself. Taking only the poison away is probably not enough. The kill has to come later, or give something back. How much score the poison alone costs was not measured.

**What must stay:** Rowan needs a dead tree to clear and Elder needs that clearing. A kill that leaves nothing breaks the only long chain. Every idea below leaves a clean, not poisoned, dead tree.

```mermaid
flowchart LR
  F["Fig"] --> D["Dead tree, clean"]
  D --> R["Rowan clears"]
  R --> E["Elder wakes"]
  F -.-> N["New: what does the kill give?"]
```

## 2. Ideas

| | Idea | What happens | Picture | New word | Weak point |
|---|---|---|---|---|---|
| **A** | **Absorb the years** (owner's first) | Fig keeps the victim's years. Each act scores its own stock of years | Trunk gets thicker with each victim | A counter of its own | Still kills young trees, and Fig becomes one big points tree |
| **B** | **Absorb the job** | Fig takes over the rule and color of its victim and never kills again. An Oak becomes a Fig-Oak with a fresh life | Fig roots around an Oak crown | "Copy the job" | One kill per Fig, so fewer long chains |
| **C** | **Feed the soil** (owner's second) | The years the victim lived go into the ground. The next tree there scores more | Dark rich cell under the stump | None, Alder already adds to soil | Young victims give almost nothing, unless combined with D or G |
| **D** | **Strangle slowly** | Fig holds the oldest neighbor. Each act takes one year of its life and scores. The host keeps working. The act that takes the last year kills it | Roots climb the host, year by year | None for the player beyond "takes a year" | Kills come later, so there are fewer of them |
| **E** | **The victim leaves a seed** | The killed tree returns as a seed. That is a birth, so Cypress hears it. One kill feeds two roads | A seed flies from the stump to the store | None, "create" exists | More seeds feed an economy that already explodes |
| **F** | **Smaller poison** | Only the 4 straight neighbors, and it does not spread again | Purple cross | None | Keeps a punishment nobody chooses |
| **G** | **Only grown trees** | Fig cannot take a tree younger than 4 years | Small trees have no root marks | "Target age reaches N", in the word list, not in the simulator | Fewer kills. A filter, not a mechanism. Fits onto A, B, C or E |

## 3. Recommendation: D, then C on top

**Fig strangles slowly, and the dead host feeds the ground.** Both owner ideas in one story: it absorbs while the host stands, and the soil gets the rest.

- It answers all three problems: no young kill, no poison, no surprise.
- The player sees it coming and can speed it up: each planting beside Aspen wakes Fig again.
- The last year must be taken inside the chain, not at year end. Otherwise Rowan hears nothing in the player's own chain.
- "Oldest" makes Fig stay with one host. It failed for instant kills, because there was no old neighbor. Here it only means "keep holding the same tree".

**B is the most special one** and the closest to a real strangler fig, which takes the place of its host. It fits "traits pass on". It is a bigger change.

## 4. How to test, one at a time

Farmer 20 and scorer 8 games each, 28 per step. Judge by score **and** chains of 4+ steps, against today and against a silent Fig.

1. Control: today's kill without poison. Shows what the poison alone costs.
2. D.
3. D with C.
4. B, if the owner likes the picture.

## 5. Results of 1 to 3

[Full table](../../../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md#a-new-kill-for-fig-tested). Farmer, 20 seeds:

| | Score against today | Chains of 4+ steps |
|---|---|---|
| No poison | × 1.55, not certain | 57% |
| D, slow | × 3.35 | 29% |
| D with C, slow and feed | × 4.57 | 29% |
| **D2 with C, two years per act** | × 3.06 | 58% |

D does what it should for the forest: grown victims, no poison, Fig no longer costs its owner. It loses the long chains, because it kills half as often.

**Can the slow kill keep the chains?** D2 was tested: [about twice as many long chains as D, two thirds of its score](../../../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md#two-years-per-act). It still misses the 80% rule. The other two are not tested:

| | Idea | Why it may help | Weak point |
|---|---|---|---|
| **D2** | Each act takes **two years** | About one number. Kills come sooner, so Rowan and Elder hear more. Between today and D | Loses part of the score gain |
| **D3** | **Every woken Fig** takes a year from **every** neighbor it can reach, not one | More hosts die, and several can die in one chain | Much harder on the forest |
| **D + E** | The dead host leaves a **seed** | A birth beside Cypress: the death feeds both roads | Longer? No. More chains of 3, not of 4 |
