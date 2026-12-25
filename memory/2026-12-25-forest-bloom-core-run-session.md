# Forest_Bloom · Core run and seed shop · 2026-12-25

**Newer rules since 2026-12-26:** cards are the only money, the player chooses which ones pay, and the targets are 300, 2,500, 8,000, 18,000, 35,000. See [Cards pay for planting](2026-12-26-forest-bloom-cards-pay-session.md#resume-here). What this note says about seeds, prices and targets is history.

**The shop changed later the same day:** two land offers, 15 grounds, new prices, see [Grounds for the shop](2026-12-25-forest-bloom-grounds-session.md). The round targets were the same until the easier start below.

**Resume here for the core game.** The [pixel page](../docs/explorations/forest-bloom-word-game/breach-trees.html) has a **Start run** button: 5 rounds, 6 years in the first two and 4 after that, a target in each, a shop between them, seeds are the money. [Design and measured targets](../.cursor/plans/design/2026-12-25-forest-bloom-core-run-and-shop.md) · [plan](../.cursor/plans/implement/2026-12-25-forest-bloom-core-run-and-shop.md).

- **State:** built and checked by Claude. The owner tried it: "with only 4 turn, it too hard for the beginning". Made easier the same day, see below. Owner on 2026-12-26: **"it quite good now, but still have some problem"** (Linden, seeds as a second currency). Not committed when written, ask git.
- **Next steps** stand in the newer note.
- **Owner, in order:** goal is clear chains, not more answers ([direction](2026-12-25-forest-bloom-event-feedback-session.md#direction-from-the-owner-2026-12-25-newest)); is the set enough for a game from start to end; "when target reach, i want a shop like balatro"; "use seeds as money"; "approve"; "implement it in demo too".
- **Claude's calls, not the owner's:** the start pool, prices, 3 seeds per target, targets, round length, and "second planting free" means costs of 0, 0, 2, 3.
- **Added the same day:** reaching a target for the first time also gives a [card style](2026-12-25-forest-bloom-card-words-session.md#in-the-game-window-1-and-card-styles-as-rewards) (`PRIZE` in `run.js`). Looks only, no effect on play.
- **Later:** four scoring lessons (owner chose them), one of the five feedback sets in the game, interest, selling, packs, region upgrades.

## Easier start, 2026-12-25

`TURNS` in `run.js` is now a list, one number per round. All numbers are Claude's call.

| Round | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| Years | 4, now 6 | 4, now 6 | 4 | 4 | 4 |
| Target | 80 | 2,100, now 600 | 5,200, now 2,500 | 9,300 | 14,000 |

**Why the old targets were wrong:** they came from bots that try cards and cells and know the exact points. Two new bots stand in for a person: `first` puts any dealt card beside any tree, `learning` takes the best of four such tries. Both plant once a year.

Still in after each round, of 100:

| Bot | Old rules (60 games) | Now (25 games, fresh seeds) |
|---|---|---|
| first | 57, 0, 0, 0, 0 | 80, 76, 20, 0, 0 |
| learning | 65, 13, 2, 0, 0 | 92, 88, 60, 4, 0 |
| breeder | about half win | 96, 96, 96, 84, 84 |
| plain | about half win | 100, 100, 100, 84, 64 |

- **More years alone did not help.** With 6 years twice and the old targets, 10 and 27 of 100 passed round 2. The target was the wall.
- **Known next wall: round 4,** 2,500 to 9,300. Left alone because the owner spoke of the beginning. If they get stuck there, try 7,000 (measured: 10 instead of 4 of 100 for `learning`) or lower.
- `node run-bot.mjs fit` still gives targets for the bots that search. Do not copy its first three.
- `GROUND=... measure` keeps 4 years a round, so its rows stay comparable with the old ones.
- On a phone the first shop could cut off its last offer when a tree's text was long. The prize row is slimmer now.

## Files in `prototypes/keycap-flat`

| File | What |
|---|---|
| `src/run.js` | Rules of the run and the shop, no page. `TARGETS` and `PRICE` are at the top |
| `src/hand.js` | Now also deals from a pool, any hand size, pays any price |
| `src/breach.js` | Target plate, shop, end. `quest` is the run, null in free play |
| `run-bot.mjs`, `run-bot.jsonl` | Four bots and their games. `turns` in a row = the years per round it was played with, none = 4 each |
| `run-check.mjs`, `run-page-check.mjs` | Rules, and the page by clicks |

## Traps

- **The next hand is dealt when the shop closes.** Dealt before, a bought tree would only show a year later.
- **`past` is emptied at a shop, so luck needs its own base per round** (`luck()` in `run.js`), or every round repeats the same luck.
- **The page adds rounded points step by step.** A headless count has to do the same to match.
- **A new button in the top row can push plates over cells.** The part `cells` checks four window sizes.
- **CPU:** the cap of 45% let the bots reach 93% for a second, 7 seconds over 70%. Use 30%, and 25% for Chrome.
