# Forest_Bloom · Soil Language v1 · 2026-12-19

**Design record.** Resume from the [simulation session](2026-12-20-forest-bloom-soil-simulation-session.md). Owner approved the consolidated [Soil Language v1 design](../docs/superpowers/specs/2026-12-19-forest-bloom-soil-language-v1-design.md) and requested an [Opus implementation handoff](2026-12-19-forest-bloom-soil-opus-handoff.md). Documentation only this session. Shape D was already on main at cc107db. The [earlier scoring session](2026-12-19-forest-bloom-score-formula-session.md) and old tracker bench provide history.

## Why we chose this

The owner worried about too many readings per cell. Shape D already gives identical soil improvements different values depending on where points flow back. We kept deliberate cultivation (SF-15) and chose **stored potential** as the language and **building Mult directly** as the player's objective. These were separate questions. The earlier nutrient, moisture and organic matter model is retired for v1.

## Decisions to preserve

- Permanent natural Mult plus spendable cultivated Mult. Display their sum and Potential. Inspect for the split.
- Fixed charge after a productive fire, including positive relays and timers. No charge for zero base plus zero absorbed. Multiple wakers still mean one charge.
- Trees alone convert. The five follow-up choices were B, A, A, C, C. Living abilities and death deposit Potential. Only Potential moves. One universal conversion ratio. No upper caps. Both natural Mult and starting Potential vary geographically.
- The choice to leave soil uncapped does not settle the earlier question of overall scoring spikes or Yew balance. Avoid changing scoring or rosters to hide experimental results.

## Next at the time of approval

Opus implements the simulator experiment after review of the written design. Numerical values, timing conventions for concurrent actions, inheritance schedules and map generation remain experimental. Verify accounting before judging balance. Human readability and the profitability of deliberate sacrifice remain open.
