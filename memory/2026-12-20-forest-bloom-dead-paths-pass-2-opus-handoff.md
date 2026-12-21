# Claude Opus handoff · Forest_Bloom · Dead paths · Pass 2

**Owner approved Pass 2.** Starting from an empty board, when is it worth triggering a tree's death, clearing its snag and planting a successor this season? Compare keeping the tree, waiting for natural death and spending the same resources elsewhere. Keep the 23 core words. Owner and Codex review the results. Claude implements and runs the study.

Read the [Pass 1 review](2026-12-20-forest-bloom-dead-paths-pass-1-results.md), [report 4](../prototypes/forestbloom-sim/experiments/dead-paths/pass-1/REPORT.md) and [earlier Fig findings](2026-12-18-forest-bloom-soil-resume.md). Pass 1 proved that clearing can unlock a placement on a prepared board with zero immediate score. C7 started with three supplied seeds. Pass 2 must earn every seed. The earlier Fig study found no reliable profitable cue in its tested settings. Keep that result separate.

## Scope and CPU budget

Follow the [standing CPU budget](2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first) for all work. Use the corrected [Pass 1 limiter](../prototypes/forestbloom-sim/experiments/dead-paths/pass-1/pacer.mjs). Run its 13 synthetic tests serially first. Use one below-normal-priority worker. Target 50% of one logical processor, check at least every 50 ms of CPU where practical, pause at 700 ms in a rolling second, and stop on a second overrun or owner heat warning. Include selection, cloning, summaries and verification in pacing. No parallel jobs. The owner monitors temperature. Record CPU time, wall time, peak upper bound, pauses and failures. Label short runs separately.

Work in `G:\Projects\Researchs\prototypes\forestbloom-sim`. Read `src/board.js`, `agent.js`, `bots.js`, `economy.js`, `season.js`, `waves.js`, `rules.js`, `presets.js` and `rng.js`. Keep new files in `experiments/dead-paths/pass-2/`. Preserve local changes and earlier evidence. No production edits, new rules, balance changes, installs, commits or pushes. Stop after this study.

## 1. Lock the experiment before measuring

The following are bounded pilot choices for this pass. Record them in a manifest with code hashes, seed list, card priorities, tie breaks, thresholds and stopping rules before evaluating outcomes.

- Use `makeState` with existing defaults plus `boardSize: 8`, `seasonMode: 'multi'`, `chainMode: 'waves'`, `scoring: 'd'`, `presetSet: 'reaction'`, `soilModel: 'scalar'`, `mutationChance: 0`. Exclude Alder from the initial pool because it writes soil. Keep all other reaction presets, ordinary breeding, card costs and timers. Verify soil stays zero. No Potential, upgrades or new trees.
- Only `startSeason`, `play` and `endSeason` may advance gameplay. Use actual hand draws and earned store cards. No injected trees, cards, ages, resources, forced kills, waived costs or hidden RNG inspection. Clone complete decision states with `cloneState`. Record histories so a decision can be reconstructed from its seed. Preserve the original logs separately when cloning.
- Preflight the experiment as data. Validate the roster, runtime trigger names, legal action encoding, eligibility and payment calculations, starting state, clone independence and comparison labels. Use synthetic records to test analysis and accounting. Check that the second placement normally costs 1, the third 2, and a seed used as payment cannot also be planted. Reject mismatched branches, duplicate slots, missing traces and broken accounting before reporting.

## 2. Measure availability before payoff

Use the same 24 seeds, **2201–2224**, under two placement policies for up to 24 seasons each. Count both policies separately. Each seed is one paired unit. Follow the first qualifying decision per history, selected without inspecting future results. Continue the unmodified history to count later opportunities.

1. **Ordinary play.** Run the existing farmer policy. Observe the state after drawing and before the first placement each season. Match its real action sequence, including extra placements. Measure opportunities at these checkpoints only.
2. **Deliberate setup.** Use a deterministic, visible-information builder. Earn seeds with Linden or board breeding, preserve payment reserves, and arrange Aspen, Strangler Fig and Rowan around a broadleaf target. Predeclare placement priorities, a fallback for missing draws and what to do if a position becomes blocked. Use the same checkpoints as ordinary play. Report setup turns, missed draws, early deaths and failed attempts. These histories measure what deliberate preparation can achieve.

One candidate layout to check geometrically uses Aspen (1,2), Rowan (2,2), Strangler Fig (3,2), a broadleaf victim (3,3) and a trigger planting at (0,2). Aspen can reach Fig through the living chain. Rowan covers the victim. Fig should have exactly one eligible broadleaf in range. Keep unrelated trees out of its selection. Build from actual draws, never inject the layout.

Allow two routes. Record which is available before choosing. Prefer the first when both are viable.

