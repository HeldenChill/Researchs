# Forest_Bloom · Tree groups, chains, breeding and Fig · 2026-12-25

**Resume here for words and rules.** Everything is on branch `feat/forestbloom-tree-groups` (from `bed915a`, which is `main`). Not merged, not pushed.

## Start here: breeding

**State at the end of the third session of the day.** Merged breeding is designed, approved, built and tested as the switch `breedRule: 'merge'`. It is off by default. [Design](../.cursor/plans/design/2026-12-25-forest-bloom-merging-abilities.md), [plan](../.cursor/plans/implement/2026-12-25-forest-bloom-merging-abilities.md) (done up to the owner's answer), [report](../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md#merged-abilities-tested).

**Open question, asked and not answered:** add a ceiling first and test again, or put `merge` into the set as it is? The owner closed the session to continue in a new one. Ask again before changing anything. My pick is the ceiling.

**What the owner wants from breeding**
- Players discover both intended and surprising combinations themselves (2026-12-17, [seed energy note](2026-12-17-forest-bloom-seed-energy.md)).
- Over many generations: first the numbers grow, second the abilities of both parents merge into a new one. "The DOES need to be more break, to become a new logical skill space."
- Two slots per tree first (approach A), then special pairs as recipes (approach C) "with reasonable ability, maybe C can causing new word, so becareful".
- **No choice at birth.** Two possible children with the player picking one was rejected: twenty births would mean twenty choices.

**How merged breeding works**

```mermaid
flowchart TD
  A["Two trees breed"] --> B["One coin picks the body: when, where, whom, life, abilities"]
  B --> C{"Same ability in both"}
  C -->|yes| D["It grows one step, a free slot is filled too"]
  C -->|no| E{"Can the other ability act here"}
  E -->|yes| F["It joins at starting size, two at most"]
  E -->|no| G["The main ability grows one step"]
```

- Seven abilities: points, wake, birth, soil, boost, life, clear. Fig (life, points) and Rowan (clear, points) start with two. **Walnut's lost year is the price of waking, not an ability.**
- One step: points +10 or age times 2 more, soil +1, boost +0.5, life 1 year more. Waking, birth and clearing have no number: reach grows to 3, then **life grows by 2 years**.
- Laws L17 (merging) and L18 (a birth takes one partner, the oldest target, and waking on a timer always costs a year), in [doc 12](../docs/explorations/forest-bloom-word-game/12-vocabulary-grammar.md).
- Without the switch every part still comes from one parent by its own coin: 39% of the children are copies, nearly 5% can never act, and numbers do not grow. With `merge`: no copies, all can act, but only 65 different rules in the first generation against 318.

**Result:** 80 games, network and saver, 20 seeds each, against coins

| | Network | Saver |
|---|---|---|
| Score, geometric mean | × 7.2 (2.7 to 19.0) | × 4.9 (3.1 to 7.6) |
| Score, middle game | × 3.9 | × 4.1 |
| Chains of 3+ steps | 265 against 97, within luck. Not denser per act | 349 against 111, denser too |
| Points per act, drawn trees, then generation 3 and later | 28, then 434 | 23, then 107 |
| Ended by the CPU limit | 0 against 3 | 0 against 0 |
| Most planted sort inside one game, middle | 38%, coins 23% | 26%, coins 17% |

All five written rules pass. **They missed two problems:**
1. **Growth has no ceiling.** Four of 17 network games are 58 to 653 times their coin game (seeds 12, 16, 18 and 19). Life reaches 38 years, a drawn tree has at most 12. The design said "time limits them". That was wrong: a forced birth ignores the breeding age, and growth itself makes life longer.
2. **Less variety inside one game.** The rule counted all games together.

**If the owner says ceiling, start here**
- Code: the last line of `grow` in `src/merge.js`, `else tree.lifespan += 2`. Proposed: stop at 12.
- Decide what grows when life is full. If nothing does, some children become copies, and the test `every pair: no copy` will show it.
- A life ceiling may not be enough: "points from age" also multiplies times, age and number of trees in reach (seed 16). Test life alone first, then look at that game again.
- Update L17, the size table in design section 3, and the 19 cases in `test/merge.test.js`.
- **New pass rules:** keep the five, add a highest score (the Walnut test had "at most × 3", it was forgotten here) and measure variety inside each game.
- 40 merge games are enough. The coin games are saved. All 80 took under a minute, so testing is cheap. Move the old merge rows to a file of their own first, or finished games are skipped.

**After that:** step C, two recipes without new words: clear + wake and clear + birth, each with its own plan.

**Know before testing**
- Only the network and saver bots plant bred trees. Farmer and scorer say nothing about breeding. No bot chooses who stands beside whom, so aiming for a child is not measured.
- Bred trees are what can lengthen a planted chain. With Walnut as a 15th tree, network reached up to 8 steps, but one game holds 66 of 88 such chains.
- Mutation steps through fixed lists. A number that grew past its list no longer mutates. It never falls back.

**Branch: keep as is** (owner, 2026-12-25). No merge, no push. Local commits are fine. Pushing `main` is an older open question.

## What the owner decided

- Art is closed for now: "our visual and theme is resolve, now we go back to word problem".
- Groups must be "meaningful in both logic and visual". One more group and up to 30 words allowed, "freely to try".
- Picked direction A, group = job. Approved the [design](../.cursor/plans/design/2026-12-25-forest-bloom-tree-groups.md), the [plan](../.cursor/plans/implement/2026-12-25-forest-bloom-tree-groups-simulator.md) and 544 games. After the CPU stop: "yes, add the limits and play the remaining games".
- **"affect of a tree is not only from point, but from it connecting ability too".** Rate every tree by both.
- Yes to testing Fig picking the oldest and Cypress hearing a birth, one at a time.
- **Poison is a tool, not a punishment.** Asked "can we change the way poison affect?" and picked C of three ideas: touching trees act an extra time and pay a year for it. After two tests: "yes, put Walnut in Willow's place, end old poison". Breeding gets fixed later.
- Yes to repairing the inherited life, putting the new Cypress in the set, and testing the breeding rule.
- **Fig's poison is too much, find a new mechanism.** The owner's own ideas: kill and absorb, kill and do something with the soil.
- **Merged breeding:** approved the design and the plan, and chose to have it built inline. Whether it goes into the set is open.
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
| **Breeding that merges abilities** (network and saver) | 80 | × 7.2 and × 4.9, all 5 rules passed, but growth has no ceiling | Switch `breedRule: 'merge'`, **waiting for the owner** |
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
| `breed-rule.mjs age` or `merge` | A breeding rule against coins, with a verdict per rule. `sortOf` names what a tree does without its sizes |
| `evidence/` | All games as rows. Finished games are kept by name: move a file away before playing with new numbers |

Games before the Cypress and life changes belong to commit `adb39a4`. Check it out to replay them. **Newest baseline:** the rows with side `swap` in `evidence/walnut.jsonl` are the present set, farmer 20 and scorer 8. For network and saver: the `coins` rows in `evidence/merge-rule.jsonl`, 20 each. The set before Walnut is side `feed2` of `fig-kill.jsonl`, switch `willow`.

After an engine change, replay saved games with `playJob({ set: 'groups', bot, seed, change })` and compare `vitality`. 27 of 27 were the same at `abaea59`.

Merging: `src/merge.js` (no luck in it), the coin and the name in `src/breed.js`, one partner per birth in `src/waves.js`, tests in `test/merge.test.js`. Five saved farmer games in `balance.test.mjs` guard that a switch changes nothing while it is off.

Strangling in the engine: a step `add −2 to lifespan`, with `pick 1 by oldest`. No new word. `killSoil` is 1 in the group set and 0 elsewhere, `killPoison` is off in the group set and on elsewhere. The price of a Walnut wake travels as `toll` on the wake event (`waves.js`). L15 now says "a mix whose job, its first step, can never change anything": Fig's job on dead trees could still score with its second step.

The probes, `breeding.mjs` and `connect.mjs` count every act of Fig as a kill or expect the fast kill. Play them again at commit `ea0723c` or older.

## Next

1. Breeding, see [Start here](#start-here-breeding).
2. A plan for the pixel page: fourth color, signs, three new tree drawings (design section 7), and the new trees and kill.
3. Check the 29 older tree ideas against the 24 words. Six words are free.
4. More event-to-event trees, if the owner wants longer chains.

Small things left:
- The pixel page still plays the old trees with Willow, the old Fig and poison.
- The explainer page still says "23 words". The sentence checker accepts "one per group by random".
- `keycap-flat/src/scoring.js` was adapted to the life repair, but `breach-trees.html` was not rebuilt.
- The engine writes all ancestors into a bred tree's name, which doubles with each generation. `balance.mjs` shortens names, the engine does not. With `merge` names stay short (`Oak x Aspen g3`).
- With today's coin breeding, 3 of 20 network games run away and are ended by the limit (4 of 20 before Walnut).

## Reusable lessons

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
- General lessons are in the playbook: [v3.54](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md#connect-not-only-score-2026-12-25) for the first session, [v3.55](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md#swap-not-add-2026-12-25) for Fig and Walnut, [v3.56](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md#merge-and-grow-2026-12-25) for merged breeding.

Related: [dead paths and the 23-word decision](2026-12-20-forest-bloom-dead-paths-session.md) · [pixel page and art](2026-12-24-forest-bloom-art-concepts-session.md)
