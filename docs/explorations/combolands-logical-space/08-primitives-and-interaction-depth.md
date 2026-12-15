# 08 — Primitives and interaction depth

Date: 2026-12-15. Status: **paper discussion**. Nothing here is simulated or playtested. Section 1 was **approved by the owner on 2026-12-15 (CL-3, extended by CL-4)**; [03](03-basis-state-action-operators.md) is unchanged. It names the values inside the trigger, reach and effect fields that 03 already chose.

## 1. Primitives (CL-3, CL-4)

A primitive is kept only if it passes three tests: removing it leaves some mechanic inexpressible, it cannot be composed from the others, and the player can see and predict it.

```mermaid
flowchart LR
    W[When] --> S[Select] --> D[Do]
    L[Limits] --> D
    D --> W
```

| Group | Primitive | Covers | Mechanics |
|---|---|---|---|
| Thing | `cell` | terrain under a position | CM-66, CM-67 |
| Thing | `piece` with tags | building, resource, hazard | CM-29 |
| Thing | `counter` | score, gold, reroll, remove; may live on one piece (stored score, stage, timer) | CM-12, CM-34, CM-47 |
| When | `placed` | on-create | CM-24 |
| When | `every N weeks` | timed, growth | CM-24, CM-32 |
| When | `on signal` | another piece fired, removal, reroll, gold, activation | CM-24 |
| Select | `reach` | adjacent, range, direction, global | CM-25, CM-28, CM-33 |
| Select | `filter` | tags wanted | CM-29 |
| Select | `connect` | changes what counts as adjacent: rail, portal, linked houses | CM-26, CM-27 |
| Do | `add` | to any counter | CM-30 |
| Do | `boost` | Mult on a target | CM-35, CM-56 |
| Do | `change` | one operator for create, remove, transform, on pieces and cells | CM-30, CM-32 |
| Do | `activate` | make another piece fire | CM-30 |
| Do | `modify` | rewrite another rule's tags, reach, timer, limit or value | CM-51, CM-59 |
| Limit | `cap` | runs per week | CM-19, CM-20 |
| Limit | `placement rule` | where and when a piece may be placed, including duplicate range; part of the boundary | CM-31 |

Parameters of a building row, not primitives:

| Parameter | Meaning | Mechanics |
|---|---|---|
| `tier` | priority tier at week end | CM-18 |
| `activatable` | whether others can trigger it | CM-23 |
| `takes Mult` | whether `boost` applies | CM-38 |
| `chance` or `random` | random direction or random result | CM-33, CM-54 |
| value source | a value read from the game or the signal, such as gold or the removed piece's rarity; a signal also names its sender | section 4 |
| enclosure condition | Wall only: its `boost` applies to enclosed tiles | CM-37 |

Not primitives:

| Item | Why |
|---|---|
| Each of the 132 buildings | content row over the primitives |
| Paint, perks, heirlooms | edit tags, filters, values or limits that primitives read |
| Passive effect | a standing `boost` or `connect`, no trigger |
| Week order: queue, tiers, caps reset, enchantment | fixed interpreter, see 03 section 5.1 |
| Guild, shop, quest | game layer, see [05](05-game-layer.md) |

### 1.1 Coverage check against CM-1 to CM-72

| Where it lands | CM numbers | Count |
|---|---|---|
| Expressed by primitives and parameters | 12, 19, 20, 21, 23 to 35, 37, 38, 40, 47, 51 to 54, 56, 59, 62, 63, 67 | 30 |
| Fixed interpreter | 14, 16, 17, 18, 39 | 5 |
| Player actions | 10, 11, 13, 15 | 4 |
| Game layer | 1 to 9, 41 to 46, 48 to 50, 55, 57, 58, 60, 61, 64, 65 | 25 |
| Island setup and boundary | 66, 68 | 2 |
| Consequence, untested or presentation | 22, 36, 69 to 72 | 6 |

The check against the mechanics log found no need for a new When, Select or Do primitive (**section 4 overturns this for Do**). It found four missing row parameters (`tier`, `activatable`, `takes Mult`, chance) and one wrong claim in the earlier draft: paint does not only edit `filter`, since Rainbow Paint changes what a building matches as (CM-51, CM-72).

Weak fit: the Jewellery Box chain (CM-45) sells a held item for a vote; it is filed under game layer and has no building-level description.

Limit: this covers the mechanics log, which summarises the buildings. The 132 building rows were not checked one by one.

## 2. Interaction depth

Question tested: can the number of interaction terms measure how nonlinear a game is?

On raw cell contents, score per target multiplies 2 things, paint 3, wall Mult 10 (building, target, 8 walls), and chains are as long as the chain. With three derived features the rough form is:

`week score ≈ Σ over buildings of runs × value × targets × Mult`, then × enchantment

| Feature | Built from | How the player could get it |
|---|---|---|
| `targets` | `reach`, `filter`, `connect` | look around the building |
| `Mult` | `boost`, Wall enclosure | look at walls, votes, neighbours |
| `runs` | triggers, `activate`, `cap` | **play out the queue** |

Findings:

- A term count **is not a measure by itself**: it is 10 or 3 depending on the features chosen.
- Better question: which features can be read by looking, and which need the game to be run? Here depth sits in `runs`: chains, caps, newest-first order and random order inside a tier (CM-17, CM-18).
- `runs` is also hidden: no reach preview (CM-70), no trigger order or trigger graph (03 section 3.4).

Limits of the formula: assumes the layout holds still during a chain (`change` breaks this), ignores per-run rounding, and CQ-7 is open.

## 3. Test for Pass 2

Predict week score from `targets` and `Mult` alone, assuming each due building runs once, and compare with a full simulation on the same layout and seed. The gap is the share of score that lives in chains. No threshold is set yet; pre-register one before running.

## 4. Stress test on the 14 hardest buildings

Source: [S-5 buildings guide](https://deilru.com/combolands-buildings-guide/), fetched 2026-12-15 through a fetch agent; about 121 of 132 entries arrived verbatim (Arcane and Rogues did not). The picks and quotes are the agent's and were not re-read by hand.

| Result under CL-3 | Buildings | Proposal |
|---|---|---|
| Fits as is | Reservoir, Plot | none |
| Needs a value read from the game or the signal | Gardener's Cottage, Harvester, Treasury, Graveyard | PR-4: value source and signal details are parameters |
| Needs a verb that rewrites another rule | Irrigation, Stable, Blacksmith, Jeweller | PR-1: add `modify` under Do |
| Needs memory on a piece | Granary, Warehouse | PR-2: a `counter` may live on a piece |
| Needs a placement condition | Temple Wing, Vault (also PR-4) | PR-3: widen `duplicate range` to `placement rule` |

The earlier draft said paint, perks and heirlooms "edit data" and so are not primitives, without naming the verb that edits. `modify` is that verb. `boost` stays separate (CL-3) as the common, visible case.

Status: PR-1 to PR-4 **approved by the owner on 2026-12-15 (CL-4)** and applied to section 1.

The 14 buildings now fit on paper. That is not independent evidence, because the additions were chosen to fit them. The real test is the unread buildings (Arcane, Rogues) and a fresh sample that played no part in choosing the words.
