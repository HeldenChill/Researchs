# Core run and seed shop: implementation plan

> **For agentic workers:** carried out inline with superpowers:executing-plans, task by task. Owner: "implement it in demo too".

**Goal:** a run of 5 rounds with rising targets and a seed shop, inside the pixel page.

**Architecture:** the run is a pure module, `src/run.js`: it takes a run, a deck and a score and gives new ones. `hand.js` learns to deal from a pool and to pay any price. `breach.js` only draws the run and calls it. A headless bot plays the same modules to set the targets.

**Tech stack:** plain ES modules, esbuild (`build.mjs`), Node `assert` checks, puppeteer-core with the installed Chrome.

**Spec:** [design](../design/2026-12-25-forest-bloom-core-run-and-shop.md)

## Global constraints

- 5 rounds of 4 turns. Reward 3 seeds. Start pool: Aspen, Birch, Oak, Maple, Linden, Sequoia. The first hand holds Aspen.
- Prices in seeds: tree 2, Rich ground 3, rule 5, remove 2, new offers 1 and 1 more each time. Pinned seeds never pay.
- Rich ground: 4 soil, once per cell. Remove: once per shop, the pool keeps at least 5.
- Free play keeps today's numbers, cards and pictures. `forestbloom-sim` is not changed.
- One Node process at a time through `capped.ps1`, 45%, Chrome runs 35%, builds with `GOMAXPROCS=1`. Stop on an owner heat warning.
- No commit until the owner asks.

## Review focus

1. **Next year or Undo pressed while the last year of a round is still being told:** the shop opens, no fifth turn is played, nothing goes back past the round. (Task 4)
2. **Keys and look changes while the shop is open:** Q, W, E, 1 to 9 and Replay do nothing to the board. (Task 4)
3. **A score shown as equal to the target passes:** compare the rounded score, as shown. (Task 1)
4. **Things bought must work on the next hand:** the hand is dealt when the shop closes, not before. (Task 1)
5. **A fourth card has a key that is free:** `T`, because `R` turns the 3D board. (Task 4)

---

### Task 1: rules of the run

**Files:** modify `prototypes/keycap-flat/src/hand.js`, create `src/run.js`, create `run-check.mjs`.

**Produces, `hand.js`:**
- `open(seed,{bare,pool,must})`: `pool` = kind numbers to deal from, default all 14. `must` = kind the first hand has to hold.
- `add(deck,cards,born=deck.year)`, `payers(deck,id,price=cost(deck))`, `pay(deck,price)` gives the same deck when seeds are short, `redeal(deck,seed)`.
- `deck.size` (default 3) and `deck.free2`: with it the second planting costs 0, the third still 2.

**Produces, `run.js`:** `ROUNDS`, `TURNS`, `REWARD`, `TARGETS`, `PRICE`, and
- `start(seed)` gives `{run,deck}`; `run={seed,round,turn,state,offers,rich,removed,rerolls}`, `state` is `play`, `shop`, `won` or `lost`.
- `luck(run)`: base number for the luck of a round, different in every round.
- `endTurn(run,deck,score,targets=TARGETS)` gives `{run,deck}`. On turn 4 it judges. A shop starts with an empty hand and 3 awake seeds.
- `priceOf(run,what)` and `buy(run,deck,what,arg)` gives `{run,deck,soil?}` or `null` when it is not possible. `what`: `tree0`, `tree1`, `land` (arg `{cell,soil}`), `rule`, `remove` (arg kind), `reroll`.
- `leave(run,deck)` gives `{run,deck}`: next round, new hand from the pool.

- [ ] Write `run-check.mjs`: start pool and Aspen in the first hand over 200 seeds; a loss at one point under the target and a pass at `target-0.4`; three awake seeds after a pass; win after round 5; every price, a short store changes nothing, a pinned seed stays; a bought tree, a fourth card and the free second planting work in the next hand; Rich ground twice on a cell is refused; removing stops at 5 trees and at once per shop; new offers cost 1, 2, 3 and keep the rule; old decks and runs are not changed.
- [ ] Run it, expect FAIL (no `run.js`). Write the code. Run `run-check.mjs` and `hand-check.mjs`, expect both OK.

### Task 2: targets from bots

**Files:** create `prototypes/keycap-flat/run-bot.mjs`, evidence in `run-bot.jsonl`, set `TARGETS` in `src/run.js`.

- Bot: for each card it may play and the 6 free cells with most living neighbors, points of the planting plus the next year. It plays the free card always, a paid one only for points. `breeder` also plays stored seeds. `plain` never plants Linden or a stored seed.
- Shop bot: buys from left to right what it can pay: tree, tree, land (living tree with most neighbors), rule.
- **Produces:** `choose(deck,board,soil,luck,kind)` gives `{id,cell}` or `null`, `shopping(run,deck,board,soil)`.
- [ ] Time 2 games. Then 60 seeds for each bot with no targets, saved game by game.
- [ ] Targets: the totals at which 90, 80, 70, 60 and 50 of 100 pooled games are still in the run, rounded to two digits, always rising.
- [ ] Play them again on 60 other seeds. Write passes per round, wins per bot and seeds at each shop into the design. If `plain` wins under 1 in 10, raise the reward to 4, measure once more, then report.

### Task 3: page, the run

**Files:** modify `src/breach.js`, `src/breach-page.html`.

- [ ] **Start run** button beside New game. New game and free play leave the run. In a run only cards can be planted, "All trees" is hidden.
- [ ] Plate: round, a bar that fills with the shown score, the target, four dots for the turns.
- [ ] `endTurn` is called when the fourth year has been told, never by Replay. `past` is emptied then. The run is part of what Undo restores inside a round.

### Task 4: page, shop and end

- [ ] Shop panel over the board, the seeds stay visible below and can be pinned. Offers as pixel cards with name, rule sentence and price in gold seeds; what cannot be paid is dark. Land: the panel steps aside, the player taps a cell, Escape brings it back.
- [ ] End panel for a win and a loss: total against target, round, best move, New run.
- [ ] Create `run-page-check.mjs` (hidden Chrome): a loss by four empty years; a passed round played with the bot's own moves, page score equal to the bot's; buy a tree, pin, land on a cell, reroll, next round with a hand from the pool; Review focus 1, 2 and 5; no page errors; pictures at 1280×760 and 390×800.
- [ ] Build, run `run-page-check.mjs`, then `cards-check.mjs` once, because the hand was changed. Look at the pictures.
- [ ] Note in `memory/`, line in `CLAUDE.md` and `AGENTS.md`.

## Done, 2026-12-25

All four tasks are built. Changes against the plan: `run-page-check.mjs` has a part that plays a whole winning run by clicks, `lost`, `shop`, `land`, `told`, `won`, `cells`, `phone`. `cards-check.mjs`: parts `hand 1366` and `moving` fail under a 30% cap, on the committed page too. Everything else in it passes. Not run: `breach-`, `life-`, `view-check.mjs`, and the run in 3D.
