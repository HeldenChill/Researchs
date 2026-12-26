# Forest_Bloom: score styles on the board, and two open problems (2026-12-26)

[Study page](../docs/explorations/forest-bloom-word-game/score-styles.html). Follow the [CPU budget](2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first) for every run.

## Resume here

State at the end of the second session of 2026-12-26, for a new session:

1. **Newest, in the game page** [breach-trees.html](../docs/explorations/forest-bloom-word-game/breach-trees.html): [points come home the way the news went out](#newest-points-come-home-the-way-the-news-went-out-2026-12-26), and a tenth way to travel, **Grow first, vines**. The page starts on Merging, travel **Same as events**, Events **Spark, icon**.
2. **What the owner has decided:** Merging, numbers Like now, Root size 4. Grow first was decided as the way to travel, before Same as events existed. The owner then said "yes" to starting on Same as events. The vines stay in the colors they have.
3. **What the owner has not said:** which event set feels right, and whether Merging can be followed in play. "ok, let it be like that" answered only my question about the color of the vines. It is no pick of vines or of an event set.
4. **Ask first:** which event set feels right now that both directions match? One question at a time.
5. **Then the vocabulary:** [Problem 1](#problem-1-vocabulary). Linden, random and absorbing age have no true words.
6. **Older open questions:** no full run reported with the card rules. Is choosing cards clear? Is Linden worth planting?
7. **Git:** on `main`. The first session of the day is committed, the tree was clean at `6ce5668`. Everything of the second session is uncommitted, the owner has not asked: `breach-trees.html`, `score-styles.html`, `feed-check.mjs`, `score-study-check.mjs`, `src/breach.js`, `src/score-art.js`, `src/score-tell.js`, the [design](../.cursor/plans/design/2026-12-26-forest-bloom-score-follows-events.md), these notes and the playbook.
8. **Known faults, not repaired:** `forest-check.mjs` "not yet grown: later" and `breach-check.mjs` part `moving` were red before both sessions. `breach-check.mjs` parts `births`, `fresh` and `looks on a year` use the real clock: each failed once and passed when run alone. Chain map covers the treetops of the back corner on a laptop. `breach-check.mjs` and `run-page-check.mjs` were not run after the second session.
9. **Not checked:** motion and sound of all of it. In 3D only Merging, Receipt, the event set Root, and the new ways of Steps, Ripple and One by one. The vines were not seen in 3D. A whole run with the new looks was not played.
10. **CPU:** use `-percent 30` and `ONLY=<part>`, one run after the other. At 35 one second touched 70%, at 40 `breach-check.mjs` reached 107% for a moment.

## Newest: points come home the way the news went out (2026-12-26)

Owner: "make the scoring adapt to each of event feedback anim", then "yes" to the [table of ways](../.cursor/plans/design/2026-12-26-forest-bloom-score-follows-events.md). First entry of the travel dropdown in the game page, **Same as events**. Merging only. The study page has no events, so it does not have this entry.

| Events | Points come home |
|---|---|
| Spark, icon | the number rides a spark along the ground |
| Carry | the number runs, then hops up under the sum |
| Trail | crumbs of the news stay, the number eats them |
| Root, as before | Grow first |
| Steps | tiles light one by one |
| Split | numbers meet, become one, that one goes home |
| Ripple | a ring closes in and sweeps the numbers up |
| One by one | nearest first, rising notes |

- **Changed from the approved table:** in Carry the number was to jump on the head. There it covered the growing sum, so it stops under it. The owner was told.
- **Trail:** crumbs stay only where points will come back. If the news took another road, they are laid when the score starts.
- **Split and Ripple** make one number of those that would lie on each other. The other ways do not, because their numbers arrive one after the other and a joined number would shrink again.
- **Weak spot:** when about ten trees pay at once, numbers lie on each other for a moment near the collecting tree, worst in Carry, also in Spark, Trail and Steps.
- **Checked:** same score, 3,549, in all nine event choices, 8.0 to 10.2 s for the big planting. The study page plays its 40 plays. Seen as still pictures only.
- **Code:** `PLANS` in `score-tell.js` says when each number leaves and how long it runs. "The ways that answer an event set" in `score-art.js` draws them. `how.way=-1` and `laid` in `breach.js`.
- **Pictures of the big merge:** `ONLY=split SKIP=252 GAP=4 SHOTS=<folder>` with `feed-check.mjs`. One by one: `SKIP=330 GAP=5`. `SKIP` and `GAP` count frames of 20 ms.

### Grow first, vines

Owner: "make me one more style of scoring, Vines + Grow first". Last entry of the travel dropdown, on both pages. Vines grow while the chain runs, leaves unfold with them, flowers open where points have passed, then the vine goes back. Follows Root size. One new line in `WAYS`, since the look and the time were already two separate settings. Same score and 8.7 s, like Grow first.

I said that green on green grass stands out less than brown roots and offered a lighter green. Owner: **"ok, let it be like that"**. So the colors stay.

Lessons: [playbook v3.72](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md#mirror-ways-2026-12-26), and v3.71 for [the port](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md#port-looks-2026-12-26).

## In the game page (2026-12-26)

First session of the day, committed since. The page no longer starts on Grow first, see [Resume here](#resume-here).

Owner: "ok, port all other scoring method to demo for me". Built in the [game page](../docs/explorations/forest-bloom-word-game/breach-trees.html): all five styles are in the style dropdown under "Score styles", the nine old looks stay below, keys 1 to 9 still belong to them. The page starts on the decided look: Merging, Grow first, Like now, Root size 4. Two more dropdowns: the nine ways to travel (Merging only) and the four kinds of numbers. **Not judged by the owner yet.** Uncommitted.

- **How the port was solved:** births and deaths that a tree heard are told inside the chain, before the score. All other deaths come after the score is in. Roots lie under the trees in flat and 3D. Chains that pay by themselves each pay into the score, so a run's target moves with them. A sign shows where each multiplier comes from.
- The board steps aside while a panel is open: left for Receipt, down for Two boxes and Chain map. On a laptop Chain map still covers the tops of the trees in the back corner.
- With the event set Root chosen, the roots of Merging grow only when the score starts, so there are never two root nets at once.
- On a phone the settings hide while a move is told. The root size slider is only on the study page.
- Code: `score-art.js` draws the styles for both pages, `taleCues()`, `stepAside()` and `teller` in `breach.js`. After the split the study page drew the same 192 pictures as before, and its own check passed 40 plays. That check found a lost import (`rise`) that the pictures had missed.
- Check: `feed-check.mjs` with `WHAT=look`, `WHAT=way` or `WHAT=digits` (also `VIEW=3d`, `SHOTS=<folder>`). Same score every time. A big planting takes 7.8 to 8.8 s with the new styles, 10.6 to 12.2 s with the old look Acorns. Motion and sound not judged by me.

## Before the port

- **Decided by the owner (2026-12-26): "ok with root size 4, record this decision".** The score look is **Merging**, points travel as **Grow first**, numbers **Like now**, **Root size 4**. The score rule itself stays as it is. Size 4 is the start value of the study page (`thick=4` in `score-study.js`).
- **The port, answered since, see above.** I had asked twice if this look may go into the game page `breach-trees.html`. The owner named the size and closed the session. That was the state before the port.
- **After the port:** the vocabulary, see [Problem 1](#problem-1-vocabulary). The wish of the owner is to break words down further, so that Linden, random and absorbing age can be said.
- **Still open from before:** no run reported yet with the new rules. Is choosing cards clear? Is Linden worth planting? See [cards pay](2026-12-26-forest-bloom-cards-pay-session.md#resume-here).
- **State of git, stale, see Resume here:** simulator and bots are committed in `a17dfcf`, shared config in `7f9451d`, both not pushed. The study page, its sources, these notes and the playbook are not committed. The owner has not asked for it.

### What the port has to solve

The game page picks its look in `src/score-looks.js` (list `looks`, dropdown `look`, keys 1 to 9) and plays it in `src/breach.js`. The study page has its own player, so Merging does not drop into that list as it is. My proposal: a new entry in the dropdown, old looks stay.

1. **Births** happen inside a chain and are not shown on the study page.
2. **Deaths** are shown after the score there. Decide the order in the game.
3. **3D view:** the study page draws flat only. Roots need a place under 3D trees.
4. **Grounds, cards and hybrids** are not on the study page: special ground cells, "?" cells and bred trees must still read well under roots.
5. **Keys:** 1 to 9 are taken by nine looks.
6. A run needs its target and total to move with the payments at the end (`pay`).

## What the owner said, in order

1. Two problems. The words cannot describe today's Linden, random, or absorbing age. The score rule is good but "too much think": make it clearer, or remove it.
2. What is fun without numbers: "i dont know, but see forest interact with eachother is really fun".
3. Offered: A clearer score counted forward, B trees make each other bloom, C each round asks for an event. Answer: **"we still need to retain score like right now. Give me more style scoring, with 1 style is number and list but more elegant and clear. You can change number scoring style too"**. So the score rule stays. A, B and C are not chosen.
4. "yes, build the study page with all four styles. **This style is scoring style in gameplay, not in log**". So a style plays in the scene and then leaves.
5. "in cluster, it will show all point, merge to what tree activate them, then the point will run like current one number and so on. Also, add for me a case that have multiple chain run , not 1". Built as Merging.
6. "like the merging, but not like it yellow line too much. Give me from 3-5 variant style of mergin". Five built.
7. "root is clear, i like it, but it still need upgrade in visual, Hop is bug when it need to hop near (so slow). make more 3 - 5 variant for me". Hop took 460 ms for any distance, now 140 ms for each jump. In all root styles but Thick roots, the ways to one tree join into one trunk (`netOf`). In Grow first the roots grow while the chain runs forward, and the points come back along them.
8. "i like GrowFirst, but now the root is too big". Slimmed. Arriving numbers go in at the foot of the tree, so they do not cover the sum.
9. "now it too thin". Slider Root size added. Then: "ok, make end of root (all end) look more natural", with a picture of a root cut off square beside the Aspen. Both ends now fork into thin roots that go in under the trunks (`forks`), in all root styles.
10. **"ok with root size 4, record this decision"**, together with the wish to update notes and playbook and to go on in a new session.

## The page

| Style | What it shows |
|---|---|
| Receipt | One row for each kind of tree, then the multiplier, then the total. A result becomes the first row of the next tree |
| Two boxes | Points on the left, multiplier on the right, they smash into the result |
| One number | One number walks from tree to tree, grows, and is multiplied at the tree that collects |
| **Merging** (owner's idea, shown first) | The farthest trees show their points together, fly into the tree that woke them, are multiplied there and run on. All branches at the same time. Several chains without a planting each pay into the score by themselves |
| Chain map | Small trees on a line in the order they woke, points run back along it |

- Numbers: Chunky, Rolling, Stamp, Like now.
- Moves: Big planting (1,744), Long chain (6 steps, 2,205), Branches (one planting, 3 branches, 2,560), Three chains (one year, 734), One year (348). The boards of Branches and Three chains were made by a search for this page, they are not from a played game. Pointing at a tree after the telling shows its own points and multiplier.
- **Same rule, one step less:** the simulator multiplies by the number of wakers and then splits by it, which cancels. The page says it as sum × multiplier, and gives the full result to every waker. Totals equal the simulator.
- The score is in after 3.8 s (big planting), 7.0 s (6 steps), 2.5 s (a year). Merging: 4.1, 7.7, 7.8 (Branches), 5.6 (Three chains) and 2.4 s in Clean. The looks in the game took about 9 s for the example.
- Each number is rounded alone in Merging, so shown leaves can add up to 1 or 2 more or less than the sum.
- Root size: 1 is the thin one, 7 the first big one, only for Grow first. In the other root styles the old thickness stays.
- Left out: births are not shown, and deaths are shown after the score.

Files: `prototypes/keycap-flat/src/score-tell.js` (what and when), `score-study.js` (drawing), `score-digits.js`, `score-moves.js`, check `score-study-check.mjs` (with `SHOTS=<folder>` it also plays the page). Last run: 40 plays, each on the right score, no page error. Motion and sound were not judged by me, only still pictures.

Build and check, from `prototypes/keycap-flat`:

```bash
GOMAXPROCS=1 node build.mjs src/score-study.js src/score-page.html ../../docs/explorations/forest-bloom-word-game/score-styles.html
SHOTS='<folder>' powershell -NoProfile -ExecutionPolicy Bypass -File capped.ps1 -percent 25 -script score-study-check.mjs -log '<file>'
```

`LIST='[["name",way,digits,move,[ms],size]]'` picks the pictures.

## Problem 1: vocabulary

Not started. Found by reading `vocab.js`:

- Linden is written `always, range 1, create child`, but it creates none. That it lets others breed is only in law L22.
- Luck in a child's numbers is only in law L17. `random` exists only as a way to pick.
- Fig is two separate steps, `add -2 to lifespan` and `add age × 10`. No word says that it takes or absorbs. Cards absorbed for planting are outside the words.
- 6 of 14 trees (Oak, Maple, Hawthorn, Yew, Sequoia, Cypress) only give points.

## Earlier in the same session

Committed in `a17dfcf`, told in [cards pay](2026-12-26-forest-bloom-cards-pay-session.md) and the [report](../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md#linden-as-a-hub).

- Simulator, saved games and play bots know the hub Linden. New bot `hub`: more children, no clear gain in points.
- **The new Linden is what cuts the long chains,** not the plus shape and not the 2 years of rest.
- A hub that breeds when woken did not pass and is not in the game. The owner agreed after asking why the rule had not changed.

Lessons: [playbook v3.70](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md#score-look-2026-12-26).