- **Fig in hand or store.** From the checkpoint, plant Fig away from Aspen but in its network. Plant beside Aspen to wake Fig, then replant the freed cell. These three placements normally cost 0, 1 and 2. Check for three distinct cards plus three payable seeds if energy starts at zero. Keep and Wait may decline to plant Fig. This route permits genuine natural death.
- **Fig already planted.** A trigger followed by a successor normally costs 0 then 1. A newly placed Fig with period 2 can be due at the next season end. Timers precede aging, so avoiding the trigger may only delay the kill until that same season end. Keep these cases separate from natural succession. Never suppress Fig's timer.

At every checkpoint record nested counts and reasons for loss. Is there a living candidate, a legal trigger, an expected clearer, a distinct successor card, enough remaining energy or payable seeds, and a legal alternative site? Use visible rules to nominate the first opportunity, preferring a unique Fig target. Do not use simulated score or a favourable random outcome to select one. Count ambiguous targets separately. A nominated action that fails to open the site remains in the attempt denominator. If no eligible opportunity occurs, report exactly where the chain broke. Do not add seeds or change rules to manufacture a success.

## 3. Compare legal plans from the identical decision

Freeze the board, season, hand, energy, store, RNG state and exact intended victim, any Fig placement, trigger card, successor and payment IDs before branching. In the first three plans the trigger includes the same preparatory Fig placement if required. Choose rival sites deterministically from visible information, for example highest occupied-neighbour count and then row/column order. Verify each proposed move with `play`. Log rejection and actual outcomes. Do not retroactively switch cards or cells to improve a losing plan.

| Plan | Decision and purpose |
|---|---|
| Replant now | Trigger removal and clearance, then plant the nominated successor on the vacated cell this season. |
| Spend elsewhere | Perform the identical trigger and pay for the identical successor on another legal cell. This isolates the value of that site. |
| Save payment | Perform the identical trigger and end the season without the extra placement. This tests whether planting now is worth its cost. |
| Keep | Use a competitive legal alternative that avoids deliberately killing the victim, then follow the common policy. Track accidental deaths and lost scoring elsewhere. |
| Wait | Avoid triggering early removal and reserve a successor opportunity until natural death and clearance. Use only cards still legally available at that time. Record replacement delay, expired cards and any competing removal. |

Define concrete Keep and Wait actions before measuring. If the plans coincide, record one trajectory and mark the tie. If Fig or blight kills the victim before natural death, record the competing event. Never call it a successful natural wait. Distinguish the opportunity cost of the entire strategy from the narrower site comparison. If the trigger fails, retain its actual cost and use the predeclared fallback, with no fake replacement.

Run through **12 season ends including the decision season**, sampling after the decision and at 1, 3, 6 and 12 ends. After the initial actions use the same deterministic farmer continuation in every arm, except for the predeclared Wait rule. Report unsupported comparisons explicitly. Allow cards, energy, births, costs and occupancy to diverge as outcomes.

### Control draw divergence

For each selected checkpoint, first compare the five arms under the native RNG. Record actual hand sequences and first point of draw divergence. A cloned RNG can diverge after different breeding or selection calls. Report native results separately.

Then run one matched-draw sensitivity comparison per checkpoint. Supply the same future hand draws to each arm through an experiment-local hand RNG used only during `startSeason`, restoring the arm's own RNG afterward. Seed that stream independently by history and season. Keep the decision hand unchanged. Log ordered hand hashes and assert equality each season. Treat this as a controlled comparison, separate from native legal histories. Never leak future cards into a decision. Attribute differences cautiously if other random events diverge.

## 4. Budget and reporting

These pilot limits bound the work. **48 histories, at most 48 decision states, at most 480 continuations** (5 plans × 2 draw conditions per state) **and 4 exact replays**. No extra search games or hidden rollout selection. Pre-register slots, log each start before engine entry and count failed attempts. Use a resumable ledger and atomic checkpoints. If an arm becomes invalid, report it. Never silently retry. Cap runaway branches and mark them unresolved. Replays must use completed cases. Prioritize one positive and one negative site comparison if available.

Primary outcome is paired **difference in cumulative Vitality gained through six season ends**, measured from the checkpoint before any action. Report each horizon separately, including sign reversals by 12 ends. For each policy and draw condition give counts, denominators, paired median, range, wins/ties/losses and individual seed rows. Keep availability, actual execution, conditional payoff and full attempted-plan results separate. Report attrition and ties. Several horizons, policies or arms on the same seed are not independent games.

Explain where value came from. Trace the original tree's remaining life, direct and returned points, activations, relay effects, triggered deaths, blight, snag duration, seed spending, missed breeding, successor use and the next legal planting. Include a zero-immediate-score example if observed. Use actual waker IDs and root credit without double counting. Evaluate visible cues such as remaining lifetime and seed surplus as exploratory observations. Avoid inferring human enjoyment or a universal strategy.

Return `REPORT.md`, scripts, tests, manifest, action logs, checkpoints, ledger, compact paired results, selected traces, input and output hashes and CPU records. Independently audit legal prefixes, branch equality at entry, hand matching, costs, store balances, unchanged soil, scoring totals and replay equality. Keep essential evidence outside ignored `out/`. End with one owner decision grounded in the results. No Pass 3, roster edits or vocabulary expansion.
