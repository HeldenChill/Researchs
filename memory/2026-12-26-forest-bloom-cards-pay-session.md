# Forest_Bloom: cards pay for planting, Linden is a breeding hub (2026-12-26)

[Design](../.cursor/plans/design/2026-12-26-forest-bloom-cards-pay-and-linden-hub.md) · [plan](../.cursor/plans/implement/2026-12-26-forest-bloom-cards-pay-and-linden-hub.md) · [playbook lessons](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md#cards-pay-2026-12-26). Follow the [CPU budget](2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first) for every run.

## Resume here

- **State:** all 6 tasks are in the [pixel page](../docs/explorations/forest-bloom-word-game/breach-trees.html), Start run. **Nothing is committed**, and the grounds work of 2026-12-25 before it is not either. The owner has not asked for a commit.
- **The owner opened the page and aimed a tree.** No word yet on a run, on choosing cards, on Linden or on the targets.
- **First thing to do:** ask about a run. Is choosing cards clear? Is Linden worth planting? Are the targets fair?
- **Open:** the pink rim around cells where a tree can breed. I asked if it bothers them too, no answer.
- **Do not start with a round of checks.** Owner, for the second time: "why you testing so much?" One narrow check for a change, once.

## What the owner said, in order

1. "with only 4 turn, it too hard for the beginning". Made easier, see [Easier start](2026-12-25-forest-bloom-core-run-session.md#easier-start-2026-12-25). Then: **"it quite good now, but still have some problem"**.
2. Linden's breeding is "too absurd". No "Next is Free": "the seed is card itself", card icons in the shop. The player chooses the cards that pay "like play a hand in balatro", and must see which is planted and which is absorbed.
3. "A": the first tree of every year absorbs 0 cards, then 1, 2, 3. Linden has no breed skill, "it will like a hub".
4. "wait, current tree can breed in Add shape or square shape?" It was a square. Then: **"Plus, each 2 year can breed after mature, 3x3"**.
5. Look: "2, but when all card is fill and it can plant, it need feedback". After the feedback was on the study page: **"approve, port to the demo"**.
6. "wait, what is this ugly red line when i prepare to place?" The breeding line. Removed.

## Rules now

- **Planting:** click the tree, then the cards it absorbs. 0, 1, 2, 3 cards for the first to fourth tree of a year. Any card can pay, dealt or stored, except one born this year. Dragging a card to the board makes it the tree.
- **Breeding:** two grown trees that touch in a plus, at the year's end, then 2 years of rest. Each parent pays a tenth of its life. A tree breeds at most once a year.
- **Linden:** no ability of its own. All trees in its 3×3, itself included, can breed with each other.
- **Shop:** click an offer, then the cards, then the offer again. A ground is bought by the click on its cell. Pins are gone, because nothing is taken without a choice.
- **Rule "Free second":** 0, 0, 1, 2 cards.
- **Targets:** 300, 2,500, 8,000, 18,000, 35,000. Years 6, 6, 4, 4, 4. Reward 3 cards. Prices as before.

## Looks

- **Tucked in** (owner's pick): the tree stands high with a gold rim, absorbed cards go dark and slide behind it, empty places are dashed cards behind it.
- **Ready:** the absorbed cards push in, the tree jumps and turns green, the free cells light up in a wave, two thocks. Then a quiet green rim.
- **Hearts:** a small heart between two trees. Clear = child this year, faint = once both are grown. The line that joined them is gone, it covered trees and roots.
- **Shop:** the prize stands in the first row, so the cards below stay in sight.
- **Full hand:** the card after the chosen tree moves aside. Before that, with 11 cards the next two could not be clicked at all.
- The looks Plates and Roots stay on the [study page](../docs/explorations/forest-bloom-word-game/pay-styles.html) only.

## Measured

| Still in after round | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| Plants almost at random, 60 games | 95% | 90% | 37% | 7% | 2% |
| Compares four moves, 60 games | 100% | 98% | 88% | 50% | 17% |
| Searches, breeder, 25 games | 96% | 96% | 96% | 92% | 72% |
| Searches, plain, 25 games | 96% | 96% | 96% | 92% | 64% |

- Targets were fitted and read on the same seeds. Seeds 61 to 100 were not played.
- With the old targets the second bot won 91 of 100 runs.
- **Old Linden made 20 of the strongest bot's 27 children a run,** because its ability ignored the years of rest.
- **New Linden: 13 of 340 plantings** of the searching bots (8 games). **Corrected in the evening of 2026-12-26:** 13 of 340 mixed two bots, and one of them (`plain`) may never plant a Linden. The other one, `breeder`, plants about 4 a run, in all of 25 runs.
- **New play bot `hub`** (`run-bot.mjs`): breeder that also counts the children of the next 4 years, each worth one full planting. Seeds 26 to 50: 16.4 children a run against 12.4, 4.9 Lindens against 3.9, **score × 0.95 (0.80 to 1.13), so no gain shown.** 13 of 25 runs reach the last target, breeder 14. The weight was chosen on seeds 1 to 20, where 0.25, 0.5 and 1 did not clearly differ. The old bots replay as before.
- **In the simulator** ([hub games](../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md#linden-as-a-hub)): the new breeding rules cost score and long chains against the old ones, today's Linden against one that does nothing shows no clear effect.
- **Which rule cuts the chains: Linden,** not the plus and not the rest ([8 mixes](../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md#which-rule-cuts-the-chains)). Chains of 3+ a game 6.3, with the old Linden back 15.6 (farmer), but births 29 then 63. Long simulator game, not Start run. **A hub that can be woken** (switch `hubWakes`, itself included, grown and rested trees only) [does not pass](../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md#a-hub-that-can-be-woken): farmer 6.3 then 7.7, network 2.7 then 3.0. The old chains came from breeding without rest. Not in the game. Owner, same day: the 3×3 includes Linden itself. It already does.
- With square breeding a 3×3 hub did nothing (1.75 to 1.78 children in 4 years). With the plus it does (1.32 to 1.73). That is why the shape changed with it.

## Files

| File | What |
|---|---|
| `prototypes/forestbloom-sim/src/boardbreed.js`, `groups.js`, `vocab.js` | Plus shape, 2 years of rest, the hub. Laws L22 and L23 |
| `prototypes/keycap-flat/src/pick.js` | What a click on a card means. No page needed |
| `src/pay-marks.js` | Marks on the cards, the fan, the flight, ready feedback, hearts. Shared by game and study page |
| `src/cards.css` | Card styles, put into both pages by `build.mjs` |
| `src/hand.js`, `src/run.js` | `cost`, `payable`, `spend(deck, id, paid)`, `buy(..., paid)`, `TARGETS`, `PRICE` |
| `src/forest.js` | `kin`: the cells and partners one can breed with |
| `run-bot.mjs` | Pays with cards. `play 1 60 first,learning` plays only some bots: 120 games in 37 s, a searching bot about 1.3 s a game |

Build the game: `node build.mjs src/breach.js src/breach-page.html ../../docs/explorations/forest-bloom-word-game/breach-trees.html`.

## State of the checks

| Check | State |
|---|---|
| `run-page-check`, `cards-check`, `words-page-check`, `run-check` | Green. After the line became a heart nothing was run again, only one picture looked at. `run-page-check` ran before the new targets, except the part `won` |
| `breach-check` | births, fresh, small green. `mouse` corrected but not run again. `moving`, `whole`, looks adapted, not run |
| `life-check` | **Not adapted, will fail:** old Linden values, and it finds hearts by a color the breeding rim now shares |
| `experiments/tree-groups` in the simulator | Green since the evening of 2026-12-26, 73 of 73, each file run alone. Games from before merged breeding get the old Linden back (`oldBreeding` in `balance.mjs`), the hub emits no birth (`connect.mjs`). **The saved games in `evidence/` still hold the old Linden:** move them away before playing a stage again, or old and new games mix |
| `events-check` | 2 of 18 red: its long chain used a Linden that breeds when woken. `event-feedback.html` stays as built |

## Known

- Cypress hears births only at a year's end now. The chain Aspen, Linden, Cypress is gone.
- With three or more lines of news and a chosen card, the last line at the side is cut.
- Two parts of `cards-check`, `shown` and `two`, were already red in the last commit. `shown` read the side panel, but a pointed card opens its own window now.

## Claude's calls, not the owner's

- Pins go. "Free second" is 0, 0, 1, 2. The targets, and that they are a little easier than planned. Shop prices unchanged, though the plain bot holds 7 cards at two shops.
- Rowan with Linden's ability still brings back the card of a dead tree. Twin, Sunny and Warm do nothing under a Linden.
- A ground offer folds the shop at once, its cards are chosen beside the board.
- Work was done on `main` without commits. A backup of the files before this work and all small rulings lie in `.superpowers/sdd/2026-12-26-forest-bloom-cards-pay-and-linden-hub/`, git-ignored. Delete it only after a commit.
