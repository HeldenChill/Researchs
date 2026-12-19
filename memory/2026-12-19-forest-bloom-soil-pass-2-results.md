# Forest_Bloom · Soil v1 pass 2 results · 2026-12-19

**Resume here.** The [pass 2 handoff](2026-12-19-forest-bloom-soil-pass-2-opus-handoff.md) is done. Read the [report](../prototypes/forestbloom-sim/experiments/soil-v1/pass-2/REPORT.md). Branch `feat/forestbloom-soil-v1`, not merged, not pushed. 176 tests.

- Candidate δ 0.5 to 0.75 for land and transport. Inconclusive for spreading and sacrifice. Default unchanged at 0.25.
- **Pass 1 was too strong** in saying concentration always wins. Spreading wins when the budget is plentiful and cells multiply each other. Legal plans managed it only at δ 0.25.
- **Charge timing:** Mult converted in the same wave as a timer-fired head is charged before any fire uses it. From δ 0.5 a 0.5 per season converter is worth nothing on such a head. Diagnostic switch `soilChargeCaptured`, off by default.
- Scarce generation makes a neighbouring reserve decide which land wins. Full games hide this: Alder and deaths supply Potential, and over 80% of it is never reached.
- Sacrifice hook `genome.sacrifice = { factor, minAge }`, unused by any roster. A low minimum age opens repeated harvest.

**Waiting on the owner:** the four questions in the report, charge timing first.
