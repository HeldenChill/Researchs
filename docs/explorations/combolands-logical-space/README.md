# Combolands as Logical Space

Pass 1 audit of Combolands (Crux Games, 2026, roguelike city builder, v1.0.7a) with playbook v3.9, on paper. Two aims: a foundation for the owner's own design work (Forest_Bloom), and a theory test case.

Status 2026-12-14: Pass 1 drafted. P2 to P4 checked on paper; P5 to P7 PENDING (no simulator, no playtest). Owner review pending.

| File | Content | Status |
|---|---|---|
| [00 P0 and intent](00-p0-and-intent.md) | P0 written backward: R-1 to R-12, targets I6 (primary), I1, I3, I5, viability V-1 to V-5 | Drafted |
| [01 Raw mechanics](01-raw-mechanics.md) | Source register S-1 to S-13, mechanics CM-1 to CM-72 | Drafted |
| [02 Source discrepancies](02-source-discrepancies.md) | D-1 to D-15 | Drafted |
| [03 Basis, state, action, operators](03-basis-state-action-operators.md) | Building-level basis, X-1 to X-21, A-1 to A-9, week operator chain, Ω | Drafted |
| [04 Gates](04-gates.md) | P2, P3, P4 on paper; P5 to P7 pre-registered, PENDING | Drafted |
| [05 Game layer](05-game-layer.md) | G-1 to G-16, loops, findings for sandbox-to-game | Drafted |
| [07 Ontology check and lessons](07-ontology-check-and-lessons.md) | 9 traps, hazards H-1 to H-6, lesson proposals LP-1 to LP-5 | Drafted |
| [08 Primitives and interaction depth](08-primitives-and-interaction-depth.md) | Primitives (CL-3), coverage check, interaction depth finding, one extra Pass 2 test, stress test on 14 buildings | CL-3 to CL-5 approved |
| [Visual overview](Combolands-Logical-Space-Overview.html) | Animated HTML overview in the Forest_Bloom overview style | Built |
| [Pass 3 explainer](Combolands-Pass3-Primitives-Explainer.html) | Pass 3 words, five verbs, 9 objects built from words, registry and coverage; live Motion Canvas animations (source `prototypes/combolands-explainer`) | Built 2026-12-16 |
| [source/](source/) | Imported claude.ai artifacts (S-1, S-2), and the Industrial and Neutral rule excerpt of the deilru guide (2026-12-15) | Imported |
| [Pass 2 simulator](../../../prototypes/combolands-sim/) | Node simulator of the 27 Industrial and Neutral buildings; [design](../../../.cursor/plans/design/2026-12-15-combolands-sim.md), [plan](../../../.cursor/plans/implement/2026-12-15-combolands-sim.md) | Built, 83 tests green; sweep not finished (too slow, see memory) |

There is no file 06: the market study was cut (CL-2).

