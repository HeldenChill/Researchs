# Cards Pay and Linden Hub Implementation Plan

> **For agentic workers:** carried out inline with superpowers:executing-plans, task by task (project rule: no subagents). Steps use checkbox (`- [x]`) syntax.

**Goal:** the player pays for a tree with cards they choose, trees breed in a plus every 2 years, and Linden lets the trees in its 3×3 breed with each other.

**Architecture:** breeding changes in the simulator, in one function that both the year's end and the page ask. Paying changes in `hand.js` and `run.js`, which only accept chosen cards. What a click means is a small pure file, used by the study page, the game and the shop alike.

**Tech Stack:** plain ES modules, `node --test` for the simulator, Node `assert` checks and puppeteer-core with the installed Chrome for the page, esbuild through `build.mjs`.

**Spec:** [design](../design/2026-12-26-forest-bloom-cards-pay-and-linden-hub.md), approved by the owner on 2026-12-26.

```mermaid
flowchart LR
  subgraph Now
    A[Click a card] --> B[hand.payers takes the oldest seeds] --> C[Click a cell: planted]
  end
  subgraph Target
    D[First click: PLANT] --> E[Next clicks: ABSORBED, until the price is met] --> F[Click a cell] --> G[hand.spend with the chosen cards]
  end
```

## Global Constraints

- Price of a tree: 0, 1, 2, 3 cards in a year, then again from 0, in every round and in free play. With the bought rule: 0, 0, 1, 2.
- Every dealt or stored card can pay, except the planted one and a card born this year.
- Nothing is ever taken that the player did not choose. Pins go.
- Breeding: plus shape, 2 years of rest, a tenth of life from each parent. Only in the group set. Every other reach stays.
- Linden: always, 3×3, itself included. Both parents in the region of the **same** living Linden.
- The word "seed" and the seed icon go from the page. The ground name Seedbed stays.
- **New looks go on the study page first.** `breach-trees.html` is not rebuilt before the owner has picked (Task 5).
- Planting effect: a quarter of a second at most. Nothing flies out of a card into an info window.
- One Node process at a time through `capped.ps1`: 40% for tests and bots, 25% for Chrome, builds with `GOMAXPROCS=1`. Each run about a minute. Stop on an owner heat warning.
- An expected value is changed only with a reason worked out by hand, never copied from the output. No commit until the owner asks.

## Review Focus

1. **Undo after a paid planting:** the absorbed cards are back in their old places, dealt ones too, and nothing is chosen. (Task 5)
2. **Fewer cards left than the price:** the page says that too few cards are left. It does not ask to choose one. (Task 5)
3. **The year ends while cards are chosen:** the choice is empty in the new year. (Task 5)
4. **A card dragged to the board while slots are empty:** nothing is planted, the card stays PLANT. (Task 5)
5. **In the shop, another offer is clicked after cards were chosen:** those cards are free again and nothing was paid. (Task 3 for the rule, Task 5 for the page)

## Files

| File | Job |
|---|---|
| `forestbloom-sim/src/groups.js`, `boardbreed.js`, `merge.js`, `presets.js`, `breed.js` | changed: shape, rest, who can meet, Linden's rule, who can inherit it |
| `forestbloom-sim/test/hub.test.js` | new |
| `keycap-flat/src/forest.js`, `words.js`, `glossary.js`, `cards.js`, `grounds.js` | changed: the page's view of breeding, texts, Linden's small demo |
| `keycap-flat/src/hand.js`, `run.js` | changed: chosen cards pay |
| `keycap-flat/src/pick.js`, `pick-check.mjs` | new: what a click on a card means |
| `keycap-flat/src/pay-marks.js` | new: the marks and the breeding lines, shared by study page and game |
| `keycap-flat/src/pay-study.js`, `src/pay-page.html`, `pay-study-check.mjs` | new: study page, built to `docs/explorations/forest-bloom-word-game/pay-styles.html` |
| `keycap-flat/src/breach.js`, `breach-page.html` | changed: choosing, shop |
| `keycap-flat/run-bot.mjs` | changed: bots pay with cards, new targets |

Paths are under `prototypes/`. Commands run in `prototypes/keycap-flat`.

---

### Task 1: breeding in the simulator

**Interfaces, produces:**
- `groups.js`: `BREED_REST = 2`, `breedShapeOf(cfg): 'plus' | 'square'` = `cfg.breedShape`, else plus for the group set and square for the others.
- `merge.js`: `isHub(rule): boolean`, an always-rule with the ability `birth`.
- `boardbreed.js`: `canMeet(state, a, b): boolean`, only about where two trees stand, not about age or rest.

