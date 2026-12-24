# Forest_Bloom · Tree groups · 2026-12-25

**Resume here for words and rules.** The group of a tree is now its job. Built and measured in the simulator on branch `feat/forestbloom-tree-groups`, not merged, not pushed. **Open: the owner decides which numbers to change** ([report](../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md)).

## What the owner decided

- Art is closed for now: "our visual and theme is resolve, now we go back to word problem".
- Groups must be "meaningful in both logic and visual". One more group and up to 30 words allowed, "freely to try".
- Picked direction A, group = job. Approved the [design](../.cursor/plans/design/2026-12-25-forest-bloom-tree-groups.md), the [plan](../.cursor/plans/implement/2026-12-25-forest-bloom-tree-groups-simulator.md) and 544 games.
- After the CPU stop: "yes, add the limits and play the remaining games".

## What exists

| Group | Job | Trees |
|---|---|---|
| Broadleaf | points, fixed number | Oak, Hawthorn, Maple (new) |
| Conifer | points from age | Yew, Sequoia (new), Cypress (new) |
| Flowering | birth and death | Linden, Rowan, Strangler Fig |
| Pioneer (new) | helps others | Birch, Aspen, Willow, Alder, Elder |

- Word 24: `one per group` (FBW-25). Laws L14 (group follows the job) and L15 (every child can act). [Doc 12](../docs/explorations/forest-bloom-word-game/12-vocabulary-grammar.md).
- Simulator: `presetSet: 'groups'`. The older sets play exactly as before.
- 200 of 200 tests pass.

## What the 544 games showed

- No tree rules the clustered forest: largest tree share for the farmer is Maple with 31%, against Yew with 41% in the old set.
- **Owner's correction:** a tree's effect is "not only from point, but from it connecting ability too". The saved games were replayed to read who woke whom ([Points and connections](../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md#points-and-connections)).
- **Fig is a key connector with too high a price.** Without it: no chain of 4+ steps, but 3 times the score. It carries 28% of the points and makes 3%.
- **One road to long chains:** Aspen, Fig, Rowan, Elder. Without Rowan 5% of the chains of 3+ steps are left.
- **Cypress adds neither points nor links** (score × 0.97, 0.90 to 1.05). Its partner Fig also eats it.
- **No tree hears a birth,** so Linden wakes nobody.
- Alder multiplies (score × 0.10 without it), Aspen wakes (× 0.18).

**Tested, 56 games, owner said yes** ([results](../prototypes/forestbloom-sim/experiments/tree-groups/REPORT.md#two-changes-tested)). The set is unchanged, both are switches in `balance.mjs`:

- Fig picks the oldest: **failed**, score × 0.86, long chains down. Its victims are 1.7 years old on average, so there is no old neighbor to pick.
- Cypress hears a birth: score × 1.11, 13% more chains of 3+ steps, its own points 3.8% to 10.7%. Missed the written score rule narrowly. Owner decides.

**Chains and breeding** ([proposal, not approved](../.cursor/plans/design/2026-12-25-forest-bloom-chains-and-breeding.md)):

- A planting chain cannot pass 4 steps: Aspen wakes the whole connected forest at step 2, so later waking finds nobody. Only trees that turn one event into another lengthen it.
- **Flaw in the code, not repaired:** the year Linden charges is taken from the parent's genes, so lines are born with ever shorter, even negative, life.
- Bred numbers never grow. 43% of possible mixes copy a parent.
- Proposed: different groups, older gives the job and younger the rest. Same group, one number one step better.
- Farmer and scorer never plant bred seeds. Use network and saver to test breeding.

## Next

1. Owner's answer on the numbers.
2. A plan for the pixel page: fourth color, signs, three new tree drawings (design section 7).
3. Check the 29 older tree ideas against the 24 words. Six words are free.

## Reusable lessons

- **Run simulator tests with `npm run test:paced -- <files>`** in `prototypes/forestbloom-sim`. It keeps them inside the [CPU budget](2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first). One old test (`same seed, same result`) always gives one overrun.
- The pacer cannot pause inside one season. Two heavy seasons in a row broke the limit. `pacedStep` in `experiments/tree-groups/balance.mjs` rests a second after a heavy step and ends a game that explodes.
- Points per tree in Shape D are `base × mult` through the whole chain. `base × own` missed more than half. `addPoints` in the same file does it, with a test.
- **Judge a tree by points, points carried, and what happens to long chains when its rule is off.** Points alone called the best connector a pure harm. `connect.mjs` does it.
- Hands, breeding and random picks share one row of random numbers. A silenced tree can change later hands. Read medians, not single seeds.
- Source files have CRLF line ends. Scripted edits must handle that and fail loudly.
