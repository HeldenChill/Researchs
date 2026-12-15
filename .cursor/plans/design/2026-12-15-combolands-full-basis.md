# Combolands Pass 3: full basis cover, then reduce

Status: **draft, awaiting owner approval** (2026-12-15).
Inputs: [08 primitives](../../../docs/explorations/combolands-logical-space/08-primitives-and-interaction-depth.md) section 1 (CL-5 words), [Pass 2 simulator design](2026-12-15-combolands-sim.md), `prototypes/combolands-sim/`.

## 1. Intent

The owner wants the smallest set of primitive words that can build **all of Combolands**: every building in every guild, and everything that changes buildings (paints, perks, heirlooms, potions, councillors). This is the theory's basis search run on a whole game, not on one slice.

Two phases:

1. **Cover.** Grow the word set until every item can be written in it. Each new word is recorded with the item that forced it.
2. **Reduce.** If the set is too large, break words into parts, find parts that repeat, and choose new primitives from them so fewer words cover everything.

Why: Pass 2 showed 26 of 27 slice buildings run from CL-5 words (Slums needs "per connected group"). Paper file 08 claims paints, perks and heirlooms are *not* primitives ("they edit tags, filters, values or limits"). That claim is untested.

## 2. Scope

**Goals**

- All 132 buildings (7 main guilds, Neutral, Arcane 5, Rogues 4) as data rows.
- All 15 councillors and their votes as rows.
- Paints, perks, heirlooms, potions as rows, for every item with a found source.
- A word registry: each word, the item that forced it, and whether a program run has checked it.
- One program-run sample for each word added in this pass (owner pick C).
- Phase 2 reduce pass on the final set.

**Non-goals**

- Depth, chain share, best versus random placement (I6). Set aside by the owner until research on what "best" means.
- Sweeps over seeds.
- A playable game: shop prices, quotas, win and loss, meta progression, UI.

**Anti-goals** (failure even if the table looks full)

- A row that hides game logic in a `custom` handler without listing it as outside the words.
- A word bent to fit an item without recording the change in the registry.
- Guessing an effect when the source text is missing or unclear.

## 3. Owner decisions

| ID | Decision |
|---|---|
| CL-7 | Every run that is not refused counts toward the cap, zero-score runs included (owner pick 1, 2026-12-15) |
| CL-8 | Scope is all of Combolands, including items that change buildings (2026-12-15) |
| CL-9 | Covered means written in words and passing `validateRow`; every new word gets one program-run sample (pick C) |
| CL-10 | Approach 1: data rows in the simulator format, guild by guild |
| CL-11 | Best versus random and depth are set aside until researched |
| CL-12 | Batch 1 words approved as recommended (needs max, potions, connects, terrain alone, removed self, scored) |
| CL-13 | Covered also means the simulator runs the row (interpreter checks in `cover.js`) |
| CL-14 | Batch 2 P2-a to P2-p approved as recommended; Shoreline = Ocean tile next to land (built) |
| CL-15 | Batch 3 P3-a to P3-n approved as recommended (built) |
| CL-16 | Batch 4 P4-a to P4-d approved as recommended (built) |
| CL-17 | Batch 5 P5-a to P5-l (councillors, modifiers) approved as recommended (built); cover result in 09 section 0, reduce phase awaits owner gate |

## 4. Approaches considered

| Approach | Trade-off | Picked |
|---|---|---|
| 1. Data rows in sim format, guild by guild | Mechanical check by `validateRow`; rows run directly for samples; slower to write | **Yes** |
| 2. Prose table, rows only for samples | Fast, readable; same-judge problem returns for most items | No |
| 3. Modifiers first, then buildings | Modifiers most likely force new words; blocked on missing sources | No |

## 5. Flow

```mermaid
flowchart TD
    Src[Fetch source page, save to source folder] --> Row[Write item as data row]
    Row --> Val{validateRow passes}
    Val -- yes --> Done[Item covered]
    Val -- no --> Q{Can existing words express it}
    Q -- yes, row was wrong --> Row
    Q -- no --> New[Propose new word or parameter]
    New --> Owner[Owner approves word]
    Owner --> Reg[Add to registry and validator]
    Reg --> Sample[One program-run test for the new word]
    Sample --> Row
    Done --> Next[Next item]
```

## 6. Order of work

| Step | Items | Source |
|---|---|---|
| 0 | Save sources | deilru buildings guide (all 132), deilru council guide; search Steam guides, wiki, patch notes for paints, perks, heirlooms, potions |
| 1 | Arcane, Rogues (9) | buildings guide. First, because secret guilds are the most likely to break the words |
| 2 | Six remaining main guilds (about 96) | buildings guide, one guild per batch |
| 3 | Councillors (15) and votes | council guide |
| 4 | Paints, perks, heirlooms, potions | whatever step 0 found |
| 5 | Reduce pass | the registry |

After each batch: update the registry, post new words and their forcing items on the HTML discussion board, run tests.

## 7. Rules for the cover phase

- **Word or parameter.** A new word is needed only when the effect cannot be written as a parameter value on an existing word. A parameter is a value that tunes an existing word (range, count, tag). The three tests from 08 section 1 decide a word: removing it leaves something inexpressible, it is not composed of others, the player can see it.
- **Each new word needs owner approval** before it enters the validator. Claude proposes, with the forcing item and one alternative. Proposals come as one batch per guild (Claude's call, so work does not stall); rows that need an unapproved word wait in the batch.
- **Systems outside the sim** (shop, gold spending, packs, councillor requests, rerolls) are written as `add` to a named counter or a `signal` on a named event. Their game rules stay out of scope, but the vocabulary must still name them.
- **Modifiers** (paint, perk, heirloom, potion) are rows whose target is a piece, a row or the game. If they need a new "target is a rule" reach, that is a word, recorded as such.
- **Missing source.** An item with no readable effect text goes on a "no source" list with where it was searched. No guessing.
- **Custom handler** use counts as "outside the words" and is listed in the report, as Slums is now.

## 8. Program-run sample per new word (CL-9)

One `node --test` test per new word, using a real item row that forced it, on a small ASCII board (`test/helpers.js` `fromAscii`). It checks one concrete outcome from the source text (a score, a created piece, a changed tag). Expected values carry a reasoning line. A word whose sample fails is not covered.

## 9. Reduce phase (sketch, details after cover)

- Write each word as a tuple of parts (trigger, select, effect, limit, parameter set).
- Find parts shared by two or more words; propose a smaller set that rebuilds every row.
- Check: every row still validates after rewriting into the reduced set, and every sample test still passes.
- "Too many" is decided by the owner on the cover result; no fixed number (no sacred numbers rule).

## 10. Outputs

| Output | Place |
|---|---|
| Source copies | `docs/explorations/combolands-logical-space/source/` |
| Rows | `prototypes/combolands-sim/src/rows/<guild>.js`, `modifiers.js`, `council.js` |
| Word registry and coverage table | new doc `09-full-basis-cover.md` in the Combolands folder |
| Discussion board | Combolands HTML overview |
| Tests | `prototypes/combolands-sim/test/` |

## 11. Left to the builder

- Exact row field names for new parameters, following the existing `ROW_KEYS` style.
- Splitting large guild row files.
- Which real row forces each sample test, when several do.

## 12. Risks

- Paints, perks, heirlooms, potions may have no complete source. Then the basis is complete only for what was found; the doc must say so.
- Guide text may be wrong (02 source discrepancies). Conflicts get logged in 02, not silently resolved.
- Existing CL-5 rows may need rewriting if a new word replaces a parameter; the 88 tests guard that.