- [x] **Step 1: baseline.** Run the simulator suite once (`-script "--test --test-concurrency=1" -dir ../forestbloom-sim`) and `hand-check`, `forest-check`, `words-check`, `glossary-check`, `tally-check`, `ground-check`, `events-check`, `run-check`. Write down what is red already.
- [x] **Step 2: write `test/hub.test.js`.** `T(name, x, y, age)` places a rested tree, `born(list, cfg)` runs `boardBreed` once and gives the parents' cells.

```js
test('trees breed in a plus', () => {
  assert.equal(born([T('Oak', 2, 2, 7), T('Oak', 3, 2, 7)]).length, 1);
  assert.equal(born([T('Oak', 2, 2, 7), T('Oak', 3, 3, 7)]).length, 0, 'corners do not touch');
  assert.equal(born([T('Oak', 2, 2, 7), T('Oak', 3, 3, 7)], { breedShape: 'square' }).length, 1);
});
test('Linden lets the trees in its 3x3 breed with each other', () => {
  const far = [T('Oak', 1, 1, 7), T('Oak', 3, 3, 7)];
  assert.equal(born(far).length, 0);
  assert.deepEqual(born([...far, T('Linden', 2, 2, 0)]), [['1,1', '3,3']], 'also a Linden planted this year');
  assert.equal(born([T('Oak', 1, 1, 7), T('Oak', 4, 2, 7), T('Linden', 2, 2, 0)]).length, 0, 'outside');
  assert.equal(born([T('Oak', 1, 1, 7), T('Oak', 5, 3, 7), T('Linden', 2, 2, 0), T('Linden', 4, 2, 0)]).length, 0, 'two Lindens do not add up');
  assert.deepEqual(born([T('Oak', 1, 1, 7), T('Linden', 2, 2, 5)]), [['1,1', '2,2']], 'itself, once grown');
});
test('waking Linden makes no child', () => { /* Aspen 1,1 age 5, Linden 2,1 age 5, plant Oak at 1,2 */ assert.equal(s.born.length, 0); });
test('a tree breeds every 2 years', () => { /* two Oaks side by side, age 6 at the start, five year ends */ assert.deepEqual(births, [1, 0, 1, 0, 0]); });
```
  Expected-value reasoning for the last one: an Oak lives 12 years and breeds past age 6. Year 1: age 7, a child, 1.2 years lost. Year 3: age 9, the next one would leave 9.6, so it may. Year 5: age 11, the next one would leave 8.4, so it may not.

  Two more: a Burrow's two ends breed, and a dead Linden joins nobody. In the same file for `merge.js`: `mergeTrees(Birch, Linden)` has `boost` and `birth`, `mergeTrees(Oak, Linden).rules` equals Oak's own, `mergeTrees(Rowan, Linden)` still clears and bears.
- [x] **Step 3:** run it, expect FAIL.
- [x] **Step 4: implement.** Linden in `GROUP_RULES`: `{ when: { always: true }, reach: { range: 1 }, do: [{ verb: 'change', op: 'create child' }] }`. In `fits`, `birth` needs an always-rule like `boost` does, the recipe line above it stays. `canMeet`: a plus or square step, or the other end of a Burrow, or one hub `h` with each of the two equal to `h` or in `reaches(state, h.genome.rules[0].reach, h, t)`. `boardBreed` goes over all ready pairs that `canMeet`, its order and the rule "once per pass" stay. `BREED_REST` goes into `GROUP_PRESETS` and into `breedMerged`.
- [x] **Step 5:** run it, expect PASS.
- [x] **Step 6: the old tests.** Tests about the **engine** (a birth on a timer, its price, its order: `breed-cost`, `merge` 235 to 267, `ground` 81 to 95, `groups` 102, `groups-breed` 144) keep their expected values and get the old Linden as a local genome `{ every: 2, range 1, pick 1, create child }`. Tests about the **set** (what Linden passes on, years of rest) get new values, each with its reason in a comment. Run the full suite, expect only what was red in Step 1.

### Task 2: the page knows the new breeding

**Interfaces:**
- Consumes: `canMeet`, `isHub`, `BREED_REST`.
- Produces: `laterMates(board, i, land): [{j, years}]` as before, now over all trees that `canMeet`. `reachOf(...)`: for a hub, `hit` holds the living trees in reach that may still breed, `acts` says `birth` for each. `helps('twin', hub)` is false.

