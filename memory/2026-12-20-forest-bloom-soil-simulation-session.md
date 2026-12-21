# Forest_Bloom · Soil simulation session, passes 1 to 5 · 2026-12-19 to 20

**Historical Soil v1 record.** [Resume the later session](2026-12-20-forest-bloom-dead-paths-session.md) for deliberate cell and regional upgrades, and the separate dead-path study. The richness comparison below is parked. Commit `8a3c343` subsequently included passes 3–5 and distribution on main.

The owner wants players to adapt their forest to the land **and** reshape land for future trees. Keep the rules easy to predict. The [pass 5 review](2026-12-20-forest-bloom-soil-pass-5-results.md) holds the evidence, open choices and proposed next comparison. See [playbook v3.36 and v3.37, section 4](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md) for the methods.

**Working agreement.** Owner and Codex lead design and interpret results. Claude Opus implements and runs simulations from a handoff. When the owner asked why Codex was implementing during the distribution discussion, Codex stopped and handed the unfinished work to Claude. For progress requests, check saved outputs and report what is complete. For completion requests, verify the work. Leave implementation to Claude unless the owner changes the assignment. A proposal to compare variants leaves the final rule open.

## Checkout at the time of the soil study

- Branch `feat/forestbloom-soil-v1`, not merged, not pushed. Last commit `40dce3d` (pass 2). **Passes 3, 4 and 5, the charge timing change and `src/distribution.js` exist only in the working tree.** A clean checkout lacks them.
- Final review passed 211/211 tests. Claude also reported the same scalar-soil hash as `main` over 60 games. The [pass 5 manifest](../prototypes/forestbloom-sim/experiments/soil-v1/pass-5/MANIFEST.json) identifies the experiment files beyond the commit.
- Claude built pass 1, 2, 4 and the completion of 5. Codex worked on the δ sweep, timing change, sacrifice window, pass 3 and the first part of 5.

## What each pass settled

| Pass | Question | Result |
|---|---|---|
| [1](../prototypes/forestbloom-sim/experiments/soil-v1/REPORT.md) | Does the language work? | Yes, books balance. Mult grows without end when k × income beats δ × fires |
| [2](../prototypes/forestbloom-sim/experiments/soil-v1/pass-2/REPORT.md) | When do land, spreading, moving and sacrifice win? | Each can. δ 0.5 to 0.75 was a candidate for land and transport under the earlier timing |
| [3](../prototypes/forestbloom-sim/experiments/soil-v1/pass-3/REPORT.md) | Smaller death deposits or wider access? | Halving deposits cut conversion. Wider converters raised it |
| [4](../prototypes/forestbloom-sim/experiments/soil-v1/pass-4/REPORT.md) | Does moving Potential help? | Pull cut the farmer's conversion in 59 of 60 comparisons. Plain push did little |
| [5](../prototypes/forestbloom-sim/experiments/soil-v1/pass-5/REPORT.md) | Is distribution worth its complexity? | Little gain on current land. Trees-only concentrates P. Sharing with empty cells can prepare the next planting. Weights have little support |

## How the decisions developed

