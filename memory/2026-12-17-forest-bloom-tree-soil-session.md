# Forest_Bloom Word Game — tree chains and soil, 2026-12-17

**Resume here.** T1 to T9 resolved and built (see end); continue from [seed energy note](2026-12-17-forest-bloom-seed-energy.md), which holds the next step.  The owner wants one well-chosen placement to send a long, understandable chain through almost the whole forest and make Vitality bloom. Trees supply base points. Soil supplies amplification. The player cultivates each cell through trees. The next research task is to test the vocabulary against concrete tree and soil interactions on paper. The scoring formula and depletion await simulation and an owner decision.

## Context and scope

The session began with concern about reports of lost context, wrong answers and meaningless responses. The service status check concerned availability only. We did not establish model degradation. The owner asked for a read-only look at the evolving [word game](../docs/explorations/forest-bloom-word-game/README.md) while Opus worked, then requested brainstorming. Work here covered discussion, a visual comparison, memory and playbook updates. No game changes or simulation runs in this session.

See the [prior session](2026-12-16-forest-bloom-word-game-session.md) for the simulator and FBG-14 rerun. The starting discussion used nine presets and 17 words. The earlier five-mode experiment reported only 2–8 living trees after 80 placements. That prompted a question about accumulation. The owner's answer shifted the emphasis to connected reactions. The old result predates board breeding and cannot predict the proposed system. FBG-14 lets adjacent eligible trees breed subject to age and cooldown. Linden can force breeding at a lifespan cost. This opens more genomes to recombination.

The numbers below follow the conversation and are local to this note. They do not allocate FBG or FBW identifiers. Reasons summarize the discussion, including design rationale offered by the assistant. Only the stated choices are settled. Later explicit corrections take precedence.

## Tree questions and decisions

| # | Question | Answer and reason |
|---|---|---|
| 1 | What should season 80 feel like? | A successful build produces a long word chain and a bloom of Vitality. Forest size alone cannot show whether the pieces work together. |
| 2 | Deliberate construction or surprise? | Both. Players should predict nearby links, discover unexpected consequences, understand them and reproduce them later. |
| 3 | Should words also describe what a tree responds to? | Yes. Expand the causal vocabulary. A new trigger can join two existing chains even when the tree scores nothing. Many distinct genomes can otherwise play alike. |
| 4 | Must we change existing trees? | The owner raised compatibility. Options were extending WHEN, adding a second reaction rule, or redesigning presets. Extending WHEN first and selectively revisiting presets was a recommendation. No migration or second slot was approved. |
| 5 | Can a child inherit WHEN and DO independently? | Yes. A hypothetical death trigger from Rowan combined with Aspen's activation could wake a root network on death. This illustrates a new connection neither parent provided. Independent inheritance of every SELECT field remains unspecified. |
| 6 | Allow bad offspring? | Yes, with minimal semantic constraints. A newborn killer might fuel a death chain. A dead target cannot activate, a missing timer cannot be changed and a removed target cannot be removed twice. Handling an unavailable target at runtime remains open. |
| 7 | Can one placement trigger almost the entire board? | Definitely. This should be achievable by a well-built forest. A bridge between networks can matter more than a high producer. |
| 8 | Automatic or player-triggered blooms? | Hybrid, about 75% toward deliberate placement and 25% autonomous. Timers, aging, breeding and small reactions sustain life. The player's choice should unlock major bursts. This is a feel target, with no fixed percentage of points or events. |
| 9 | Full, partial or no prediction? | Partial (B). Preview immediate connections and effects. Leave distant consequences for discovery. A causal replay after the chain was suggested to support learning. |
| 10 | Sequential, waves or hybrid? | Hybrid (C). Resolve in waves and animate individual causal links so players can follow branching reactions. Ordering of competing effects within a wave remains open. |
| 11 | Reward chain depth or diversity? | Neither. Use addition and multiplication only. The owner wants players to understand why one chain outscores another. Extra depth pays through actual effects. Soil will supply the multiplier. |

