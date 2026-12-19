# Forest_Bloom · Soil v1 · Proposed transport experiment

**Question.** Where does a mover put Potential, and does that destination let another tree turn it into score? Test the current inward pull, the existing outward transfer operation, and an inert mover. The owner has approved comparing supply and access. Pass 4 is a proposed follow-up experiment. No balance change is approved.

## What we know

Read the [owner decisions](../../../memory/2026-12-19-forest-bloom-soil-pass-2-results.md), [mechanics](../../../docs/superpowers/specs/2026-12-19-forest-bloom-soil-language-v1-design.md) and [pass 3 report](../../../prototypes/forestbloom-sim/experiments/soil-v1/pass-3/REPORT.md). In 810 games, cutting ordinary legacy from 4 to 2 reduced median paired conversion for both bots at every tested δ. At δ = 0.75, widening only movers increased the farmer's median P moved from 264 to 479.3 but reduced conversion by a paired median of 24.1. Wider converters improved conversion for both bots. Planner score changes varied widely.

Pass 3 compared two reach sizes. It did not isolate the value of moving anything at all. Movement counts the same P repeatedly. It can take stock away from cells with converters. The example mover pulls into its own cell. Outward transfer spends only the source cell's available P in engine target order. It does not choose a preferred recipient.

## Decisions to preserve

- Sustain uncapped growth. Terrain can make spreading worthwhile. Keep existing Shape D and the current one-charge rule. Only the Mc captured at firing is eligible for depletion.
- Trees alone convert. Only P moves. Keep scarce living generation, strong transport and Alder's current role. Direct automatic removal qualifies within an eligible species' window. Leave the experimental roster free of sacrifice traits.
- Keep ordinary legacy 4 as the control. The final legacy, depletion rate, ranges, species roster and transport rules remain open.

## What would inform the next decision

Compare the same initial boards under each direction. Measure P converted, how much Mc productive fires spend, and Vitality. Use no movement as a control. Report where P ends up when no later fire benefits. Check whether apparent improvements come from fixed cell order, larger conversion capacity or different placements. Present losing as well as winning examples. Results describe these bots and fixtures only.
