# Forest_Bloom reach shapes — design

Date: 2026-12-17. Status: draft, awaiting owner approval. Extends `2026-12-17-forest-bloom-vocabulary-grammar.md` and doc 12.

## Intent

Owner: a tree's `range` should say which cells it affects by shape (cross, diagonal, square), and one tree can combine several shapes, each with its own distance. Gives new tree roles (long lines, between-the-rows reach) without new verbs.

- Goals: shape is visible on the card; any combination of up to 3 parts; current results unchanged.
- Non-goals: shapes for `roots`, `in`, `event`; rebalancing presets; new trees.
- Anti-goals: a new word that only works with `range`; the same cell hit twice by one tree; hidden reach rules.

## Approaches

| | How | Decision |
|---|---|---|
| A | Shape is a value of `range`; one reach lists several `range r shape` parts | **picked** (23 words stay) |
| B | New word `shape S` in REACH | rejected: never works without range |
| C | One sentence per shape | rejected: splits one effect, double fires on overlap |

Joining parts (owner pick option 1): new **law L13**, no joiner word. Rejected: a visible `or` word (24 words), `or` plus `and` everywhere (25 words).

## Decided

| ID | Decision |
|---|---|
| RS-1 | Shapes, by arm (owner): **square** = every cell within r (today's range); **cross** = 4 straight lines of length r; **diagonal** = 4 diagonal lines of length r. At r = 1 cross is the 4 sides, diagonal the 4 corners. `range 0` = self cell, no shape; `range all` = whole board, no shape. |
| RS-2 | Shape names square, cross, diagonal (owner). Default shape square, so `range 1` = `range 1 square`. |
| RS-3 | A reach may list up to 3 `range` parts, each with its own r and shape (owner: several shapes, several ranges). |
| RS-4 | **L13**: the parts of a reach add up; a cell counts once (owner). Card shows the range tiles side by side, no joiner tile. Conditions keep `and` (all must pass). |
| RS-5 | Existing presets stay square; doc 11 numbers and all current tests unchanged. |
| RS-6 | Breeding copies the whole reach as one part (as now). Mutation may step a shape (square, cross, diagonal) or add/drop one part, capped at 3; **off by default** (`cfg.shapeMutation` false) and tested in a separate sweep before any default change. |

Examples:

```
range 2 cross            range 1 diagonal         range 2 cross, range 1 diagonal
. . # . .                . . . . .                . . # . .
. . # . .                . # . # .                . # # # .
# # T # #                . . T . .                # # T # #
. . # . .                . # . # .                . # # # .
. . # . .                . . . . .                . . # . .
```

## Touches

| Area | Change |
|---|---|
| Doc 12 | `range r` meaning widened (shape values), L13 added, examples |
| `src/vocab.js` | reach accepts `{ range, shape? }` or `{ parts: [{ range, shape? }] }` (1 to 3); validator; translator; LAWS gets L13 |
| Engine `inRange` / `selectTargets` (`src/rules.js`, `src/board.js`) | shape filter and union of parts, dedupe cells |
| `src/breed.js` | reach part copy; shape mutation behind `cfg.shapeMutation` |
| Explainer | `range` animation shows square, cross, diagonal, then a two-part combination; tiles render each part |
| Tests | shape cell sets at r 1 to 3, union dedupe, validator caps, presets unchanged (golden), mutation on/off |

## Left to the builder

Exact data form inside the engine genome (keep old `{ range: n }` readable); test file split; animation timing.
