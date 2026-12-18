# Forest_Bloom — Ecological relationships and value inversion

2026-12-18. Owner requested preservation of both idea rounds. **Design hypotheses only.** Names are working names. Alternatives on the same row are separate versions. No new tree, word, rule, theory principle or experiment group approved here. Owner and Codex lead design. Claude implements experiments.

## Design question

Can a tree change what the player wants to do with an existing condition? Keep the cost real. Deadwood still occupies a cell even when it earns points. The player should sometimes want to keep it and sometimes want to clear it. If creating the problem always pays, the tension disappears.

Follow one cell through growth, maturity, death, decomposition, fertility and regrowth. Empty space benefits Cactus. Planting starts reactions. Maturity enables production. Age rewards Sequoia. Deadwood feeds Mushroom. Clearing it wakes Elder. Fertility may support the next planting. This is a possible sequence across seasons, not a claim that the engine chains all stages today.

## Candidate catalogue

| Working name | Proposed behavior |
|---|---|
| Bamboo | Neighbor planted → accelerate nearby timers. |
| Mangrove | Neighbor dies → increase surrounding soil, or concentrate fertility on the death cell. |
| Mushroom | Version A earns points from soil on deadwood removal. Version B earns points each season per nearby snag left standing. Compare harvest with preservation. |
| Phoenix Tree | On its own death, activate neighbors. Distinguish from a surviving tree hearing another tree die. |
| Cherry | Neighbor matures → boost nearby trees. |
| Banyan | Neighbor activates → accelerate nearby timers. |
| Parasite | Timer expires → take lifespan from a neighbor for points. |
| Sequoia | Timer expires → earn points based on own age. |
| Fern | Neighbor dies → create offspring. Respect player control over planting stored offspring. |
| Cypress | Deadwood removed → extend nearby lifespans. |
| Maple | Neighbor planted → score surrounding species diversity. |
| Baobab | Timer expires → convert accumulated soil into points. Test the cost of spending fertility. |
| Coffin Tree | Neighbor dies → score the deceased tree’s age. |
| Undertaker | Clear nearby deadwood and inherit its accumulated fertility. Define how cell soil transfers before testing. |
| Cactus | Score each empty adjacent cell. A new neighbor costs future income. |
| Hermit Pine | Activate only with no adjacent living trees. |
| Orchid | Gain boost for each missing neighbor. Define whether snags count separately from empty cells. |
| Dandelion | Create offspring when enough surrounding space is empty. |
| Nightshade | Score each nearby blighted tree. |
| Witch Hazel | Cure blight and activate affected trees. |
| Plague Bloom | Gain boost when blight spreads nearby. |
| Ash Tree | Gain fertility when blight kills a neighbor. |
| Autumn Maple | Gain boost proportional to lifespan already spent. |
| Century Tree | Release accumulated value in its final season. |
| Eternal Oak | Gain lifespan whenever a neighbor dies. |
| Pioneer | Produce more on poor soil. |
| Lichen | Restore fertility only on depleted cells. |
| Desert Rose | Gain boost when seed storage is empty. |
| Scavenger | Score when neighboring resources run out. Define which resource first. |

Other directions to retain include overcrowding rewarding density, short lives enabling rapid turnover, excess stored seeds as potential, monoculture rewarding same-species cooperation through a specialist, long timers charging a larger release, and broken root networks allowing independent subnetworks.

## Conflicting strategies to explore

- **Death and decomposition.** Fig kills Phoenix. Mangrove enriches soil, Fern creates offspring and Phoenix could wake neighbors. Mushroom B benefits from keeping the snag. Rowan clears it for Elder and Mushroom A. Check whether the player can influence timing through placement or roster choices before assuming a choice exists.
- **Ancient forest.** Cypress or Eternal Oak prolongs production. Sequoia values survival, Fig can cash in age, and Phoenix or Century Tree rewards a timely ending.
- **Rapid succession.** Plant near Bamboo, accelerate production, then replace short-lived trees. Compare with preserving old trees.
- **Fertility.** Death feeds Mangrove, soil accumulates, Baobab harvests. Pioneer and Lichen may improve a poor site until replacing Pioneer with a fertility beneficiary such as Oak becomes attractive. Distinguish the tree improving soil from the tree losing its advantage.
- **Space and composition.** Aspen rewards connected forests, Cactus rewards gaps. Compare same-species specialists with Maple’s diversity reward. Check board edges for unintended free benefits.
- **Disease.** Allow spread for Plague Bloom and Nightshade, then contain it with Witch Hazel. Early containment sacrifices production. Waiting risks losses. Ash Tree could salvage some value from deaths.

## Proposed first set and detector

Keep the 11 reference trees as controls. First shortlist was **Phoenix, Mushroom B, Cactus, Sequoia, Nightshade and Pioneer**. Explore singles, replacements and groups. No requirement to add all six. Check expressibility before implementation.

For each legal choice, replay comparable states with and without the action under matched future randomness, budget and follow-up policy. Compare short and cumulative returns. Ask how often the preferred action reverses across reachable contexts, and whether a player can anticipate why. Examples include planting, killing, clearing a snag, improving soil, connecting forests and extending lifespan. For automatic effects compare legal setup choices or label a forced intervention diagnostic. A reversal is a candidate signal, not proof of fun. Look for cost, commitment, risk and alternatives under [L22](2026-12-18-logical-space-emergence.md).

## Claude’s implementation checkpoint

[Generator report](../prototypes/forestbloom-sim/experiments/tree-generation/README.md) and [Claude’s session memory](2026-12-18-forest-bloom-tree-generation-map-session.md). Within the bounded one-rule search, 52,920 passed the permissive validator, 19,350 were engine-supported and 1,512 of those inert, leaving 17,838 potentially effective sentences. This does not establish strategic diversity. Claude reported 11/11 experiment and 121/121 simulator checks passing.

- G1 Mourner relays nearby deaths. Its Fig trace does not establish Phoenix self-death support or matched-budget superiority. Fig kills living trees. Rowan clears snags.
- G2 tests a birth listener with Linden. G3 replaces Rowan with a timed snag harvester. G3 could help contrast removal with Mushroom B preservation. G4 compares a planting payout with Aspen. G5 tests conifer culling with Yew.
- Points, soil, boost and timer changes emit no immediate event in the reported engine. Distinguish reading state later from hearing a change now. The generator’s findings apply to its bounded search. Recheck each new idea for missing vocabulary, unsupported engine behavior and actual reachability.
- **Still open** — TG-1 slot compatibility, TG-2 implementation scope, TG-3 activation reach, TG-4 death versus removal, TG-5 soil on unoccupied cells, and group selection. No answers implied by this note.