1. [Soil Language v1](2026-12-19-forest-bloom-soil-language-v1.md) kept the cell readable. Show total Mult and stored Potential (P). Inspect to see permanent natural Mult (M0) and cultivated Mult (Mc). Living abilities and deaths deposit P. Only P travels. Only trees convert P to Mc at a shared rate k. Shape D already rewards a different placement according to where points flow back through the chain.
2. [First build and owner review](2026-12-19-forest-bloom-soil-v1-build.md) led to a [six-rate sweep](../prototypes/forestbloom-sim/experiments/soil-v1/results/delta-sweep.md) from δ 0.25 to 1.5. At 0.75, natural Mult won early and P won later in one fixture. The owner wanted situational spreading, scarce production, useful transport and deliberate sacrifice for certain species. The [pass 2 handoff](2026-12-19-forest-bloom-soil-pass-2-opus-handoff.md) tested when these choices could reverse.
3. [Pass 2 review](2026-12-19-forest-bloom-soil-pass-2-results.md) caught a timing problem. The head could pay for Mc that it had never used. Charging only Mc present at the firing snapshot raised one 24-season example from 240 to 355. With this change, [spreading won 7 of 45 legal comparisons](../prototypes/forestbloom-sim/experiments/soil-v1/pass-2/results/captured-legal.md), all on split starting stock. The owner accepted that niche. The original 600 games retain the earlier timing.
4. Pass 3 separated excess supply from poor access in 810 games. At δ 0.75 wider converters alone increased median converted P by 108.1 for the farmer and 79.5 for the planner. Their median score changes had opposite signs (+5.2% and −5.2%). Retaining ordinary death deposits of 4 was an experimental baseline. The [pass 4 handoff](2026-12-19-forest-bloom-soil-pass-4-opus-handoff.md) asked where moved P went.
5. [Pass 4 review](2026-12-19-forest-bloom-soil-pass-4-results.md) checked 504 rows. Push improved farmer score in 29/60 comparisons at δ 0.75, including 21 where conversion fell. Scarce stock exposed a traversal bias (51.5% north, 9.6% south in one setting). The owner chose ability-defined eligibility and allocation, a shared budget, then matched tests of equal, single and weighted allocation with ability-specific weights.
6. The owner then asked why transport was needed at all. Moving P can connect a reserve to a productive site or prepare a future site. A local depositor plus converter can also reshape land. The owner preferred equal sharing across all neighbouring cells for readability and requested evidence before choosing more detailed rules. Claude audited the partial implementation and completed pass 5. The final review kept both equal variants open.

## Owner decisions in force

- Endless growth from sustained cultivation is wanted. No caps.
- Spreading may win only in some terrain. That is enough.
- Keep living production scarce relative to transport if transport stays. This is design intent. Alder deposits 1 P on each neighbouring occupied cell every two seasons.
- Charge up to δ of captured Mc once per productive activation, including positive relays and timers. Multiple rules or wakers in that activation share the charge. Zero contribution costs nothing. Same-wave conversion survives for a later wave.
- Each eligible species sets its own inclusive sacrifice window. Direct removal, including automatic removal, counts within the window. Natural death and secondary blight never earn the bonus. Ordinary deposits apply outside the window.
- Each activation of a transfer ability shares one budget across eligible destinations. More reach cannot increase it. Abilities can specify receivers and allocation. Approval to compare weighted methods left their formulas and adoption open.
- Players should both adapt to the land and reshape it. Distribution must not distract from that.

The simulator default δ remains 0.25. k, δ, ordinary death deposits, sacrifice traits, map richness, ranges, roster and transport remain balance or design questions. No change to Shape D or final roster was approved here.

## Claims that were corrected

| Earlier claim | Correction |
|---|---|
| Stacking one cell always wins (pass 1) | Spreading wins when the budget is large and cells multiply each other (pass 2) |
| High δ makes the chain head a poor place to cultivate | Partly an artefact: fresh Mult was charged before any fire used it. The owner changed the timing |
| Land and transport thresholds in pass 2 | Measured with the old timing. Use `CAPTURED=1` for the new one |
| Equal split loses 119 of 120 land comparisons (early pass 5) | That board gave the mover one useful neighbour out of four |
| Every distribution rule ties in the planning game (pass 5) | Ceiling effect from unlimited scorers. A second test separated them |

## Useful numbers

- At k 0.25 and δ 0.75, one extra P typically contributes a quarter of the target's base points once. A mover draws from its own cell. Current maps start with up to 8 P per cell. Later deposits can increase that stock.
- When conversion adds more Mc per season than productive activations spend on each of L cells, the tested Shape D chain's **per-season** score grows approximately as time to the power L.
- Planning for the terrain was worth a median 30.9% to 33.6% over a terrain-blind plan across the settings tested.
- In the original pass 2 full games, 83% to 93% of P stayed unused, mostly where no converter ever aimed.

## Where to resume

Claude recommended equal sharing among neighbouring trees if transport stays. Codex recommended parking weights and testing soil richness first, preserving the owner's all-cells preference as a comparison. The owner has yet to choose. Start from [the matched comparisons and open questions](2026-12-20-forest-bloom-soil-pass-5-results.md). No follow-up run has been commissioned.

## Not established

Nothing here shows what people notice, understand or enjoy. Most evidence comes from simple bots, small boards or simplified cards.
