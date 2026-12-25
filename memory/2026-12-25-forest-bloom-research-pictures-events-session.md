# Forest_Bloom: report recheck, research page as pictures, the other events

Session of 2026-12-25, after the [tree groups](2026-12-25-forest-bloom-tree-groups-session.md) and [event feedback](2026-12-25-forest-bloom-event-feedback-session.md) sessions. Bot games only; no person has played any new tree.

## Resume here

- **Git:** branch `research/game-product`, last commit `4844571`, level with origin. Everything below was uncommitted when written and is committed since, in `d76aa2b` (on `main`, checked 2026-12-25).
- **Goal changed after this session:** the owner does not want more answers, but clear chains. See [the direction](2026-12-25-forest-bloom-event-feedback-session.md#direction-from-the-owner-2026-12-25-newest). The run suggested below is dropped as a next step.
- **First thing to do:** ask what comes next. The suggested next run is `birth points` for Birch **together with** `planting waker` for Yew on new seeds. The two were never played together.
- **Page:** [research part of the explainer](../docs/explorations/forest-bloom-word-game/ForestBloom-Word-Game-Explainer.html#research). The owner has not judged the animations yet.
- **The set in the game did not change.**

## Owner, this session

- "too much text make me hard to understand": asked for diagrams and animation.
- Asked what the three swaps are, what Planting waker does, and whether the newest research only studied planting. Then: "research the other events too: death, birth, clearing, wake", and "yes, add for me" to putting it on the page.

## 1. Recheck of the tree groups report

25 tables were rebuilt from saved games. Nearly all match. Four things do not, and **none is fixed in [REPORT.md](../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md)**:

1. **The winning planting set kills long chains** (Maple on planting for Elder, planting breeder for Yew). New seeds, farmer: chains of 4+ 1.91 to 0.00 a game, games with any 4+ 76 of 100 to 0 of 100, 5+ 0.35 to 0. Network: 1.39 to 3.85, but in fewer games (51 to 39). The Tree sandbox section shows only chains of 3+. No pass rule counted length.
2. "The price stops the breeding loop, 78 to 4.3 times" is seeds 1 to 20 only. On seeds 21 to 40 the same rule gives 49 times.
3. "1 of 80 games above 10 times the middle one" holds with one middle over 40 seeds per bot. By the pass rule's own measure (20 seeds at a time) there are two: 10.8 and 55 times.
4. `node connect-report.mjs` no longer gives its published table: it reads today's trees, so Walnut shows `NaN` and Willow is gone.

Not checked then: no tests run, no game replayed, some side numbers in the text, "rich soil makes it".

## 2. Research part of the page, as pictures

Source in `prototypes/forestbloom-explainer` (the HTML in `docs/` is built from it). Films `src/scenes/res-answer.tsx`, `res-chain.tsx`, `res-map.tsx`, small diagrams in `src/research.ts`, old tables in one closed drawer. Numbers are counted by `research-data.mjs`; `test/research.test.mjs` holds them.

**Three one-tree swaps keep chains of 4 and 5 for both bots** and answer more plantings (farmer, seeds 1 to 20; today 27 in 100 and 2.15 chains of 4):

| Swap | Answered | Chains of 4 |
|---|---|---|
| Planting breeder for Birch | 45 | 2.75 |
| Planting waker for Birch | 47 | 2.70 |
| Planting waker for Yew (Claude's pick) | 48 | 2.40 |

Picked after looking, out of 192 sets, 20 games each: **not confirmed**. Claude first said two swaps, having read only the top five of a list; the rule over all sets gives three.

## 3. What Planting waker does

Planted beside it: it wakes the 8 cells around. A woken tree does its job now. **Only some trees answer:** Oak, Linden, Walnut, Strangler Fig, Yew, Alder, Maple, Sequoia (timers) and Hawthorn (it listens for a wake). Birch, Aspen, Rowan, Elder, Cypress do nothing. A woken Fig takes its 2 years at once, a woken Linden gives a birth. Walnut's wake costs each woken tree a year; the waker's is free. Birch is the only tree of the set that boosts, Yew the only one with a cross reach.

## 4. The other events: death, birth, clearing, wake

[Design and predictions](../.cursor/plans/design/2026-12-25-forest-bloom-other-events.md) · [Report section "Other events"](../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md#other-events-death-birth-clearing-wake) · `experiments/tree-groups/events.mjs` (`node events.mjs 1`, `2`, `report`) · saved games `evidence/events.jsonl` (6,040).

**Today each of the five events has exactly one tree that hears it:** planting Aspen, death Rowan, clearing Elder, birth Cypress, wake Hawthorn. The winning planting set removed Elder, so nothing heard a clearing.

| Event | Times a game, farmer | Answered today, farmer | Best set | Farmer answered | Verdict |
|---|---|---|---|---|---|
| Planting | 137 | 28% | studied before | | |
| Death | 125 | 29% | death breeder for Strangler Fig | 46% | fails: score × 0.60 network, long chains farmer |
| Birth | 68 | 33% | **birth points for Birch** | 55% | **passes** (network 33 to 44, score × 1.13 and × 0.95) |
| Clearing | 35 | 28% | clearing breeder for Birch | 47% | near miss: score × 0.78 network, limit 0.8 |
| Wake | 1,050 | 41% | wake points for Birch | 44% | passes, too small to matter (+2 and +6 points) |

**Birth points:** when a tree is born beside it, 30 points to one tree of each group around it. **Planting breeder:** planted beside it, it makes a child seed with its oldest neighbour.

Three of the four want Birch's place; only one can have it. Clearing breeder and death breeder together also fail (network score × 0.53). Predictions: clearing rarest and about 3 in 10 were right; death, birth and wake levels were wrong, and so was "a waker raises death most" (the breeder did).

## 5. Page: "Not only planting"

`src/scenes/res-events.tsx` (rows of ten squares, then the best tree per event, then who wants Birch's place) and two tables in the drawer. 32 tests pass (`research`, `today`, `vocab-page`, `events`), no console errors, nothing wider than a 390 px screen. Engine: `src/waves.js` calls an optional `state.onEvent`; 332 of 332 simulator tests passed after it.

## CPU budget, honestly

- One page build reached **122%** of one processor for a second (esbuild threads). `GOMAXPROCS=1` gave 55%. **Set it for every build.**
- One screenshot run touched **70%**: it used the 45% cap although Chrome runs need 35 to 40.
- Stage 2 of the events run: the pacer logged 907 ms in one second at start and paused once.
- Game speed for planning: about 4,800 farmer and network games in 5 minutes under the cap.

## Not checked

- No person has played or watched: whether the animations are understood is unknown.
- Phone: no overflow, but text inside the films is very small.
- The chains of 4 and the three single swaps are on the page, not in REPORT.md.
- Reduced-motion readers get paused films that start nearly empty.
