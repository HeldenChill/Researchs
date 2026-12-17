# Forest_Bloom word game: reaction triggers and chain resolution (T1 to T9)

Status: draft, awaiting owner approval. Source: owner decisions 2026-12-17, recorded in `memory/2026-12-17-forest-bloom-tree-soil-session.md`.

## Intent

One well-chosen placement should start a long chain the player can follow across most of the forest, ending in a Vitality bloom. Today trees only fire on time (`every N`, `always`, maturity gate), so they never react to each other. New trigger words let one tree's DO satisfy another tree's WHEN.

## Goals, non-goals, anti-goals

- Goal: chains can reach most of the board; the player can follow, predict nearby links and reproduce a chain.
- Goal: about 75% of big blooms come from player placement, 25% autonomous.
- Non-goal: soil formula, soil depletion, sprout birth cap (separate decisions).
- Anti-goal: chains the player cannot explain; infinite loops; outcomes that depend on hidden cell order.

## Decisions

| # | Decision |
|---|---|
| T1 | New WHEN words, first batch: `on neighbor planted`, `on activate`, `on death`, `on birth`, `on remove` (snag clearing, distinct from death). Kept for later sim: `on boost`, `on planted`, `on connection`, `on new tag`, `on network growth`. |
| T2 | Rework some starter presets to use new triggers; new starter trees allowed. Choice of presets = builder proposal, owner reviews. Current golden kept as time-only reference; new baseline added beside it. |
| T3 | Breeding: WHEN, SELECT, DO each come from one parent. SELECT passes as one block. Mutation may still change it. |
| T4 | Target locked when the trigger fires. If invalid when the action runs, the action fizzles and the replay shows a broken link. |
| T5 | Each wave reads a snapshot of the board taken at wave start; all changes apply together. Conflicts on one target settle by verb order: helpful verbs first, kill/remove last. |
| T6 | Replaces FBG-13. A tree answers a given event at most once per season. Event identity = event type + source tree + affected tree. |
| T7 | Trees born during a chain do not react until next season, but can be targeted. Safety cap 200 waves per placement, bug guard only; sim reports any hit. |
| T8 | `on death` source = the tree that died (natural or killed). `the killer` target kept for later. |
| T9 | `boost` stays on the tree and is additive. Score = (base + boosts) × soil multiplier. |

## Chain resolution flow

```mermaid
flowchart TD
    P[Player places tree] --> E[Emit events: neighbor planted]
    E --> S[Wave start: snapshot board]
    S --> M[Match listeners: WHEN fits event, not newborn, not answered this event]
    M --> L[Lock targets at trigger time]
    L --> A[Collect actions]
    A --> O[Order by verb: helpful first, kill and remove last]
    O --> X{Target still valid}
    X -- no --> F[Fizzle, broken link in replay]
    X -- yes --> AP[Apply change]
    AP --> NE[New events: activate, death, birth, remove]
    F --> C{Any new events and waves under 200}
    NE --> C
    C -- yes --> S
    C -- no --> END[Chain ends, score and replay]
```

Why it ends: newborns cannot answer (T7), so the set of responders is fixed for the chain. Trees and event types are finite, so the set of events (type, source, affected) is finite, and each is answered at most once (T6). The 200-wave cap is only a bug guard.

## Approaches considered

| Item | Options | Picked | Why |
|---|---|---|---|
| T1 | 4 words / 6 words / all 10 | 4 plus `on remove` | each fired by an existing, visible action; rest kept for sim |
| T2 | inherit only / rework presets / second rule slot | rework presets plus new trees | chains from season 1; second slot doubles genome and hurts reading |
| T3 | block / per field / block with mix chance | block | child explainable as parent parts |
| T4 | fizzle / retarget / lock then fizzle | lock then fizzle | preview stays truthful |
| T5 | snapshot / cell order / verb order | snapshot plus verb order | no hidden position effect |
| T6 | FBG-13 / once per event / tuple / budget | once per event | board-wide reach, loop-safe, easy to explain |
| T7 | newborns sleep / wave cap / birth cap / sleep plus safety cap | sleep plus safety cap | ends by rule, not wall |
| T8 | dead / killer / both | dead now, killer later | every death has a dead tree |
| T9 | tree additive / soil-mediated / drop | tree additive | one readable formula |

## Left to the builder

- Exact "helpful" verb order within the helpful group (`add`, `boost`, `modify`, `activate`, `change`).
- Which presets to rework and any new starter trees (proposal for owner review).
- How event types map to existing sim code; how the replay draws broken links.
- Expand the vocabulary doc (doc 08 area) with the new WHEN words.

## Open, not in this doc

Sprout birth cap; soil property list; soil formula; soil depletion.
