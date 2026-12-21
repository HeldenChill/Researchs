# Genre Poker: a learning game inside Game Product (design)

Date: 2026-12-21. Branch `research/game-product`. Status: draft, awaiting owner approval.

## 1. Intent

The Game Product page now holds enough research: 19 genres, 201 games, 142 genre pairs, 96 words, Compare traits, 14 sub-genres. The owner wants a game inside it that lets a player **remember and understand the content deeper without tedious questions**.

Chosen loop: **Genre Poker**, a Balatro-like card scoring game. Hands are patterns between game cards (shared genre, verb, lose rule, era, mix chain). Finding a link is the act of learning; scoring rewards knowing the links. Nobody asks the player a question.

## 2. Goals, non-goals, anti-goals

| Kind | Item |
|---|---|
| Goal | Player finds links between games by playing; game confirms and names the link |
| Goal | Player calls the hand type before playing (owner pick B): active recall framed as a bet |
| Goal | Same card feel as the research page (tilt, bob, lift, pop, shake, synth sounds) |
| Goal | One source of data for page and game |
| Non-goal (first build) | Shop, word jokers, unlock-on-score, multi-round run with deck growth, end-of-run Book |
| Non-goal | Market or sales content; new research |
| Anti-goal | Quiz in disguise: a "which genre is X?" prompt, right/wrong screens, lists of questions |
| Anti-goal | Copying Balatro art, font, frames, card names or its poker-hand names |
| Anti-goal | Data copy that drifts from the research page |

## 3. Approaches considered

| Approach | Trade-off | Picked |
|---|---|---|
| 1. New "Play" deck inside `index.html` | Reuses everything directly; page grows by about 800 lines, game and research tests mixed | No |
| **2. Separate `game.html`, data moved to shared `data.js`** | Clean game, own tests; needs a data-extraction refactor first and shared card-feel code | **Yes (owner)** |
| 3. Standalone prototype with copied data | Fastest; two data copies drift as research grows | No |

## 4. Current and target structure

Current:

```mermaid
flowchart TD
  subgraph Page[index.html single file]
    CSS[style block]
    DATA[G SOLO MIX WORDS COMPARE SUB inline]
    UI[decks hand info panel videos]
  end
  CHECK[check-index.mjs reads inline script] --> Page
  SMOKE[smoke.html iframes index.html] --> Page
```

Target:

```mermaid
flowchart TD
  subgraph Shared
    DATA[data.js: G SOLO MIX WORDS COMPARE SUB ICON WICON]
    FEEL[feel.js and feel.css: tilt bob pop shake sfx pixel icons]
  end
  subgraph Research[index.html]
    UI[decks info panel videos]
  end
  subgraph Game[game.html]
    ENGINE[poker.js: deck draw hand detect score blind]
    GUI[hand table call bar score panel]
  end
  DATA --> UI
  DATA --> ENGINE
  FEEL --> UI
  FEEL --> GUI
  ENGINE --> GUI
  HOME[home screen Play deck card] -->|link| Game
  CHECK[check-index.mjs: index plus data.js plus game] --> Research
  CHECK --> Game
  SMOKE[smoke.html research tests] --> Research
  GSMOKE[game-smoke.html engine and UI tests] --> Game
```

Constraint: plain `<script src>` files (no ES modules, no fetch) so both pages still work from `file://` and from `serve.cmd` on port 8771.

## 5. Core loop (first build: layers 1 to 3)

```mermaid
flowchart LR
  D[Draw to 8] --> S[Select up to 5]
  S --> C[Call a hand type]
  C --> P[Play]
  P --> R[Reveal: real best pattern named]
  R --> SC[Score]
  SC -->|plays left| D
  S --> X[Discard selected]
  X --> D
  SC -->|target reached| W[Round won: next blind]
  SC -->|no plays left, below target| L[Run over]
```

### 5.1 Cards

