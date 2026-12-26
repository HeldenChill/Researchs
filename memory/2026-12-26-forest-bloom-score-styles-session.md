# Forest_Bloom: score styles on the board, and two open problems (2026-12-26)

[Study page](../docs/explorations/forest-bloom-word-game/score-styles.html). Follow the [CPU budget](2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first) for every run.

## Resume here

State at the end of the session of 2026-12-26, for a new session:

1. **Both looks are in the game page** [breach-trees.html](../docs/explorations/forest-bloom-word-game/breach-trees.html), on the owner's request: the [five score styles](#in-the-game-page-2026-12-26) and the [eight Spark event sets](2026-12-25-forest-bloom-event-feedback-session.md#newest-the-eight-spark-sets-are-in-the-game-page-2026-12-26). It starts on Merging and on Spark, icon. Merging is decided by the owner, **Spark, icon is only my start value**.
2. **The owner has judged neither in the game.** I last asked: with Merging, can you follow where the points come from? No answer yet, the session was closed. Ask that first, then which event set stays clear when an Aspen wakes many trees. One question at a time.
3. **Then the vocabulary:** [Problem 1](#problem-1-vocabulary). Linden, random and absorbing age have no true words.
4. **Older open questions:** no full run reported with the card rules. Is choosing cards clear? Is Linden worth planting?
5. **Git:** on `main`, nothing of this session is committed, the owner has not asked. New files that git does not know yet: `feed-check.mjs`, `src/score-art.js`, `src/spark-art.js` in `prototypes/keycap-flat`. The study page and its first sources are in `a550807`.
6. **Known faults, not repaired:** `forest-check.mjs` "not yet grown: later" and `breach-check.mjs` part `moving` were red before this session. `breach-check.mjs` parts `births`, `fresh` and `looks on a year` use the real clock: each failed once and passed when run alone. Chain map covers the treetops of the back corner on a laptop.
7. **Not checked:** motion and sound of all of it. In 3D only Merging and Receipt, and the event set Root. A whole run with the new looks was not played, only the parts `told` and `phone` of `run-page-check.mjs`.
8. **CPU:** `breach-check.mjs` at a cap of 40 reached 107% for a moment, 7 seconds over 70. Use `-percent 30` and `ONLY=<part>`, one after the other.

Lessons: [playbook v3.71](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md#port-looks-2026-12-26).

## In the game page (2026-12-26)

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