| Decision | Date | Content |
|---|---|---|
| CL-1 | 2026-12-14 | Research documents in English |
| CL-2 | 2026-12-14 | Gameplay only, no market study |
| CL-3 | 2026-12-15 | Primitive set in [08](08-primitives-and-interaction-depth.md): `connect` and `boost` separate, enclosure is a Wall parameter |
| CL-4 | 2026-12-15 | Add `modify`; a counter may live on a piece; `duplicate range` widens to `placement rule`; value source is a parameter |
| CL-5 | 2026-12-15 | `filter` tests any target property; depending on success is a parameter |
| CL-6 | 2026-12-15 | Pass 2 scope A (Industrial plus Neutral, 27 buildings), buildings as data rows over the CL-5 words; chain share bar 30%, claim depth in chains only if the activate share alone clears it. Sample size: 10 seeds then 25, not the registered 200 (proposal, owner agreed to run 10 first) |
| CL-7 | 2026-12-15 | Cap rule in the simulator: every run that is not refused counts toward the cap, zero-score runs included (fixes a two-Depot endless loop). `countsWhenZero` no longer has an effect |
| CL-8 | 2026-12-15 | Pass 3 scope: all of Combolands (132 buildings, 15 councillors, paints, perks, heirlooms, potions). Goal: cover with the fewest primitives, then reduce |
| CL-9 | 2026-12-15 | Covered = row written in words, passes `validateRow`, no `custom`, no unknown kind; every new word gets one program-run sample test (pick C) |
| CL-10 | 2026-12-15 | Pass 3 approach 1: data rows in the simulator format, guild by guild, word approvals in one batch per guild |
| CL-11 | 2026-12-15 | Depth, I6 (best versus random) and sweeps set aside: "best" may not be best enough, needs research first |
| CL-12 | 2026-12-15 | Batch 1 (Arcane, Rogues) words, as recommended: placement rule `needs.max`; `potions` counter; `connect` as data (`connects: 'orth'` Railway, `'all'` Portal); `terrain` filter alone works on occupied tiles; a removed piece hears its own removal (`removed`, reach self); `scored` signal with amount, filter `amount: '>0'`. Built, each with a sample test |
| CL-13 | 2026-12-15 | "Covered" also requires the simulator to run the row: `cover.js` checks signal events, `needs` keys and counters the interpreter really has, beyond `validateRow` |
| CL-14 | 2026-12-15 | Batch 2 (Agricultural, Maritime) proposals P2-a to P2-p approved as recommended (09 section 4). Shoreline (P2-i) = an Ocean tile next to land (derived, not a 4th terrain). Built 2026-12-15 (15 words, each with a sample test) |
| CL-15 | 2026-12-15 | Batch 3 (Civic, Commercial) proposals P3-a to P3-n (no P3-l) approved as recommended (09 section 4). Built 2026-12-15 (13 words, each with a sample test) |
| CL-16 | 2026-12-15 | Batch 4 (Martial, Frontier) proposals P4-a to P4-d approved as recommended (09 section 4). Built 2026-12-15 (4 words) |
| CL-17 | 2026-12-15 | Batch 5 (councillors, modifiers with source text) proposals P5-a to P5-l approved as recommended (09 section 4). Built 2026-12-15 (12 words) |
| CL-18 | 2026-12-16 | Reduce phase group A1 (counters) approved: potions, blueprints, votes/upgrades, paints dropped (counter names are instances of base `add to`); heirloomValue entry split, value-from-counter goes to A3 (10 section 2). Not built yet |
| CL-19 | 2026-12-16 | Reduce group A2 (conditions) approved: onlyIf and ifTarget merged into one `if` (select finds at least 1 target; step form uses `from: targets`, no new pick); minVotes moved to A6 (10 section 3). Not built yet |
| CL-20 | 2026-12-16 | Reduce group A3 approved: perEach, per distinctKind, perAround, boost-to-self merged into general `per {select, count, each}`; value-from-counter, stored+eventAmount, ownMultAbove1 merged into `value {read, times}`; reset becomes an add; councilMult to A6 (10 section 4). Not built yet |
| CL-21 | 2026-12-16 | Reduce group A4 approved: needs entry = `{reach, r?, filter, min?, max?}`; needs.adjacent.orth and needs.global dropped (base reaches `orth`, `global`); needs.max and needs.range.allTerrain merged into one needs bound (`min`/`max` number or `'all'`); needs counts with plain geometry, no rails or circles (10 section 5). Not built yet |
| CL-22 | 2026-12-16 | Reduce group A5 approved: modify guild dropped (field name, value as `set`); modify reach and whenInRange false merged into one reach circle (`circle`, `anywhere`); modify sign kept (flip has no add or set rewrite) (10 section 6). Not built yet |
| CL-23 | 2026-12-16 | Reduce group A6 approved: removed (self) dropped (base removed + reach self); scored and gained merged into `added` with `to`; grown and changed merged into `changed` with `op` (Brewery, Fountain get op filter create/remove/transform); councilMult into `read`; triggered, vote, minVotes kept (10 section 7). Not built yet |
| CL-24 | 2026-12-16 | Reduce group A7 approved: rarity dropped (base tags; paints was already A1); coveredBy filter dropped into `neighbours {reach}`; bySource and byMove merged into `cause`; 16 others kept (10 section 8). Not built yet |
| Approach | 2026-12-14 | Paper decomposition now; simulation is Pass 2 |

Open questions: CQ-1 to CQ-8 in [03](03-basis-state-action-operators.md) section 8; CQ-11 (Post Office: which event of the building below counts, 2026-12-15); CQ-9 (can an item raise the enchantment multiplier?) and CQ-10 (Ghost and Rainbow paint on one building) in [04](04-gates.md).

Next gates, each needs owner approval: Pass 2 headless simulator for P5 and P6; mapping Combolands' game layer onto Forest_Bloom.

[Design](../../../.cursor/plans/design/2026-12-14-combolands-logical-space.md) · [Plan](../../../.cursor/plans/implement/2026-12-14-combolands-logical-space.md) · [Base theory](../../theory/Logical-Space-Base-Theory.md) · [Playbook](../../../.cursor/playbooks/playbook-decompose-game-to-logical-space.md)
