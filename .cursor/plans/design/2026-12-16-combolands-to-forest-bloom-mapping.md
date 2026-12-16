# Combolands to Forest_Bloom Mapping: Design Plan

**Status:** SUPERSEDED by `2026-12-16-forest-bloom-word-game.md` (owner: missed the direction). Kept for the record.
**Date:** 2026-12-16
**Inputs:** Combolands docs `docs/explorations/combolands-logical-space/` (05 game layer, 09 cover, 10 reduce, 56-word registry); Forest_Bloom `G:/Unity/Project/Forest_Bloom/docs/ForestBloom-System-Spaces-And-Operators.md`, `.cursor/memory/mem-sandbox-program-handoff.md`; FB-1 (mode C sandbox encompasses mode A Terra Nil-style levels).

## 1. Why

Combolands was studied to answer one Forest_Bloom question: **how does a sandbox become a game?** The Combolands answer (05 section 4):

1. The game layer is mostly **restriction**, not new simulation (13 of 16 elements restrict, gate or soften).
2. **Scarcity** (one move per week, hand of 3, filling island) turns placement into a decision.
3. One **hard goal** (quota) drives tension; softeners remove it.
4. **Rule-editing tools** give depth but leak balance.
5. Legibility lags the layer.

This plan tests whether those findings transfer to Forest_Bloom, and what they propose for it.

## 2. The core mismatch (must be settled first)

Combolands and Forest_Bloom are not the same kind of sandbox.

| | Combolands sandbox | Forest_Bloom sandbox |
|---|---|---|
| Who acts | Player places buildings | Nobody: zero-player (L1); explicit C# rules decide |
| Rule rows | Buildings: trigger, reach, effect | Genome groups + operators (sense, economy, 4 neighbour operators, reproduction) |
| Time | Discrete week, one chain resolve | Continuous fields stepped by fixed operator order |
| Score | Explicit number | None; outcomes are occupancy, stage, surface state |

Category check (rule `no-case-study-bias-and-basis-orthogonality`): Combolands' game layer restricts **player actions**. Forest_Bloom's sandbox has an empty action space. Copying game-layer elements over without first defining a player action space would be a category mistake. So the mapping has two layers:

- **Theory layer:** does the Combolands method (sandbox core vs. game layer, L15 restrictions) describe Forest_Bloom at all? Works with zero-player.
- **Design layer:** which player verbs (mode A, FB-1) would let the Combolands findings apply?

```mermaid
flowchart LR
    subgraph Now["Current: Forest_Bloom"]
        S1[Ecology sandbox] --> O1[Observer only]
        O1 --> N1[No goal, no choice]
    end
    subgraph Target["Target after mapping"]
        S2[Same ecology sandbox, mode C] --> V[Player verb set, mode A]
        V --> R[Restrictions: scarcity and goal]
        R --> D[Placement becomes a decision]
    end
    Now --> Target
```

## 3. Approach: four mapping passes, paper only

```mermaid
flowchart TD
    M0[M0 Freeze inputs] --> M1[M1 Basis side by side]
    M1 --> M2[M2 Word probe: can 56 words describe FB operators]
    M1 --> M3[M3 Game-layer transfer table G-1 to G-16]
    M2 --> M4[M4 Candidate game layers for FB, 2 to 3 options]
    M3 --> M4
    M4 --> G[Owner gate: pick one or none]
```

### M0. Freeze inputs
Record the Forest_Bloom revision (`main` at `17245ad`) and the Combolands commit (`2d39987`). Later changes in either do not move this pass.

### M1. Basis side by side
One table: Combolands state (X-ids), action (A-ids), operators (`run`, `match`, `score`, `capCheck`) against Forest_Bloom state (cells, 4 fields, 6 internal axes, genome, phase), action (none or sandbox observer controls), operators (sense, adaptation, economy, 4 neighbour operators, reproduction). Each row is marked **same role**, **analogue with difference**, or **no counterpart**. No forced matches: an empty cell is a valid result.

### M2. Word probe (theory test)
Try to write Forest_Bloom's 4 neighbour operators and reproduction with the 56 Combolands words (select, reach, when, per, value, add, ...). For each operator record: **fits**, **fits with a new word**, or **does not fit**, with the reason (for example continuous fields against discrete counters).
Purpose: tells us whether the 56 words describe placement games only, or a wider space. A "does not fit" result counts as evidence, not as a failure. No new words are added to Combolands in this pass.

### M3. Game-layer transfer table
For each of G-1 to G-16: what it would restrict in Forest_Bloom, the verb it assumes, and its verdict: **transfers**, **transfers once a verb exists**, or **no analogue**. Carry over the Combolands evidence and its weak spots (G-5 softens tension; G-9 to G-11 leak).

### M4. Candidate game layers
Two or three options, each short: the player verb, the restrictions (from M3), the hard goal, the intended experience, what it restricts by L15, and a cheap test (detector or gate). First ideas, to be checked in M3 rather than assumed:

| Option | Verb | Scarcity | Goal | Combolands analogue |
|---|---|---|---|---|
| A. Seed planting | Place 1 founder seed per season from a hand of 3 genomes | Hand, season clock, limited cells | Restore a target soil field share by deadline | G-1, G-2, G-3, G-6 |
| B. Field shaping | Edit one cell's soil field per season (water, nutrient) | Budget per season | Keep a species band alive N seasons | G-1, G-8 |
| C. Gardener tools | A or B plus rare rule edits (mutation nudge, pigment paint) | Shop between milestones | Same as A | G-9, G-10, flagged as balance leak |

The owner may reject all three. "Stay zero-player" is also a valid outcome (then M4 records only the theory layer).

## 4. Deliverables

| File | Content |
|---|---|
| `docs/explorations/combolands-logical-space/11-forest-bloom-mapping.md` | M0 to M4 results, tables, Mermaid diagrams |
| `README.md` in the same folder | Row for doc 11 + new decision IDs (CL-25 and up) |
| `memory/2026-12-16-...` session note | Status, owner decisions |

Not touched: Forest_Bloom repo, Combolands simulator, the 56-word registry.

## 5. Owner gates

| Gate | When | Question |
|---|---|---|
| G0 | Now | Approve this plan and the two forks below |
| G1 | After M1 + M2 | Basis table and word probe make sense? |
| G2 | After M3 + M4 | Pick an option (A, B, C, none) or ask for more |

A later, separate plan (not this one) would build the chosen option: Forest_Bloom design doc, then a headless prototype.

## 6. Open forks for the owner

1. **Player in Forest_Bloom?** Recommended: map toward mode A (player verbs, FB-1) while keeping mode C as the sandbox underneath. Alternative: theory layer only (zero-player).
2. **Run M2 word probe?** Recommended: yes. It is cheap (paper) and is the first test of the word set outside its own game. Alternative: skip and go straight to M3.

## 7. Risks

- **Case-study bias:** pulling Combolands numbers (3-card hand, week length) into Forest_Bloom. Guard: M4 gives the role of each element, never its value.
- **Category mistake:** treating FB operators as player actions. Guard: the M1 action column stays empty unless a verb is proposed in M4.
- **Stale Forest_Bloom facts:** FB docs date from October; ecology acceptance is still open (BUG-0012). Guard: M0 freezes the revision; facts are cited by doc section.