- Deck = every game card with info: 19 typical games plus mixes with info. A typical game has 1 genre, a mix has 2.
- Card face reuses the research page face (genre colours, pixel icon, name, year). Hover shows tooltip: genres, words, one-line description `t`.
- Chips per card: base 10, plus 5 per word attached to the game (owner may tune; builder's call on exact numbers, see section 8).

### 5.2 Hand types

Patterns are computed from data only. `verb` and `lose` of a game come from `COMPARE` of each of its genres (a mix has both genres' traits).

| Hand | Rule over selected cards | Mult | Learning |
|---|---|---|---|
| Pair | 2 cards share a genre | x2 | genre membership |
| Era | 3 cards within 5 years | x2 | history |
| Same Verb | 3 cards share a verb family | x3 | different genres share a deeper action |
| Same Doom | 3 cards share a doom family | x3 | how games make you lose |
| Family | 3+ cards share one genre | x4 | genre clusters |
| Bridge | 3+ mixes chain A+B, B+C, C+D | x5 | how genres connect |
| Typical Flush | a genre's typical game plus 2 mixes containing that genre | x6 | typical vs mix |

- Why families (owner pick A, 2026-12-21): each of the 19 genres has a unique `COMPARE` verb and almost unique lose rule, so raw "same verb" equals "same genre" and "same lose" almost never fires. New data `FAMILY` in `data.js` groups them. A mix carries both genres' families.

| Genre key | Verb family | Doom family |
|---|---|---|
| action, shoot, fight, moba | Combat | Death (action, shoot), Defeat (fight, moba) |
| sim, surv, builder | Build | Soft (sim), Collapse (surv, builder) |
| strat, puzzle, imsim | Mind | Defeat (strat), Collapse (puzzle), Death (imsim) |
| adv, vn, rpg | Story | Soft (adv, vn), Death (rpg) |
| platform, rhythm, horror, rogue | Body | Death (platform, horror, rogue), Collapse (rhythm) |
| party, sport | Social | Defeat |

Doom family counts: Death 7, Defeat 5, Collapse 4, Soft 3. Verb groups as proposed and accepted; the doom placement of rhythm (Collapse) and rpg (Death) is Claude's call.

- Only the cards that form the pattern score chips (like poker); others are dead weight. The reveal highlights scoring cards.
- If several patterns fit, the best (highest mult) counts as the real pattern.
- Names are our own, not Balatro's.

### 5.3 The call (owner pick B)

- Before Play, the player picks one hand type from a call bar (7 chips plus "No call").
- Call matches the real best pattern: score x2, "Called it!" pop.
- Call wrong: score = plain chips sum (no mult), the real pattern is named and its link shown ("Bridge: Action, Roguelike, Strategy"). No red X screen, no lost life.
- "No call": scores normally with the real mult, no bonus. Lets new players learn by watching.
- Called a pattern that exists but is not the best: counts as right for the called type (score that pattern x2). Builder must show which was scored.

### 5.4 Round and blinds

- A round: target score, 4 plays, 3 discards. Reach target: round won, next round. Out of plays below target: run over, show summary of patterns found.
- First build: 3 rounds per run, rising targets. Round 3 is a blind with one rule change, drawn from:
  - one genre's cards score 0
  - only games before 2010 score
  - Era hands disabled
- Summary screen: patterns found this run, calls right/total, links discovered (genre pairs seen in Bridge or Pair).

### 5.5 Reveal (where learning lands)

After Play: scoring cards lift, the shared trait text floats between them (for Same Verb: "Plan"; for Bridge: chain of genre names with colours). Clicking a played card opens the same info panel as the research page (loop, studio, videos) — optional, never forced.

## 6. Shared code extraction (refactor before the game)

| Move | From | To |
|---|---|---|
| `WORDS SRC_C WGROUPS SRC_GENRE G SOLO MIX COMPARE SUB GENRE_MORE GENRE_TABS` | `index.html` inline | `data.js` |
| `PAL ICON WICON pix` | `index.html` | `data.js` (icons are data) |
| new `FAMILY` (verb and doom family per genre, section 5.2) | none | `data.js` |
| card feel CSS (tilt, bob, pop, shake keyframes, card face) | `index.html` style | `feel.css` |
| `tone sfx jolt shakeApp floatText faceHTML` | `index.html` | `feel.js` |

- Behaviour of `index.html` must not change: smoke stays 63/63 before and after.
- `check-index.mjs` must parse `data.js`, `feel.js` and the game scripts too (it currently only reads the inline `<script>` block).
- `index.html` home gets one new deck card "Play" that links to `game.html`.

## 7. Tests

- Engine tests (pure functions, no DOM): hand detection per type with real game keys, best-pattern choice, call scoring (right, wrong, no call, lesser-but-present), blind rules, chips sum. Expected values written from data with reasoning.
- `game-smoke.html`: iframe `game.html`, deal 8, select, call, play, score updates, discard, round win, run over.
- Research smoke 63/63 unchanged.

## 8. Left to the builder (marked as Claude's calls, owner can override)

- Exact chips per card and round targets: start chips 10 + 5 per word, targets 150 / 300 / 500; tune after first play.
- Deck sampling: shuffle all; no weighting.
- Call bar layout: row of chips above the hand.
- Era window 5 years; Bridge needs 3+ mixes; Pair counts typical games too.
- Sound and animation timing reuse research page values.

## 9. Later builds (not now)

Shop with game cards and word jokers, unlock-on-first-score, 8-round run, end-of-run Book against all 142 pairs, Alchemy discovery layer.
