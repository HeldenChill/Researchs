# Forest_Bloom · Tree groups, chains, breeding and Fig · 2026-12-25

**Resume here for words and rules.** The work was made on branch `feat/forestbloom-tree-groups` (from `bed915a`) and is now on `main`: `main`, `origin/main` and `research/game-product` are at `c2cb149` (checked 2026-12-25, after the pull at 12:36).

## Resume here (last session of 2026-12-25)

**Newest: tree sandbox, run and waiting for the owner.** Eight new trees of existing words tried in the draw by 8,552 bot games, set unchanged. Only trees that act **on a planting** raise the share of answered plantings (today about 3 in 10). One set passes on new seeds: **planting breeder for Yew, Maple on planting for Elder** (farmer 62%, network 83%). Its cost: bred trees take over for a bot that plants bred seeds, and 3 of 100 network games end with 0 points (today 1). Calm alternative without the breeder (Maple on planting, planting waker, Mushroom) is not tested on new seeds. [Results](../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md#tree-sandbox-which-new-trees-answer-a-planting). The owner then asked for an analysis report: it is the **Research** section of [the explainer](../docs/explorations/forest-bloom-word-game/ForestBloom-Word-Game-Explainer.html) (source `page.html`, `src/research.ts`, numbers counted by `research-data.mjs`), not yet judged by the owner. Nothing committed. **Ask next:** does the owner want to play the winner on the pixel page (needs the two new trees put into the page), or test the calm set first.

**Newest of the day:** feedback for the five events, see [the event feedback note](2026-12-25-forest-bloom-event-feedback-session.md). Resume feedback there.

**Newer, same day:** the page now says who took years and why, see [the page note](2026-12-25-forest-bloom-page-explains-losses-session.md). Resume the page there. Words and rules are still resumed here.

**The pixel page now plays the group set, and the [plan](../.cursor/plans/implement/2026-12-25-forest-bloom-pixel-page-group-set.md) is finished.** The owner's last word on 2026-12-25, after getting the page: **"ok, it good now"**. That is a yes to the state of the work. The four questions were not answered one by one, so do not read answers into it.

**Do next, in a new session:** ask the owner what comes next. Open: the owner plays [breach-trees.html](../docs/explorations/forest-bloom-word-game/breach-trees.html) and answers [four questions](#pixel-page-plays-the-group-set). The branch has since been merged and pushed.

**Choices for the next step,** if the owner asks: the four questions above, the 29 older tree ideas against the 24 words, trees that turn one event into another for longer chains, or the 10% price for players who never plant bred seeds. See [Next](#next).

**The session before that, commit `2248b3b`:** two fixes, notes, nothing else.
- **All births of a year are told in 2 seconds.** Before, every group of births (forced, side by side, a later step) waited its own landing of 900 ms, up to 3.4 s in all. `birthClock()` in [tally.js](../prototypes/keycap-flat/src/tally.js) now shares the time: births move closer, and with several groups each one is shown faster. A year with one group looks as before. Tests: the part `births` in `breach-check.mjs` (3 + 1 births, 2,529 ms before) and 400 random boards in `tally-check.mjs`.
- **The words of a Fig fit into the panel.** They hung 17 px out of it at 1280 × 760 and 37 px at 1366 × 650. When words do not fit, the hint above steps aside and the text gets a little smaller. The part `room` of `cards-check.mjs` now points at both Figs.
- **Owner: "why are you testing too much?"** I had run all page checks once for the birth fix (6 to 7 minutes) and started them again after the panel fix. Stopped. From now on: the failing test, the fix, the same test, then at most the one suite of that area. Offer a full run in one line.

**And the one before, in order**

| Work | Result | Owner |
|---|---|---|
| Breeding: ceiling, rare growth, 10% price | In the set | "yes" |
| Recipe 1, clear + wake | Did not pass, off behind a switch | "approve" |
| Recipe 2, clear + birth | Passes, in the set | "yes" |
| Soil ceiling | Design only, no ceiling | "A" |
| Pixel page plays the set | Built, both late fixes in | "approve, inline" |

The owner wants plans carried out inline, without stops between tasks, and answers with one word or letter. So give a recommendation and clear options.

## Start here: breeding

**Merged breeding is in the group set** since the fourth session of the day (owner: "yes"). It has a ceiling, rare growth and a price. `breedRule: 'coins'` plays the set before, the older sets are unchanged. [Design](../.cursor/plans/design/2026-12-25-forest-bloom-merging-abilities.md) (section 3 is current), [report](../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md#rare-growth-and-a-price-for-breeding).

**Tell the owner when breeding comes up again:** the 10% price hurts a player who never plants bred seeds. Farmer × 0.55 (0.27 to 1.14), chains of 4+ steps 60 to 32. Without the price × 0.93. Measured after the yes.

**What the owner decided about breeding**
- Players discover both intended and surprising combinations themselves (2026-12-17, [seed energy note](2026-12-17-forest-bloom-seed-energy.md)).
- The abilities of both parents merge into a new one. Two slots per tree first (approach A), then special pairs as recipes (approach C) "with reasonable ability, maybe C can causing new word, so becareful".
- **No choice at birth.** Twenty births would mean twenty choices.
- **"Ceiling first"**, before merged breeding goes into the set.
- **Breeding does not always make a tree stronger.** "The life span rarely to increase, and it can decrease too, the same with other stat." This replaces the older wish that numbers first grow over the generations.
- **Every birth costs both parents 10% of their whole life,** forced births by flowering trees too. "Too old tree cannot breed too (when the breed make it die, it cannot breed)."

**How it works now**

```mermaid
flowchart TD
  A["Two trees touch"] --> Y{"Would a tenth of its life kill one of them"}
  Y -->|yes| Z["No birth"]
  Y -->|no| B["Both pay. One coin picks the body: when, where, whom, life, abilities"]
  B --> C["An ability of the other parent joins at starting size, if a slot is free and it can act"]
  C --> D["Every number rolls: 1 in 10 up, 1 in 10 down, else the same"]
```

- If both parents have the ability, it rises 2 in 10. The chances are my first values, the owner gave none.
- Limits: life 4 to 12, reach 1 to 2, points 10 to 50, age × 3 to 14, soil 1 to 3, boost 0.5 to 1.5, years taken 1 to 4.
- Laws L17 (merging and rolls), L18 (one partner per birth, timed waking costs a year) and L19 (the price), in [doc 12](../docs/explorations/forest-bloom-word-game/12-vocabulary-grammar.md).
- Half of the first pairs, 91 of 182, give a plain copy of the body unless a number rolls.

**Result** against today's coins, seeds 1 to 20, and in brackets 21 to 40

| | Score, network | Score, saver | Best game / middle game |
|---|---|---|---|
| Sure growth, no ceiling | × 7.2 | × 4.9 | 124 and 7.5 |
| Sure growth, life at most 12 | × 6.0 | × 4.9 | 167 and 10.3 |
| Rare growth with limits | × 2.8 (1.5) | × 2.1 (2.3) | 17.7 (2.6) and 4.9 (11.6) |
| **The same with the price** | **× 1.5 (1.8)** | **× 1.5 (1.8)** | 4.3 (55) and 10.8 (7.7) |

- More chains of 3+ steps than coins in all four cells. The gain in score is likely, not sure.
- Of the eight pass rules each bot fails at most one per 20 seeds, never the same one twice.
- **The one runaway game left (network, seed 35) comes from soil:** 45 soil in a cell makes a tree score × 11.5, and a chain multiplies that at every step. Soil has no ceiling, see below.
- A tenth of a life is a part of a year, and trees die on whole years. The first birth takes no year from a tree with 4, 6 or 8 years. If the owner wants every birth to be felt, round up to a year.

**After that:** step C, two recipes without new words, each with its own plan.
- **Clear + wake: built, tested, did not pass** (fifth session). [Design](../.cursor/plans/design/2026-12-25-forest-bloom-recipe-clear-and-wake.md), [report](../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md#recipe-1-clear-and-wake). Switch `recipes: ['wake']`, off, law L20. Over 80 seeds saver gets +0.95 chains of 3+ a game (0.15 to 1.75), network −0.99 (−2.16 to 0.19) and × 0.70 score on the fresh half. Only 13% (network) and 29% (saver) of the trees it calls can answer. Why network loses is not known.
- **Clear + birth.** [Design](../.cursor/plans/design/2026-12-25-forest-bloom-recipe-clear-and-birth.md) approved, built and tested. **It passes** ([report](../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md#recipe-2-clear-and-birth)): exact seed of the dead tree to the store for a tenth of life, law L21. **In the set (owner: "yes").** `recipes: []` plays the set without it. 200 seeds per bot: score × 1.03 for both, chains +8% (−1 to 16) and −2% (−9 to 5), a brought back tree is planted again in 87% and 67% of the games that have it. No sure gain, because no bot places it on purpose. Clear + wake stays off (owner, 2026-12-25).
- **Does soil need a ceiling? No (owner chose A, 2026-12-25)** ([design](../.cursor/plans/design/2026-12-25-forest-bloom-soil-ceiling.md)). The owner said on 2026-12-17: no limits, a very rich cell may exist but must be very hard to make, and turned down a cap per cell (CS-3). I had called soil "the open problem" without looking that up. Counted: 0 of 300 games of the set reach 100 soil, the 520 of seed 114 needed a whole line of bred trees waking each other. B, once a year: × 0.82, × 0.86, × 0.55 (network, saver, farmer). C, at most 20: × 0.94, × 0.95, × 0.61. Open: how often a player who aims for it gets one.

**Know before testing**
- Bots plant the oldest seed. `bestSeeds` (test switch) plants the strongest, as a person would. It found the breeding loop that plain bots mostly missed.
- Only the network and saver bots plant bred trees. Farmer and scorer say nothing about breeding. No bot chooses who stands beside whom, so aiming for a child is not measured.
- Bred trees are what can lengthen a planted chain. With Walnut as a 15th tree, network reached up to 8 steps, but one game holds 66 of 88 such chains.
- Mutation, 1 in 10 as before, still changes one part on top of the rolls. It steps through fixed lists, so points above 30 do not mutate. They can still fall by a roll.

**Branch:** during the sessions the owner said keep as is, no merge, no push. Since then the work has reached `main` and `origin/main` (`c2cb149`, checked 2026-12-25), so the older question about pushing `main` is closed too. This clone never had `feat/forestbloom-tree-groups`.

## What the owner decided

- Art is closed for now: "our visual and theme is resolve, now we go back to word problem".
- Groups must be "meaningful in both logic and visual". One more group and up to 30 words allowed, "freely to try".
- Picked direction A, group = job. Approved the [design](../.cursor/plans/design/2026-12-25-forest-bloom-tree-groups.md), the [plan](../.cursor/plans/implement/2026-12-25-forest-bloom-tree-groups-simulator.md) and 544 games. After the CPU stop: "yes, add the limits and play the remaining games".
- **"affect of a tree is not only from point, but from it connecting ability too".** Rate every tree by both.
- Yes to testing Fig picking the oldest and Cypress hearing a birth, one at a time.
- **Poison is a tool, not a punishment.** Asked "can we change the way poison affect?" and picked C of three ideas: touching trees act an extra time and pay a year for it. After two tests: "yes, put Walnut in Willow's place, end old poison". Breeding gets fixed later.
- Yes to repairing the inherited life, putting the new Cypress in the set, and testing the breeding rule.
- **Fig's poison is too much, find a new mechanism.** The owner's own ideas: kill and absorb, kill and do something with the soil.
- **Merged breeding:** approved the design and the plan, and chose to have it built inline. Then: ceiling first, rare growth that can go down, and a price of 10% of life for both parents. **In the set** ("yes").
- **Fig strangles, two years per act, and the dead host feeds the soil.** Approved with the 58% of long chains known ("good, approve 2 year per act").

## The set now

| Group | Job | Trees |
|---|---|---|
| Broadleaf | points, fixed number | Oak, Hawthorn, Maple (new) |
| Conifer | points from age | Yew, Sequoia (new), Cypress (new) |
| Flowering | birth and death | Linden, Rowan, Strangler Fig |
| Pioneer (new) | helps others | Birch, Aspen, Walnut (new, in Willow's place), Alder, Elder |

- 14 trees, 21 words. The vocabulary has 24 of up to 30, three serve only the older sets. New word: `one per group` (FBW-25). New game laws in [doc 12](../docs/explorations/forest-bloom-word-game/12-vocabulary-grammar.md): L14, the group follows the job, L15, every child can act, and L16, a woken tree acts first and pays after. These are not the L-numbers of the base theory.
- **Changed after the first 544 games:** Cypress scores its living neighbors when a **birth** happens beside it. It waited for a death before, and then added neither points nor links (score × 0.97 without it, 0.90 to 1.05). **Children get the full life.** **Fig strangles:** holds the oldest Broadleaf or Conifer, each act takes 2 years of its life and scores its age × 10. The last years kill it inside the chain, without poison, and the ground gets 1 soil per year it lived (world law W14). The dead tree blocks the cell through the next year, unless Rowan clears it. **Walnut:** wakes its neighbors every year, each acts and then pays 1 year (law L16). It works at year end; in the player's own chain Aspen has woken them already, so nobody pays. **No poison:** every killed tree leaves a clean dead tree.
- Simulator: `presetSet: 'groups'`. The older sets keep their trees. Only the life repair changed their numbers.

## What was found

[Report](../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md). Farmer bot, 20 seeds, unless noted. The numbers under Trees, Chains and Breeding come from the first set, with Willow and Fig's old kill. The table of tests is newer.

```mermaid
flowchart LR
  P["Plant"] --> A["Aspen wakes the whole forest"]
  A --> F["Fig kills"]
  F --> R["Rowan clears"]
  R --> E["Elder wakes, nobody left"]
  A --> L["Linden breeds"]
  L --> C["Cypress scores, new road"]
```

**Trees**
- No tree rules the clustered forest: Maple is largest with 31%, against Yew with 41% in the old set.
- Alder multiplies (score × 0.10 without it). Aspen wakes (× 0.18, carries 57% of the points and makes none).
- **Fig is a key connector with too high a price.** Without its rule there is no chain of 4+ steps, but about 3 times the score. It makes 3% of the points and carries 28%.
- Without Rowan 5% of the chains of 3+ steps are left. Without Elder no chain of 4+.

**Chains**
- One road leads to a long chain: Aspen, Fig, Rowan, Elder. A chain started by planting cannot pass 4 steps with the 14 trees, because Aspen wakes every connected tree at step 2 and a tree acts once per chain.
- More trees that wake do not lengthen it. Trees that turn one event into another do. A bred "on clearing: breed" plus Cypress gave 5 steps on a hand-built board (`probe-chains.mjs`).
- **With plain trees and Walnut, the forest makes the long chains, not the player.** All 11 chains of 5+ steps, and 38 of the 60 chains of 4+, happen at year end. A planted chain of plain trees still stops at 4.

**Breeding** ([design](../.cursor/plans/design/2026-12-25-forest-bloom-chains-and-breeding.md))
- Flaw, repaired: the year Linden charges was taken from the parent's genes, so lines were born with ever shorter life, down to an average of minus 2.8. The tree now carries it itself (`worn`).
- With coins, bred numbers never grow: 18.1 points in generation 1, 17.9 in generation 6 and later. 43% of all possible mixes copied a parent, counted with Willow. Linden is in about half of the first pairs.
- Farmer and scorer never plant a bred seed. Only network and saver say anything about bred trees.

**Tests, one change at a time**

| Change | Games | Result | State |
|---|---|---|---|
| Fig picks the oldest | 28 | Score × 0.86, chains of 4+ at 62%. Its victims are 1.7 years old on average, so there is no old neighbor to pick | Failed, switch `fig-oldest` |
| Cypress hears a birth | 28 | Score × 1.11, chains of 3+ at 113%. Missed the written score rule narrowly | **In the set** |
| Breeding by age: older gives the job, younger when, whom and reach. One group: one number a step better | 80 | Numbers grow and runaway games stop, but chains of 3+ about halve. 2 of 4 rules failed | Failed, switch `breedRule: 'age'` |
| Breeding that merges abilities, sure growth (network and saver) | 80 | × 7.2 and × 4.9, a few games run away | Replaced |
| **The same with rare growth, limits and a price for both parents** | 480 with all versions | × 1.5 and × 1.5, fresh seeds × 1.8 and × 1.8, 1 runaway game in 80 | **In the set**, the set before is switch `breedRule: 'coins'` |
| Fig's old kill, at once | | The "today" of the four rows below | Switch `fig-fast` |
| Fig kills without poison (control) | 28 | × 1.55 (0.90 to 2.66), chains of 4+ at 57% | Switch `fig-clean` |
| **Fig strangles slowly** | 28 | **× 3.35** (2.26 to 4.97), chains of 4+ at **29%**, victims 7.5 years old, no poison | Switch `fig-strangle` |
| **The same, and the dead host feeds the soil** | 28 | **× 4.57** (3.00 to 6.98), same chains. The soil alone adds × 1.36 | Switch `fig-strangle-feed` |
| **The same, two years per act** | 28 | × 3.06 (1.94 to 4.85), chains of 4+ at **58%**, chains of 3+ at 104%, victims 5.5 years old | **In the set** |
| Walnut, a 15th tree: every year wakes its neighbors, each pays a year after it acted (L16) | 72 | Against a silent Walnut: score × 1.24 (0.56 to 2.73), chains of 4+ 27 against 33. Today's 14 trees: 55 | Failed, switch `walnut` |
| Walnut in Willow's place | 28 | Score × 1.11 (0.64 to 1.93), chains of 4+ 60 against 55 (within luck), chains of 5+ in 8 games against 1, carries 28% | **In the set**, the set before is switch `willow` |

**Fig's poison:** in the new set it takes 0.26 extra trees per kill and cannot reach Fig. 96% of the kills hit a tree with more than 2 years left, so the fast kill of young trees was the bigger loss. On the **pixel page** the old trees play, and there poison can kill Fig, as the owner saw. [Seven ideas and the results](../.cursor/plans/design/2026-12-25-forest-bloom-fig-kill-ideas.md).

## Where things are

`prototypes/forestbloom-sim/experiments/tree-groups/`:

| File | Use |
|---|---|
| `balance.mjs` | Plays games inside the CPU limit. `CHANGES` holds the switches, `playJob(job, pacer, seen)` lets a script read each year |
| `connect.mjs`, `connect-report.mjs` | Who woke whom, points carried, chain length |
| `changes.mjs`, `fig-kill.mjs`, `walnut.mjs` | One test each. Pass rules and predictions stand at the top |
| `breeding.mjs`, `probe-*.mjs` | Every possible child, how trees die, poison, small hand-built boards |
| `breed-rule.mjs age`, or `merge <side> [fresh]` | A breeding rule against coins, with a verdict per rule. Sides stand at the top of the file, `cost` is the present one, `fresh` plays seeds 21 to 40. `sortOf` names what a tree does without its sizes |
| `evidence/` | All games as rows. Finished games are kept by name: move a file away before playing with new numbers |

Games before the Cypress and life changes belong to commit `adb39a4`. Check it out to replay them. **Newest baseline:** the rows with side `swap` in `evidence/walnut.jsonl` are the set before merged breeding, farmer 20 and scorer 8. **The present set:** side `cost` in `evidence/merge-rule.jsonl`, network and saver 40 each, farmer 20, scorer 8. Side `coins` there is the set before. The set before Walnut is side `feed2` of `fig-kill.jsonl`, switch `willow`.

After an engine change, replay saved games with `playJob({ set: 'groups', bot, seed, change })` and compare `vitality`. Games from before merged breeding need `breedRule: 'coins'`, a `change` sets it by itself. 27 of 27 were the same at `abaea59`.

Merging: `src/merge.js` (`mergeTrees` without luck, `driftStats` with the rolls and limits), the coin and the name in `src/breed.js`, one partner per birth in `src/waves.js`, the price in `src/season.js` (`mayBreed`, `payBirth`), what each set does in `src/groups.js` (`breedRuleOf`, `breedCostOf`), tests in `test/merge.test.js` and `test/breed-cost.test.js`. Five saved farmer games in `balance.test.mjs` guard that a switch changes nothing while it is off.

Strangling in the engine: a step `add −2 to lifespan`, with `pick 1 by oldest`. No new word. `killSoil` is 1 in the group set and 0 elsewhere, `killPoison` is off in the group set and on elsewhere. The price of a Walnut wake travels as `toll` on the wake event (`waves.js`). L15 now says "a mix whose job, its first step, can never change anything": Fig's job on dead trees could still score with its second step.

The probes, `breeding.mjs` and `connect.mjs` count every act of Fig as a kill or expect the fast kill. Play them again at commit `ea0723c` or older.

## Next

1. Breeding, see [Start here](#start-here-breeding).
2. The owner plays the [pixel page](#pixel-page-plays-the-group-set) and answers its four questions.
3. ~~Check the 29 older tree ideas against the 24 words.~~ Screened 2026-12-25: [screen and open question](../.cursor/plans/design/2026-12-25-forest-bloom-tree-ideas-screen.md). Six words are free.
4. More event-to-event trees, if the owner wants longer chains.

Small things left:
- The explainer page still says "23 words". The sentence checker accepts "one per group by random".
- The engine writes all ancestors into a bred tree's name, which doubles with each generation. `balance.mjs` shortens names, the engine does not. With `merge` names stay short (`Oak x Aspen g3`).
- With the coin breeding before, 3 of 20 network games run away and are ended by the limit (4 of 20 before Walnut).

## Pixel page plays the group set

Approved ("approve, inline") and built on 2026-12-25, commits `7cdccc7` to the newest `feat(pixel-page)` on this branch. [Page](../docs/explorations/forest-bloom-word-game/breach-trees.html), [design](../.cursor/plans/design/2026-12-25-forest-bloom-pixel-page-group-set.md), [plan](../.cursor/plans/implement/2026-12-25-forest-bloom-pixel-page-group-set.md). The simulator was not touched.

**The four questions for the owner**
1. Can you see why points came, who took years from whom, and what a dead tree was?
2. Does the breeding price feel right? A tenth of a life often costs no whole year.
3. Do you place trees side by side on purpose, to get a certain child?
4. How often do you get a very rich cell when you try?

**What the page shows now**
- 14 trees, colored by group. Life strip under the pointed tree, the cells it changes, and every tree that loses years in a turn. The lost mark falls in the color of its cause.
- Vines press the host of a Fig and let go. Purple runs from Walnut. A cleared stump sinks under an axe, and its seed rises from it.
- Dead trees keep leaves of their kind and show a ghost when pointed at.
- Seven shades of soil, blue flowers from 4 soil on.
- A tree that will breed this year has a heart to its partner, and the panel shows both possible children.
- Cards: one box per ability with its number, life strip, arrows where luck changed a number.
- **New game** button. The first page stays the same forest for everybody, a new game is random.

**How it is built.** [forest.js](../prototypes/keycap-flat/src/forest.js) copies a board into the simulator and back. Cards and cells carry the simulator's own tree, so there is no second copy of the rules. [words.js](../prototypes/keycap-flat/src/words.js) makes signs, sentences and arrows. The grove demo keeps `scoring.js`, `true-rules.js` and `genes.js`, its page came out byte-equal.

**Checks**, from `prototypes/keycap-flat`, one browser at a time ([CPU budget](2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first)): `forest-`, `words-`, `hand-`, `tally-check.mjs` (rules, seconds), then `breach-`, `cards-`, `life-`, `view-check.mjs`. `ONLY=<part>` runs one part, `VIEW=3d` or `3d-sprites` another view, `PAGE=file:///…` another build (export it in every shell call, else the page in docs is tested).

| Check, on `699f066` | Result |
|---|---|
| forest, words, hand, tally, scoring | OK. 120 random turns and 10 whole games equal the simulator |
| breach | 10 of 10 parts in Flat, 3D and 3D flat |
| cards | 12 of 12 parts, only run in Flat |
| life | OK in all three views |
| view | 6 parts OK, `flat` skipped: it needs the page from before the 3D switch as `BASE` |
| grove | OK, page byte-equal to before |
| Random hands on the page for 42 s | 42 years, no page error, no broken text |
| Children foretold | 2,360 births, kind and ability always one of the two shown |

After the birth fix all browser checks passed again (breach 11 of 11 and life in three views, cards 12 of 12, view 6). After the panel fix only breach and life in Flat and both `room` parts were run. **The owner found this too much testing:** run the part that proves the change, once.

Tools and the ledger of this plan are still in `.superpowers/sdd/2026-12-25-forest-bloom-pixel-page-group-set/`, outside git. It can be deleted.

**Decided while building, tell the owner**
- A tree that will breed shows its two possible children in the panel, in place of the small moving board. Both do not fit in a low window.
- One birth at a time: the heart points to one partner, the oldest that may breed.
- Oak that got Aspen's waking takes a year from each tree it wakes, so it has the purple sign. The simulator does this for waking by a timer.
- The timer has an arrow too, luck changes it as well.
- In windows under 1,120 px the button says "New".
- New game asks nothing and cannot be undone. An Undo for it is a few lines.
- The review was done by the builder, not by a fresh reviewer.
- With several groups of births in a year, one birth is shown in less than 0.9 s, so that all fit into 2 s. With three groups, the most seen in 30 random games, that is 0.47 to 0.67 s.

**Known limits.** The owner said "ok, it good now" and gave no details about play. The checks see that a thing is drawn, not that it is understood. **A whole year can take 10 seconds to tell:** on the first page with a Linden on cell 20 it is 8.4 s of points, then 2 s of births. A tap skips it, and there is a speed button. `priceOf` is written twice, in `forest.js` and `words.js`.

## Reusable lessons

- **Run the test that proves the change, once** (owner, 2026-12-25). The rule is in `.claude/rules/test-run-scope.md`.
- A limit for a part says nothing about the whole: births fit into 2 s, and the year around them takes 10 s. Nobody has said yet whether that is too long.
- Times of the telling belong into `tally.js`, where 400 boards are checked in a second without a browser.
- **Test a rule on players who do not use it.** The price was tested on bots that plant bred seeds and looked good. The farmer, who only pays with seeds, lost almost half.
- **Play a good result again on fresh seeds.** With the price no game ran away on seeds 1 to 20. On 21 to 40 one did, 55 times the middle game.
- **A cap on one number is not a ceiling.** Life was stopped at 12, and reach and points went on. List everything that grows before choosing what to stop.
- **Look into the best game before naming a cause.** Three runaway games had three causes: big numbers, a loop of births, rich soil.
- **Before adding a tree, check what the present ones already do and what a new card costs.** Willow already gave "acts every year", and a 15th card alone took long chains from 55 to 33. Swap a tree in place of another instead: the same hands are drawn, so seeds compare well.
- **A rule can pass and still prove nothing.** Chains of 4+ rose from 55 to 60, which passes "more than today" and is within luck. Say both. The clear gain, chains of 5+, was not a written rule, so say that too.
- **Measure variety inside one game, not over all games together.** The most planted sort was 14% of all games and 38% of a typical one. A player sees one game.
- **Growth without a number still needs a limit.** "One step stronger" became more life without end, and every other size multiplied with it.
- **Carry the pass rules of the last test over.** "Score at most × 3" stood in the Walnut test and was forgotten here. It would have stopped this rule.
- **Search `memory/` and the playbook before calling a question open.** What breeding is for was answered on 2026-12-17.
- A simulator season is one year of a tree's life. A game is 80 of them, and `seasonsPerYear: 4` is a different year, the one `breed-rule.mjs` prints for an ended game.
- A hand-built board shows that a chain is possible, not that it happens. Walnut looked good there and failed as a 15th tree.
- **CPU:** follow the [CPU budget](2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first). Run tests with `npm run test:paced -- <files>`, one worker, nothing beside it. The full suite passes in five parts, one after another: `run`, `groups-breed`, then the other 22 files in three parts. 243 of 243 on 2026-12-25, and 19 of 19 for `balance.test.mjs` and `breed-rule.test.mjs`.
- The pacer cannot pause inside one year. `pacedStep` rests a second after a heavy step and ends a game that explodes. `run.test.js` rests by itself after each move, and the guard still counts one overrun for it.
- Points per tree in Shape D are `base × mult` through the whole chain. `base × own` missed more than half. `addPoints` does it, with a test that holds the sum to Vitality.
- **Judge a tree by points, points carried, and what happens to long chains when its rule is off.** Points alone called the best connector a pure harm.
- Hands, breeding and random picks share one row of random numbers. A small change can alter later hands. Compare seed by seed with geometric means and intervals, not single seeds.
- Git may check files out with CRLF or LF line ends. Scripted edits must handle both and fail loudly.
- General lessons are in the playbook: [v3.54](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md#connect-not-only-score-2026-12-25) for the first session, [v3.55](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md#swap-not-add-2026-12-25) for Fig and Walnut, [v3.56](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md#merge-and-grow-2026-12-25) for merged breeding, [v3.57](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md#rare-growth-and-price-2026-12-25) for rare growth and the price, [v3.58](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md#rule-needs-margin-2026-12-25) for pass rules and the first recipe, [v3.59](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md#idle-run-first-2026-12-25) for the second, [v3.60](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md#page-on-simulator-2026-12-25) for the page on the simulator, [v3.61](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md#prove-once-2026-12-25) for proving a small fix once.
- **One worker means my own scripts too.** I ran a 30-game script beside the browser checks. Waiting time is for reading the diff and writing notes.

Related: [dead paths and the 23-word decision](2026-12-20-forest-bloom-dead-paths-session.md) · [pixel page and art](2026-12-24-forest-bloom-art-concepts-session.md)
