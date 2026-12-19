# Soil v1 pass 3 · Death deposits and access

**Recommendation — retain ordinary death deposits at 4 for the next round.** Halving the deposit reduced how much Potential both bots converted at all three depletion rates. Widening converter reach let them use more Potential. The evidence for a consistent score gain is mixed. No gameplay defaults or roster entries changed.

## What changed at δ = 0.75

Each entry is the median change against the same seed's baseline. Vitality uses the percentage change in each game. Converted P uses absolute units. The [full tables](results.md) include ranges, histories, all rates and all groups.

| Trial | Farmer converted P | Planner converted P | Farmer Vitality | Planner Vitality |
|---|---:|---:|---:|---:|
| Half death deposits | −8.8 | −12.1 | −0.1% | ≈0% |
| Wider converters and movers | +72.8 | +39.6 | +3.8% | +15.2% |
| Half deposits and wider reach | +55.4 | +35.8 | +3.2% | −1.1% |
| Wider converters alone | +108.1 | +79.5 | +5.2% | −5.2% |
| Wider movers alone | −24.1 | −6.3 | −0.8% | ≈0% |
| Both wider at matched interior capacity | +23.0 | +20.5 | −0.3% | −1.2% |

**Supply.** The farmer left less P unused after halving deposits because less P entered the board. Its median number of cells targeted by converters stayed at 32.5. Halving deposits never raised its score in any of the 30 seeds at any tested rate. The planner's score response varied.

**Access.** Widening converters alone increased the farmer's targeted cells to a median of 49. The median unused share fell from 84.1% to 75.3%. Farmer Vitality rose in all 30 seeds at each rate. The planner at δ = 0.75 had six wins and six losses. Its paired changes ranged from −72.1% to +103%. The planner's draws and boards diverged in all 12 of those pairs. The small sample supports testing broader conversion further, with no clear reason to adopt a specific radius yet.

**Transport.** The example mover pulls P into its own cell. Widening it alone raised median farmer movement from 264 to 479.3 P but reduced conversion. Movement counts repeated transfers of the same P. Test delivery to a converter or a productive cell before increasing pull range. Wider reach also increases throughput. Matching maximum throughput on interior tiles reduced the combined intervention's effect considerably.

## Method

810 simulated games across δ = 0.25, 0.5 and 0.75. Shape D, captured Mc charges, k = 0.25. Baseline uses the pass 2 scarce experimental roster with Alder unchanged, deposit 1 every two seasons, transfer 2 and conversion 1 per target per season. No sacrifice traits were assigned. Ordinary legacy is 4 for all trees, or 2 in the half treatments, with the existing age and removal schedule.

- Farmer played 80 seasons on seeds 1201–1230. Placements and hands matched across treatments within each seed and rate.
- The pass 2 eight-season planner played 40 seasons on seeds 1201–1212. Same starting seeds, adaptive placements, two imagined futures with farmer follow-ups. The same seeds recur across rates. These are exploratory comparisons.
- The main four groups were baseline, half, wide and both. Wide adds diagonals to the example converter and mover, expanding their maximum targets from 5 to 9 and 4 to 8 respectively. Rates per target stay fixed.
- Farmer diagnostics varied one reach at a time and tested both wider with 5/9 P conversion and 1 P transfer per target. This matches maximum per-activation throughput on interior cells. Borders, local availability and hybrids can change actual throughput. After seeing farmer results, the same three diagnostics ran on the planner at δ = 0.75 using the same seeds. These are follow-ups, not independent confirmation.

## Reproduce

From this directory with Node 24.2 or later, run the commands below. The two runs regenerate [774 primary and farmer records](games.jsonl) and [36 planner follow-ups](followup.jsonl). The summary checks the planned cases, matching starting supply, farmer boards and hands, halved death deposits and conservation.

```sh
node check.mjs
node run.mjs
node run.mjs --followup
node summarize.mjs
```
