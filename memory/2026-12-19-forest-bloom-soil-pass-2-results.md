# Forest_Bloom · Soil v1 pass 2 results · 2026-12-19

**Earlier record.** Resume from the [session overview](2026-12-20-forest-bloom-soil-simulation-session.md). The [pass 2 handoff](2026-12-19-forest-bloom-soil-pass-2-opus-handoff.md) is done. Read the [report](../prototypes/forestbloom-sim/experiments/soil-v1/pass-2/REPORT.md). Branch `feat/forestbloom-soil-v1`, not merged, not pushed. 176 tests.

- Candidate δ 0.5 to 0.75 for land and transport. Inconclusive for spreading and sacrifice. Default unchanged at 0.25.
- **Pass 1 was too strong** in saying concentration always wins. Spreading wins when the budget is plentiful and cells multiply each other. Under the original timing legal plans managed it only at δ 0.25.
- **Owner approved B for timing.** Soil v1 now charges only Mc available at the firing wave's snapshot. A conversion in that wave survives the charge. A later wave can use and spend it. Default `soilChargeCaptured: true`. The 24-season timer fixture at δ 0.75 scores 355 instead of 240.
- **Reproduction.** Pass 1 and pass 2 baseline scripts preserve the historical timing. Use `CAPTURED=1` for pass 2 land, legal spreading, sacrifice and games with the new rule. The original manifest records commit `40dce3d`. The 600 saved games used the former rule.
- Scarce generation makes a neighbouring reserve decide which land wins. Full games hide this: Alder and deaths supply Potential, and over 80% of it is never reached.
- The original sacrifice experiment used a minimum age only. A low minimum age opens repeated harvest.

**Question 2 approved (A).** Keep the current rules. Geography giving spreading a situational advantage is sufficient. Under the approved timing spreading won [7 of 45 legal comparisons](../prototypes/forestbloom-sim/experiments/soil-v1/pass-2/results/captured-legal.md), all with starting P split across both cells. At δ 0.75 it won at 6 and 8 seasons, then lost by 5 Vitality at 12.

**Question 3a approved (B).** Each eligible species defines its own sacrifice window. The simulator uses inclusive ages in seasons, with optional `maxAge` alongside `minAge` and `factor` in `genome.sacrifice`. Outside the window the normal deposit applies. Omitting the upper limit preserves pass 2 behavior. No roster species, specific ages or factors have been selected.

**Question 3b approved (A).** Automatic removal earns the sacrifice bonus when it directly removes an eligible tree inside that species' window. Natural death and secondary blight never earn the bonus. The simulator already follows this rule.

**Question 4 approved (C).** Compare reduced ordinary death deposits and improved access before choosing. [Pass 3 results](../prototypes/forestbloom-sim/experiments/soil-v1/pass-3/REPORT.md) cover 810 games with captured timing. Halving deposits reduced median paired conversion at all three rates. Wider converters improved use of Potential, with mixed planner score changes. Recommendation pending owner decision is to retain 4 and test where movers deliver P. No balance changes adopted.
