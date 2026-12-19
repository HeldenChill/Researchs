# Forest_Bloom · Soil Language v1

Owner approved the design baseline on 2026-12-19. Implementation and balance experiments are pending. This supersedes the earlier moisture, organic matter and nutrient proposal for v1, including SF-3. Keep Shape D and SF-15 strategic cultivation.

## Player decision

A player chooses where to spend amplification now and where to prepare it for later generations. Consider a three-tree chain A → B → C, each producing 10, with one waker per link and no other bonuses. At ×1 everywhere it returns 30. Doubling C alone returns 40, doubling B alone returns 50, and doubling A alone returns 60. The same land improvement can be worth three different amounts because value travels back through the chain. A fixed cost rewards making good use of each activation.

Show available soil Mult and Potential as the two primary soil readings. Inspection separates permanent and spendable Mult. Players should be able to tell what remains after firing. Presentation and human readability still need playtesting.

## Cell state and geography

| Quantity | Meaning | Changes |
|---|---|---|
| M0 | Natural Mult, including the neutral baseline | Fixed for the lifetime of the cell |
| Mc | Cultivated Mult | Conversion adds it and productive fires spend it |
| P | Potential in reserve | Living abilities and death deposit it, trees move and convert it |

Available soil Mult = M0 + Mc. P never scores directly. Mc and P are nonnegative and uncapped. All three persist across occupants. Starting M0 and P vary in geographically coherent regions. Allow both rich and poor land, immediately useful land with little P, and land with high P but low M0. These are combinations, without discrete terrain classes.

## Operations

- **Deposit** adds Potential to a cell through a living tree ability or a death deposit. Preserve the earlier inheritance principle. The genome determines the deposit and life history affects its amount. Death pays once. Snag clearing or rot never pays again. Premature removal yield is an experimental variable.
- **Transfer** moves the same amount of P from source to destination. Neither form of Mult can move. No autonomous spread or direct player editing.
- **Convert** consumes a units of P on a cell and adds k × a to that cell’s Mc. Only a tree ability can convert. The positive rate k is universal within a run. Trees can vary in triggers, targets, frequency and amount. No passive conversion.
- **Deplete** is an automatic scoring rule. Use the fire’s captured Mult for Shape D. Once the return value is known, if base + absorbed > 0, charge that cell once with Mc ← max(0, Mc − δ). The positive cost δ is universal. M0 and P are untouched. A partial reserve still gives its full remaining bonus before reaching zero.

Amounts spent cannot exceed available stock. Transfer conserves P. Conversion conserves Mc + k × P in the absence of deposits and depletion. Spent Mult never recycles into P.

## Shape D integration

Preserve value = (base + absorbed) × own × m and the existing split among wakers. Convergence changes value, never the number of charges. Positive timers and zero-base relays carrying positive value pay. A fire returning nothing, including a pure soil action with no absorbed value, pays nothing. Charge the firing cell even if the original tree has since died. A future occupant inherits the resulting soil.

## Experimental choices for the first simulator pass

These are proposed reproducible starting conventions. Record them separately from owner decisions.

- Start Mc at zero. Use neutral M0 = 1 and preserve additive aura and graft bonuses in own. Replace the old baseline and scalar soil term together to avoid double counting. Keep scalar runs available for comparisons.
- Capture own at wave start. Commit soil actions in deterministic resolution order, visible to subsequent waves. Clamp spending to available P, treat self-transfer as a no-op, and report requested and actual amounts. Apply depletion after the return pass. Test contention and same-wave conversion explicitly.
- Parameterize k, δ, deposit schedules, early removal treatment and seeded geography. Keep maps reproducible without perturbing unrelated random draws. No arbitrary gameplay caps. Report non-finite outcomes as failures.

## Evaluation

Use minimal example trees to exercise the words before evaluating rosters. Verify exact scores, cell balances and event counts on hand-built boards. Compare matched runs against scalar soil and a no-depletion control. Measure stranded P, depleted cells, peak Mult, largest chain share, score distribution and location concentration. Look for cases where preparing a cell beats immediate exploitation and cases where waiting costs more than it returns. Distinguish observed runs from claims about optimal play. A simulation cannot establish that players can read the land.

See the [session memory](../../../memory/2026-12-19-forest-bloom-soil-language-v1.md) and [Opus handoff](../../../memory/2026-12-19-forest-bloom-soil-opus-handoff.md).
