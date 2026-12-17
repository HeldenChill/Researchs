# Forest_Bloom session — vocabulary built, explainer redesign, reach shapes — 2026-12-17

**Superseded as resume point** by [combo scoring](2026-12-17-forest-bloom-combo-scoring-session.md); this work is now on main. State when written: Branch `feat/forestbloom-reach-shapes` (from main, 8 commits ahead, not pushed, not merged). 121/121 sim tests. Owner had fast-forwarded `feat/forestbloom-economy` into `main` mid-session; design+plan commit `e96c842` for shapes landed on main (docs only). Next gates: D3 sweep `shapeMutation` on vs off (seeds 1 to 10, doc 11 setup) before any default change; D2 engine runs world sentences from data (doc 11 numbers must match); then option B (give presets real shapes) if owner wants. Owner browser check of explainer still PENDING. Playbook v3.25. Follows [economy + vocabulary note](2026-12-17-forest-bloom-economy-vocabulary-session.md).

## 1. Vocabulary grammar (built)

- Owner answered O1 (blight spread = two-reach world sentence, `then` clause, world only), O2 (lifespan cost only for births from a tree sentence, W7), O3 (pair order law L11, visible `pick 1 by oldest`). Design `.cursor/plans/design/2026-12-17-forest-bloom-vocabulary-grammar.md` approved; plan `.cursor/plans/implement/2026-12-17-forest-bloom-vocabulary-grammar.md` executed inline.
- Doc 12 `docs/explorations/forest-bloom-word-game/12-vocabulary-grammar.md` is the vocabulary authority (02, 06, 09 have a superseded banner).
- `prototypes/forestbloom-sim/src/vocab.js`: `WORDS` (23), `VALUES`, strict `validateSentence`, `ruleToSentence`/`genomeToSentences` (engine genome to sentence; engine untouched), `WORLD_SENTENCES` W1 to W13 (each with `replaces` pointing at engine code), `PLAYER_SENTENCES` P1 to P3, `LAWS` L1 to L13.
- Rulings: a DO step may carry its own `condition` (W13 snag rot); P1 store-card age gate kept as a note; P2 `pick 1 by player` (player repeats).

## 2. Explainer redesign (owner: old content cleaned, one consistent style)

File `docs/explorations/forest-bloom-word-game/ForestBloom-Word-Game-Explainer.html`, source `prototypes/forestbloom-explainer` (`page.html`, `src/vocab-page.ts` renders from `vocab.js`, `src/scenes/words.tsx` 16 word scenes, `node build.mjs`, `shot.mjs` headless check).

- Removed: Combolands origin, 17 words + 4-slot scene, breeding modes tabs (and `modes.tsx`, `sentence.tsx`), classic and single-placement sim results, old reaction table and board.
- Rewritten: hero, season (multi-placement + energy table), 11 trees as sentences, life/death, breeding, waves, one cell 275 or 0, five bots (doc 11), open questions.
- Style: chapter rail (The game / The language / Evidence); every sentence is a row of slot-coloured tiles (who ink, when violet, where/what teal, DO by verb colour); words as a dictionary grouped by slot with scene beside the definition; palette lichen `#E9EDE5`, spruce ink `#1E2A23`; Bricolage Grotesque headings, Atkinson Hyperlegible body. Range tiles always show shape (`range 1 square`), owner pick A.

## 3. Reach shapes (built)

Design `.cursor/plans/design/2026-12-17-forest-bloom-reach-shapes.md`, plan `.cursor/plans/implement/2026-12-17-forest-bloom-reach-shapes.md`.

| ID | Owner decision |
|---|---|
| RS-1 | Shapes by arm: square = all within r (old range); cross = 4 straight lines length r; diagonal = 4 diagonal lines length r |
| RS-2 | Names square, cross, diagonal; default square |
| RS-3 | A reach lists up to 3 range parts, each own r and shape |
| RS-4 | Law L13 "The parts of a reach add up; a cell counts once." No joiner word, 23 words stay |
| RS-5 | Presets stay square (doc 11 numbers unchanged) |
| RS-6 | Shape mutation behind `cfg.shapeMutation` (false) |

Built: `src/reach.js` (`SHAPES`, `reachParts`, `covers`, `reachCells`, same order as `inRange`); `selectTargets`, `auras`, `hears` use it (own cell still heard; roots aura stays range 1); board rules keep `inRange(…, 1)`; `breed.js` `MUTATION_LISTS.shape`, `mutate(g, rng, cfg)` adds `shape`/`parts` only when on (off = identical RNG, hash `ee46f86…`), reach mutation keeps shape and parts, added part = last part with shape stepped; vocab validator/translator/L13; doc 12 shape diagrams; explainer `range` scene (square, cross, diagonal, combined 12 cells) and one tile per part.

## 4. Open

D3 sweep shapeMutation; D2 world sentences from data; option B shaped presets (proposal: Willow cross, Fig diagonal, Yew range 2 cross); soil never depletes; Hawthorn monoculture; deep waves pay less than fan-out; merge `feat/forestbloom-reach-shapes`.
