# Forest_Bloom Word Game — soil vocabulary and simulation questions

See the [full session decision record](2026-12-17-forest-bloom-tree-soil-session.md) for tree words, soil constraints, rationale and open questions.

## Approved initial design

- Generate geographically coherent regions of neighboring cells with related starting soil quantities. The named regions and exact property list are examples.
- On tree death, the genome determines which property the tree deposits on its cell. Life history determines the amount. Clearing the resulting snag does not repeat the death deposit. The formula and treatment of premature killing remain open.
- Players cultivate soil through trees. Tree rules can inherit the following three operations. Soil properties interact passively to determine the cell multiplier.

| Operation | Effect |
|---|---|
| deposit | Increase one property on a target cell without drawing it from another cell. |
| transfer | Move an existing quantity of the same property between cells, conserving the total. |
| convert | Use an existing quantity of one property to produce another at a specified ratio. |

Exchange is excluded from the initial vocabulary. These are approved behaviors. When mapping them to basis words, check whether the existing Alder rule (FBW-17, add to soil) already expresses deposit with a property selector.

## Soil depletion

**Open decision, 2026-12-17.** The owner wants to see simulation results before deciding whether producing Vitality should gradually exhaust the soil beneath a tree. No depletion rule or rate has been approved.

Trees add Vitality and composable soil properties determine the multiplier. The player should have a reason to care for each cell. The preferred views are natural soil shading during play and a soil lens on demand.

## Proposed comparison for the next simulation

Compare no production-driven depletion with a few depletion rates using the same starting boards, seeds, and player strategies. Keep other soil changes consistent across variants.

Track how often players reuse productive cells, how fertility and Vitality change over time, and whether large placement-triggered blooms remain achievable. If restoration is available, compare strategies that invest in it with those that keep producing.

Review whether depletion creates meaningful choices about where to plant or simply penalizes successful chains. Bring the results back to the owner before choosing a rule.

## Soil multiplier formula — deferred until simulation

The owner chose passive property interactions and tree-mediated changes (A + C in the behavior discussion). Soil cannot spread or transform quantities on its own. Players must be able to see each change, its cause, the affected cell and the resulting multiplier.

The formula is a separate open decision. For a first comparison, let N be nutrients and W be moisture. These properties and coefficients are illustrative.

| Candidate | Cell multiplier | N=8, W=0 | N=4, W=4 | N=0, W=8 |
|---|---|---|---|---|
| A. Additive | 1 + 0.25N + 0.25W | 3 | 3 | 3 |
| B. Multiplicative | (1 + 0.25N)(1 + 0.25W) | 3 | 4 | 3 |
| C. Complementarity | 1 + 0.25N + 0.5 min(N,W) | 3 | 4 | 1 |

Proposed test: keep depletion off and replay identical placements and tree effects across formulas. Include uneven cells such as N=6, W=2 to distinguish B from C. Compare Vitality curves, peak blooms and the payoff from balancing properties versus specializing. Review examples with the owner for readability before choosing. No formula has been selected.