- [x] **Step 1: change `forest-check.mjs`.** New cases: Oak (age 6) in cells 7 and 21 with Linden in 14 give one child from `year`, `forced` false; the same without Linden give none; `laterMates` finds the corner tree only with a Linden between; for 40 random boards, `laterMates` names the same first year in which `year` really brings a child of the two. Old cases with Linden's birth on a timer (lines 44, 113, 139, 140) become year-end births of two trees side by side, worked out by hand. The START board example (line 70) is counted again by hand from the list of fires. In `ground-check.mjs`: `helps` is false for Linden on Twin, Sunny and Warm, true on Well.
- [x] **Step 2: `words-check.mjs`:** `Linden:'lets the trees next to it breed with each other'`. Rowan's child: `clears dead trees next to it and gives back the card of the longest-lived one, when a tree dies beside it`.
- [x] **Step 3:** run both, expect FAIL. Implement in `forest.js` (`childrenOf` takes its rest from `BREED_REST`), `words.js`, `glossary.js`, `grounds.js` and `meaning` in `breach.js`:
  - `child` in the glossary: "Two grown trees that touch in a + make a card with abilities of both. Each pays a tenth of its life, then rests 2 years." It must be found in "breed" and "breeds".
  - Pointing at a Linden: "Lets 3 trees breed with each other", with one tree "Lets the Oak breed with it".
  - `seed` in the glossary becomes `card`: "A tree for your hand. Plant it, or let another tree absorb it." Group title "Life and cards". Seedbed: "When the tree here dies, you get its card back."
- [x] **Step 4: Linden's small demo** in `cards.js`: for a hub the child comes from the first and the last tree in `cells`, not from Linden and a neighbor.
- [x] **Step 5:** run `forest-check`, `words-check`, `glossary-check`, `tally-check`, `ground-check`, expect PASS. Run `events-check`: its long chain has a Linden that breeds when woken. If it is red for that reason, leave `event-feedback.html` as built and note it in the session memory.

### Task 3: chosen cards pay

**Interfaces, produces:**
- `pick.js`: `NONE = {plant: null, paid: []}`, `click(pick, id, need): pick`, `ready(pick, need): boolean`. In the shop `plant` is the offer, set with `aim(offer): pick`.
- `hand.js`: `cost(deck)`, `payable(deck, id = null): card[]`, `spend(deck, id, paid = []): deck`, `pay(deck, paid, price): deck`. A refused call gives the **same** deck back. `payers`, `missing`, `keep` and `kept` are gone.
- `run.js`: `buy(run, deck, what, arg, paid = [])`, null when the cards do not fit the price.

- [x] **Step 1: write `pick-check.mjs`.**

```js
let p = click(NONE, 1, 1); assert.deepEqual(p, { plant: 1, paid: [] }); assert.ok(!ready(p, 1));
p = click(p, 2, 1); assert.deepEqual(p, { plant: 1, paid: [2] }); assert.ok(ready(p, 1));
assert.deepEqual(click(p, 2, 1), { plant: 1, paid: [] }, 'free again');
assert.deepEqual(click(p, 1, 1), NONE, 'the tree again: all free');
assert.deepEqual(click(p, 3, 1), { plant: 1, paid: [3] }, 'full: the one chosen first goes');
assert.deepEqual(click({ plant: 1, paid: [2, 3] }, 4, 2), { plant: 1, paid: [3, 4] });
assert.deepEqual(click({ plant: 1, paid: [] }, 2, 0), { plant: 2, paid: [] }, 'nothing to pay: another tree');
assert.ok(ready({ plant: 1, paid: [] }, 0)); assert.ok(!ready(NONE, 0));
assert.deepEqual(aim('tree1'), { plant: 'tree1', paid: [] }, 'another offer frees the cards');
```
- [x] **Step 2: change `hand-check.mjs` and `run-check.mjs`.** Three dealt cards and nothing stored: plant the first with `[]`, the second with the third card, then the hand is empty and `cost` is 2. `spend` refuses, by giving the same deck: too few, too many, a card twice, the planted card, an unknown card, a card born this year. A stored and a dealt card can pay together. With `free2` the costs are 0, 0, 1, 2. `buy` takes exactly the chosen cards, and gives null for a wrong number. The old deck is never changed.
- [x] **Step 3:** run the three, expect FAIL. Implement, expect PASS.

### Task 4: study page, then the owner picks