### Vocabulary and unresolved mechanics

The baseline verbs are `add`, `boost`, `change`, `activate`, `modify`. Existing timing includes `every N`, `always` and a maturity gate. In WHEN → SELECT → DO, ask which observable change from DO can satisfy another WHEN. Recombination creates new rule structures. Running them together creates new chains. Producer, amplifier, relay, bridge, initiator and regulator are ways to describe a tree's contribution in play.

Candidate triggers discussed were `on death`, `on birth`, `on activate`, `on boost`, `on remove`, `on planted`, `on neighbor planted`, `on connection`, `on new tag` and `on network growth`. No individual trigger list was ratified. Distinguish planting from birth and death from snag removal. Recheck boost against soil ownership. The examples do not establish new preset behavior.

FBG-13 limits answers per caller per season. Alternatives discussed were once per event, a finite resource, or tracking (source tree, event type, responder, rule) per season. The tuple was proposed only. The owner endorsed board-wide reach. Termination still needs a separate check, particularly if fresh children can participate immediately and introduce new identities. A death listener also needs to know whether the source means the victim or the actor causing death.

## Soil questions and decisions

| # | Question | Answer and reason |
|---|---|---|
| 12 | Numeric counter or second word system? | A second compositional language. Strong output requires both good tree production and well-cared-for land. Soil persists across generations, giving the player a reason to tend each cell. |
| 13 | How strict is coupling? | B, bidirectional through explicit interactions. Trees add Vitality and manipulate soil through permitted operations. Soil multiplies tree output. Neither unrestricted cross-system events nor a generic soil power to activate trees was approved. |
| 14 | Single type, composable properties or genome? | B, multiple properties per cell. This permits combinations and makes a tree's location matter. The owner immediately raised the challenge of seeing them beneath trees. |
| 15 | What does the player do with land? | Cultivate each cell through tree choices. Trees are born and die while land can remain rich or poor. No direct soil editing by the player. |
| 16 | Compare mockups and choose a view? | Yes. Compared A, natural soil shade, B, permanent labels, and C, a soil lens, on the same 12×12 example. Chose A normally and C on demand. Inspect a cell for the breakdown. Holding Tab was a suggestion. The temporary companion file is .superpowers/brainstorm/soil-study/content/soil.html if retained locally. |
| 17 | Should productive trees exhaust the land? | Deferred. Compare the value of rotation and restoration against the risk of punishing good chains. Baseline has no automatic depletion. |
| 18 | Passive, dynamic or hybrid soil? | Initially C, hybrid. The later answers below define the allowed dynamics. Do not infer permission for soil to start its own spreading chain. |
| 19 | Unlimited composition, slots or independent quantities? | C, independent quantities with interactions. No fixed slot replacement. The owner corrected the propagation proposal. The player must build the means to spread resources through trees. Every change must be visible. |
| 20 | What changes soil quantities? | A + C, passive interaction and tree-mediated transformation. Properties may jointly affect the multiplier. Moisture alone cannot convert organic matter each season. A tree rule must cause the conversion. Show the cause, affected cell, property delta and multiplier before and after, even if unchanged. |
| 21 | Additive, multiplicative or complementarity formula? | Deferred. Compare all three with the same inputs. Complementarity was suggested, never selected. See the [formula table and simulation questions](2026-12-17-forest-bloom-soil-depletion.md). |
| 22 | Uniform, random or geographical starting land? | C, procedurally generated coherent regions. Conditions should create different opportunities for placement and cultivation. Wetlands, fertile plains, rocky ground, ancient forest floor, dry land, gradual boundaries and generation without a separate biome field were examples. |
| 23 | Fixed, genetic or life-history death deposits? | D, hybrid. Genome determines what is deposited and life history determines how much. This makes breeding relevant to future generations. Count a death deposit once. Clearing its snag later should not duplicate it. Age, activation count, resources and special handling of premature kills remain open. |
| 24 | Which operations can trees inherit? | Approved initial set of deposit, transfer and convert. They let players create, redistribute and transform resources. Exchange was omitted because two transfers may suffice. Consume was exploratory. No separate fourth operation approved. |
| 25 | Is the work complete? | The initial brainstorming is complete. Formal decomposition, implementation, playtesting and simulation of the proposed changes remain pending. |

