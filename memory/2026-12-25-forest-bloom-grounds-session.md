# Forest_Bloom · Grounds for the shop · 2026-12-25

**Resume here for the shop and the ground.** The shop sold bigger numbers only and soil had nothing. Now a run has 15 grounds: 9 special ones that each break one rule for the tree on them, like a Joker, and 6 plain dirts. [Design](../.cursor/plans/design/2026-12-25-forest-bloom-grounds.md) (approved) · [plan](../.cursor/plans/implement/2026-12-25-forest-bloom-grounds.md) (all 7 tasks done) · lessons in [playbook v3.68](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md#grounds-calm-2026-12-25).

## Resume here

- **State:** everything is in the [pixel page](../docs/explorations/forest-bloom-word-game/breach-trees.html), button Start run. Built, measured, checked. **Not played by the owner yet.** Nothing committed when written, ask git. The owner was asked about a commit on `main` and has not answered.
- **First thing to do:** ask about a run with grounds. Which ground did they buy and why? Did one ever feel useless? Could they tell what a special cell did without reading? Was a whole run finished?
- **Open, not urgent:** the signs on the cells are still bright, offered to dull them, no answer. Warm, Sunny, Sand, Meadow and Memory are weak for bots.
- **Still wanted later by the owner:** four tiny boards that teach scoring ([direction](2026-12-25-forest-bloom-event-feedback-session.md#direction-from-the-owner-2026-12-25-newest)). No new trees until a full run has been played.

## The owner's words, in order

| Words | What came of it |
|---|---|
| "now, we concentrate on Shop. We may create new word in here, because currently soil do not have anything" | Read the code: every run starts flat, soil does one thing, the shop sells one land item |
| "joker is a system that special so much than our system now. think about it, create new word that fit with system, by a completely different cell have special ability, think about all word and property we have in game now" | List of all rules we have, one ground that breaks each. Three ways to build it |
| "A, and we can do other normal dirt to (some buff, some have more mult, some affect good to a specific type of tree for example)" | Way A: ground changes the tree on it, does not act by itself. Six plain dirts added |
| "approve" | Design, then plan |
| "use Painted + sign, go on with the plan" | Look 4 of four on the study page |
| "i want it become a complete cell (have height too), not just a flat 2D sprite", then "no, i mean it still have same height with other dirt, have height here mean that when i can see it height(in border, camera can see it's depth), i saw it special" | First built as raised blocks, which was wrong. Then level with the other dirt, its own material through the depth at the border |
| "i want some change it visual of all cell that can buy" | I told what I found wrong: noisy, special hides inside the board, plain and special look equal |
| "yeah, i think it too Noisy, look at before and after. It not fix in theme" (two pictures: old dirt, new cells) | Redrawn with the brush of the old dirt |
| "build in ground-styles.html, only after i approve then you can import it into real game demo" | **Standing rule** for new looks |
| "approve Calm, put into real game demo" | Calm is the only drawing now |

## The grounds

At most one per cell, a new one replaces the old. The soil number is separate. Boosts are added, never multiplied. Exact rules in the [design](../.cursor/plans/design/2026-12-25-forest-bloom-grounds.md#exact-rules).

| Plain, 1 seed | | Special, 3 seeds | |
|---|---|---|---|
| Loam, Sand, Meadow, Ash | broadleaf, conifer, flowering, pioneer +1× | Frost | does not age |
| Clay | 3 more years | Twin | does its job twice |
| Sunny | clock 1 year shorter | Echo | heard on the whole board |
| Rich, 3 seeds | any tree +1×, once per cell | Well | brings 2 soil, its soil helps the 8 cells around |
| | | Seedbed | its seed comes back when the tree dies |
| | | Wild | belongs to all four groups |
| | | Burrow | two cells far apart are neighbors |
| | | Warm, 2 seeds | wakes at once when planted |
| | | Memory, 2 seeds | scores with the years of all trees that stood here |

- **A run** starts with 3 patches of 3 cells of plain dirt. Each shop has one plain and one special offer. Free play has no grounds and looks exactly as before, compared pixel by pixel.
- **On the board:** what a ground gives shows as a reason in the count. A special cell that does something brightens once and fades in 0.6 seconds. Nothing flies. Burrow draws a line between its ends while one is pointed at.
- **Claude's calls, not the owner's:** 9 cells at the start, one offer of each sort, Memory counts from the start of the run, Well brings 2 soil, all prices.

## Look: Calm

Every ground is drawn by the code that draws the plain dirt. `tile()` and `sides()` in `src/land.js` take a ground's colors, `src/ground-art.js` holds one quiet mark per ground, `src/grounds.js` the colors, sign and sentence. The three layers of the cut run on from cell to cell. Plain dirt has only color and a few strokes, special ground has a shape on top and in the cut. [Study page](../docs/explorations/forest-bloom-word-game/ground-styles.html): keys T trees, Q turn, B other board, S soil.

## Measured with bots

Tables in the [design](../.cursor/plans/design/2026-12-25-forest-bloom-grounds.md#measured-with-bots-2026-12-25). Well × 1.50, Twin and Frost × 1.2, Rich and Echo × 1.17, the rest × 1.00 to 1.11. None over 3×, chains not longer. Five are under 1.05×: their price went down, their rule stays. Round targets kept: 50 and 57 of 100 fresh runs win.

## Files

| File | What |
|---|---|
| `prototypes/forestbloom-sim/src/ground.js`, changes in `waves`, `rules`, `board`, `reach`, `season` | the rules. No ground on the board = the same games as before |
| `prototypes/forestbloom-sim/test/ground.test.js` | 13 tests, one per ground and its limits |
| `prototypes/keycap-flat/src/run.js` | start land, offers, prices, `put` lays a ground for the page and for the bots |
| `prototypes/keycap-flat/src/ground-study.js`, `src/grounds-page.html` | study page |
| `prototypes/keycap-flat/run-bot.mjs` | `play`, `fit`, `judge` for targets; `GROUND=twin ... "measure 201 220"`, then `compare`, rows in `run-ground.jsonl` |
| `ground-check.mjs`, `run-check.mjs` | no browser, seconds |
| `run-page-check.mjs` | `ONLY=lost\|styles\|shop\|grounds\|clay\|burrow\|memory\|told\|won\|cells\|phone` |
| `ground-study-check.mjs` | `PART=wide\|phone\|works`, holds the limit for calm |

## Checks: what is green, what is red

- Last run on the final page: `ground-check`, `run-check`, study page, page parts shop, grounds, won, lost, memory, clay, phone. `cells`, `burrow` and `words-page-check` passed before the last price change. Core simulator suite 302 of 302, not run again after that because the simulator did not change.
- **Red before the grounds too:** 2 of 142 experiment tests (`soil-v1/pass-4/transport.test.mjs`, farmer seed 1201), `breach-check` parts `moving` and `births`, `cards-check` parts that change under the CPU cap. The two page checks were not run again after the redraw.

## Learned

- Plain dirt at +2× beat the special ground Twin on one board (2.33 against 2.00), found before anything was written. So it is +1×.
- In a full forest only the front corner of a tile stays visible, so the sign stands there. In 3D the top is painted anew for each quarter turn, so signs stand upright.
- I called the first cells good several times because I looked at them alone. Beside the old dirt the fault is plain. Noise can be counted: of 100 neighbor pixels on a tile, how many change color. Old dirt 4, first cells 14 to 42, Calm 1 to 16.
- The first measuring said × 1.00 for Memory, Well and Burrow. The bot had never laid the first two, and Burrow in 4 of 80 games. Letting it play the next round for up to 8 cells fixed that. Well was truly empty: it shares soil and a run has hardly any.
- **CPU:** the cap of `capped.ps1` holds the average, not every second. Bots at 30% had 56 seconds over 70%, highest 99%. With rests inside the script (work 12 ms, rest three times as long) and a cap of 40 almost no second passes 70. Chrome at 25 never did.
- One Node test run without `--test-concurrency=1` used all cores for 22 seconds. `--test-isolation=none` breaks the CPU pacer. Use the exact command in the plan.