**Interfaces, produces:** `pay-marks.js`: `looks = [{key, title, say}]`, `slots(need, filled): string` (the empty card slots), `dress(card, role, look)` with role `'plant' | 'absorbed' | null`, `absorb(cards, into, ms = 220): Promise`, `lines(g, pairs, region, middle)` for the board. The styles go into `window.css`, which both pages include.

- [x] **Step 1:** build the page with real cards and the real `pick.js`. Six cards in a row, a small board, price buttons 0 to 3, one shop offer for 2 cards. Click, drag and keys as in the game.

| Look | PLANT | ABSORBED |
|---|---|---|
| 1 Plates | high, gold rim, plate "PLANT", slots above it | dark, a bit up, plate "ABSORBED" |
| 2 Tucked in | high, gold rim, slots at its side | slides behind the PLANT card and looks out from under it |
| 3 Roots | high, gold rim, a sprout sign | dark, a root line runs from it into the PLANT card |

- [x] **Step 2: breeding on the board,** the same in all looks: pointing at a tree marks its plus and draws pink lines to trees it can have a child with. Pointing at a Linden marks its 3×3 and draws the lines between the trees there.
- [x] **Step 3: `pay-study-check.mjs`:** in each look, with prices 0 to 3, the marks match `pick.js` after 30 random clicks. Too few cards: a click on a cell plants nothing. The effect ends within 250 ms. Nothing is cut off at 1280×760 and 390×844. No page errors. Expect `pay study OK`. Look at the pictures beside the game's own cards and repair what is unclear.
- [x] **Step 4: STOP. The owner picks a look,** and says if the breeding lines are clear.

### Task 5: into the game

**Interfaces, consumes:** everything above, and the picked look only. The other looks are removed.

- [x] **Step 1: change the page checks first.** `run-page-check.mjs` plays the bots' moves by clicking the tree, then its paid cards, then the cell: moves carry `paid: id[]`. Add part `pay` with Review Focus 1 to 5. Text for number 2: "Only 1 card left. This tree needs 2." for the rest: "Choose 1 more card to absorb."
- [x] **Step 2:** `breach.js`: `picked` becomes the pick of `pick.js`. Undo restores it as empty, and a new year, a new game and the shop empty it. `#cost`, the pins, `goldSeed` and `noSeed` go. The board accepts a tree only when `ready`. Stored cards that were born this year can be looked at, not used.
- [x] **Step 3: the shop:** click an offer (gold, slots), click cards, click the offer again to buy. Grounds: the cell click buys. "Remove a tree" and "New offers" the same way. An offer that costs more than all cards is disabled. Prices show small card backs. The rule offer says: "Your second tree each year absorbs no card."
- [ ] **Step 4:** build. Run the page checks part by part: `run-page-check` all parts, `cards-check`, `words-page-check`, `breach-check`, `life-check`. Red before this work stays listed, not hidden. Search the page for "seed": only Seedbed is left. **PARTLY, 2026-12-26:** `life-check` not adapted, `breach-check` parts mouse, moving, whole and looks not rerun. The owner asked for fewer test runs.

### Task 6: bots, targets, notes

- [x] **Step 1:** `run-bot.mjs`: `payWith(deck, id): id[] | null` takes dealt cards first, then the oldest stored ones. The stand-ins `first` and `learning` plant while a dealt card can pay, so two trees a year. Rows get `pay: 'cards'`, and only such rows are read. `GROUND` rows without it are not compared with new ones.
- [x] **Step 2: play** seeds 1 to 60 in parts of about a minute, then set `TARGETS` so that, of all runs:

| Still in after round | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| `first` | 80 to 90% | 70 to 80% | 20 to 40% | | |
| `learning` | 90 to 97% | 85 to 92% | 55 to 70% | 15 to 35% | |
| `breeder` and `plain` | | | | | 40 to 60% |

- [ ] **Step 3: judge** on seeds 61 to 100 and write both tables into the design. If the bots that search hold more than 6 cards at a shop in the middle, raise `PRICE` for trees and special grounds by 1 and play again. **SKIPPED, 2026-12-26:** same reason. The table for seeds 1 to 60 is in the design.
- [ ] **Step 4:** also write down: children a run, share of them that needed a Linden, how often each start tree is planted. Linden never planted by any bot is a finding for the owner, not something to hide. **PARTLY:** children a run and plantings per tree are counted, the share that needed a Linden is not.
- [x] **Step 5:** rebuild, run `run-check` and the page parts `lost`, `shop`, `won`. Mark the old Linden in `experiments/tree-groups/REPORT.md`. New session note in `memory/`, its line in `CLAUDE.md` and `AGENTS.md`, playbook lessons, the global pointer.