### What to test next

1. Start with concrete intents. Candidate properties include nutrients, moisture, organic matter and minerals. Mycelium and toxicity were also discussed. The list, property bounds, interactions and coefficients remain open. A property is state. A rule that changes it is an operator. Regional patterns and scoring readouts need no automatic promotion to new words.
2. Check deposit against Alder's existing FBW-17 `add … to soil` and its scalar +0.25 bonus. Check how Birch's direct boost could become soil-mediated. A Birch redesign has not been selected. Check that transfer conserves the moved resource and convert uses its declared inputs. Resolve insufficient stock and competing requests explicitly. Test whether paired transfers really preserve swap behavior under reactions.
3. Trace a placement through branching waves, a death deposit, later snag removal, a transfer and a conversion. Show causal links and every soil delta. Choose when scoring reads a cell if soil also changes in that wave. Compare several placements on the same board and hand, including a nearly board-wide bloom and a weak placement.
4. Run the [controlled comparisons](2026-12-17-forest-bloom-soil-depletion.md) separately. Return findings to the owner before selecting either formula or depletion. No results exist from this session.

General lessons are in [Universal Playbook §4, v3.21](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md).

## Tree open items resolved (2026-12-17, later)

Owner decisions, one at a time. Reasons are assistant proposals the owner accepted.

| # | Item | Decision |
|---|---|---|
| T1 | New triggers | First batch: `on neighbor planted`, `on activate`, `on death`, `on birth`, `on remove` (snag clearing, separate from death). Kept for later sim: `on boost`, `on planted`, `on connection`, `on new tag`, `on network growth`. |
| T2 | Existing trees | Rework some starter presets with new triggers; new starter trees allowed. Which ones = assistant proposes on paper. Old golden kept as time-only reference, new baseline beside it. |
| T3 | Target inheritance | SELECT passes as one block from one parent. Mutation may still change it. |
| T4 | Missing target | Target locked when trigger fires; if invalid at action time, fizzle and show broken link in replay. |
| T5 | Order in wave | Snapshot board at wave start, apply all changes together. Conflicts on same target settled by verb order: helpful first, kill/remove last. |
| T6 | Answer limit | Replaces FBG-13: once per event. Event = type + source tree + affected tree, per season. |
| T7 | Termination | Newborns do not react until next season (can be targeted). Safety cap 200 waves as bug guard; sim reports if hit. Sprout birth cap still separate. |
| T8 | Death source | Source = tree that died. `the killer` target kept for later. |
| T9 | Boost vs soil | Boost stays on tree, additive. Score = (base + boosts) × soil multiplier. |

Next: short design doc of T1 to T9, then paper trace of placements, then preset rework proposal.

## Build status (2026-12-17, end)

Plan `.cursor/plans/implement/2026-12-17-forest-bloom-tree-triggers.md` executed inline, Tasks 0 to 7 done. Branch `feat/forestbloom-triggers`, 9 commits, not merged or pushed; 69/69 tests. Default `chainMode: 'queue'` unchanged; new engine `chainMode: 'waves'`, `presetSet: 'reaction'`. Owner approved reaction presets (doc 09: Aspen, Rowan reworked; Elder, Hawthorn new). Baseline doc 10: chains end (0 cap hits), median 3 waves, player-started share 0 to 1% because bots never build Aspen networks; planner seed 2 runaway 667k unexplained. Deferred minors listed in doc 10 conversation. Owner paused merge choice: has a new idea about the play loop (hand mode: bred child card uses the one placement per season), discussing with another assistant first.

Later same day: explainer updated (commit c17a4bf); owner decisions E1 to E7 on the multi-placement idea recorded in the seed energy note. Branch now 10 commits.
