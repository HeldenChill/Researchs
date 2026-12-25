# Forest_Bloom · Core run and seed shop · 2026-12-25

**Resume here for the core game.** The [pixel page](../docs/explorations/forest-bloom-word-game/breach-trees.html) has a **Start run** button: 5 rounds of 4 years, a target in each, a shop between them, seeds are the money. [Design and measured targets](../.cursor/plans/design/2026-12-25-forest-bloom-core-run-and-shop.md) · [plan](../.cursor/plans/implement/2026-12-25-forest-bloom-core-run-and-shop.md).

- **State:** built and checked by Claude, **not played by the owner**. Not committed when written, ask git.
- **First thing to do:** ask what happened in the owner's first full run: did they want the next round, was the shop a real choice, were the targets fair.
- **Owner, in order:** goal is clear chains, not more answers ([direction](2026-12-25-forest-bloom-event-feedback-session.md#direction-from-the-owner-2026-12-25-newest)); is the set enough for a game from start to end; "when target reach, i want a shop like balatro"; "use seeds as money"; "approve"; "implement it in demo too".
- **Claude's calls, not the owner's:** the start pool, prices, 3 seeds per target, targets, round length, and "second planting free" means costs of 0, 0, 2, 3.
- **Added the same day:** reaching a target for the first time also gives a [card style](2026-12-25-forest-bloom-card-words-session.md#in-the-game-window-1-and-card-styles-as-rewards) (`PRIZE` in `run.js`). Looks only, no effect on play.
- **Later:** four scoring lessons (owner chose them), one of the five feedback sets in the game, interest, selling, packs, region upgrades.

## Files in `prototypes/keycap-flat`

| File | What |
|---|---|
| `src/run.js` | Rules of the run and the shop, no page. `TARGETS` and `PRICE` are at the top |
| `src/hand.js` | Now also deals from a pool, any hand size, pays any price |
| `src/breach.js` | Target plate, shop, end. `quest` is the run, null in free play |
| `run-bot.mjs`, `run-bot.jsonl` | Two bots and their 320 games |
| `run-check.mjs`, `run-page-check.mjs` | Rules, and the page by clicks |

## Traps

- **The next hand is dealt when the shop closes.** Dealt before, a bought tree would only show a year later.
- **`past` is emptied at a shop, so luck needs its own base per round** (`luck()` in `run.js`), or every round repeats the same luck.
- **The page adds rounded points step by step.** A headless count has to do the same to match.
- **A new button in the top row can push plates over cells.** The part `cells` checks four window sizes.
- **CPU:** the cap of 45% let the bots reach 93% for a second, 7 seconds over 70%. Use 30%, and 25% for Chrome.
