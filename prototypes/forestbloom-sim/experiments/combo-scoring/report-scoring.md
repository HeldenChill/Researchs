# Scoring modes in the engine: today, CS-1, D (2026-12-19)

Engine: `src` with `cfg.scoring` (`today` | `cs1` | `d`; `d` also makes each tree fire once). All 11 reaction trees, Yew range 2 cross (the lab rule), Aspen hears only beside itself. 5 bots × 10 seeds × lifespan ×1/×2/×3 × 3 scorings = 450 games. Full table: `scoring-results/summary.md`. Raw games: `scoring-results/life*.jsonl`. Rerun: `node report-scoring.mjs 1|2|3 > scoring-results/lifeN.jsonl`, then `node report-scoring.mjs sum scoring-results/*.jsonl`.

- **scorer** is the new bot. For each placement it tries every hand card on nearby cells on a copy of the game, and keeps the planting whose reaction scores most under the scoring in use. It looks at the immediate reaction only, with no season lookahead. It pays seeds for an extra placement only when that planting scores.
- The four old bots ignore the score. Under today and CS-1 they play identical games; D changes the game only through fire once.
- Cross-check: the engine's D matches the lab (example board 800) and `report-d` (farmer 30K / 64K / 241K).

## Medians (Vitality per game)

| Bot | x1 today / CS-1 / D | x2 today / CS-1 / D | x3 today / CS-1 / D |
|---|---|---|---|
| farmer | 13K / 23K / 30K | 71K / 283K / 64K | 158K / 838K / 241K |
| network | 3.4K / 3.9K / 3.3K | 8.1K / 11K / 9.7K | 12K / 14K / 11K |
| spreader | 3.3K / 3.3K / 4.4K | 14K / 18K / 16K | 71K / 228K / 48K |
| saver | 4.2K / 4.4K / 3.6K | 11K / 17K / 10K | 21K / 36K / 30K |
| **scorer** | 7.2K / 11K / 7.7K | 23K / 59K / 26K | 50K / 59K / **82K** |

## Findings

1. **D stays near today for ordinary play.** The median is 0.7 to 1.9 times today. CS-1 reaches up to 5.3 times today (x3 farmer, 838K). D removes most of CS-1's inflation.
2. **A player chasing D can still find a spike.** The x3 scorer is the only case where D beats both other scorings: median 82K, best game 1.71M. In one game, a single run gave 69% of the whole game's Vitality. The next worst share under D is 38%; under CS-1 it is 51%. Deep builds do pay out, sometimes all at once.
3. **CS-1 makes plantings swallow the score; D does not.** The planted share under CS-1 is up to 81% (x3 farmer). Under D it is 6 to 46%. The 46% case is the x1 scorer, the bot that plants on purpose.
4. **Under D, Yew gives the most value, not Aspen.** The trees that start reactions: Yew gives 27 to 57% of the value, Aspen 10 to 43%. Under CS-1, Aspen gives up to 70% (x3 farmer). Aspen is still the hub of the single biggest combos (`report-d`), but its share of the whole game falls by about half. Yew fires every season on its own timer, and under D each lone fire keeps its own multiplier.
5. **Hybrids matter for network and saver.** Bred trees give 21 to 48% of the value under D (x3 saver, 48%). Breeding stays a real path to points.
6. **Chains are shorter.** The longest run is 4 to 6 waves under D, against 5 to 11 under today. This comes from fire once, not from the D formula.
7. **The scorer bot is short-sighted.** Farmer beats scorer at x2 and x3. Scorer chases the best planting now and never builds a large forest. Use it as a lower bound for a score-chasing player, not as the best player.

## Open for the owner

- Is the x3 spike (one run = 69% of a game, best 1.71M) the payoff for deep builds, or does it need a cap?
- Yew as the main value source under D: intended, or should lone timer fires count less than combos?
- Next step agreed: soil words. Note: soil already enters D through each tree's own multiplier.

Note: CS-1 here is the engine's grouping (root = first waker's root). It differs slightly from `report-d.mjs` grouping by path start, for example x1 farmer 23K here against 26K there.
