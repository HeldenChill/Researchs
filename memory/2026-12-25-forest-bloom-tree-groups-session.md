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
- **Fig harms its owner:** without its rule the farmer scores 2.65 times as much (18 of 20 seeds).
- **Cypress does almost nothing:** 0.99, 1% of the points.
- Alder and Aspen carry the forest: without them 11% and 20% of the score is left.

Proposed, not applied: Fig picks the oldest target instead of a random one, Cypress pays years lived × 10. Test cost: 48 games.

## Next

1. Owner's answer on the numbers.
2. A plan for the pixel page: fourth color, signs, three new tree drawings (design section 7).
3. Check the 29 older tree ideas against the 24 words. Six words are free.

## Reusable lessons

- **Run simulator tests with `npm run test:paced -- <files>`** in `prototypes/forestbloom-sim`. It keeps them inside the [CPU budget](2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first). One old test (`same seed, same result`) always gives one overrun.
- The pacer cannot pause inside one season. Two heavy seasons in a row broke the limit. `pacedStep` in `experiments/tree-groups/balance.mjs` rests a second after a heavy step and ends a game that explodes.
- Points per tree in Shape D are `base × mult` through the whole chain. `base × own` missed more than half. `addPoints` in the same file does it, with a test.
- Hands, breeding and random picks share one row of random numbers. A silenced tree can change later hands. Read medians, not single seeds.
- Source files have CRLF line ends. Scripted edits must handle that and fail loudly.
