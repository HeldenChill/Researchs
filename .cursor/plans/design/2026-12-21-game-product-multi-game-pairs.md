# Game Product: many games per genre pair (approved 2026-12-21)

## Intent
Owner adds Rain World and Combolands to research. Combolands fits Roguelike + Strategy, already held by Into the Breach. Many future games share genres, so the page must hold several games per pair.

## Approaches
- A: put Combolands in a free pair (Roguelike + Simulation). No code change, but wrong fit. Rejected by owner.
- B (picked): key `MIX` by game, genre pair becomes a field `p`. Any pair holds any number of games.

## Design
- `MIX` keyed by game id: `{n, p:[genreA, genreB], y, t, info}`; `p` in G order.
- `mixesOf(a,b)` returns all games for a pair.
- Play 2 genres: 1 game = same as today; 2+ games = table shows small mix cards side by side, first auto-opens info, click switches info.
- "Mixes found" counts games. Genre tip line counts games with that genre.
- Games deck keyed by game id.
- New: Rain World (platform + surv), Combolands (rogue + strat, facts from `docs/explorations/combolands-logical-space`). Info, oEmbed-checked videos, new source-tagged words in `core-words.md`.
- Gates: smoke counts 14 mixes + test pair with 2 cards and switching; `check-index.mjs` checks every `p` names real genres in G order.

## Non-goals
Sub-genres. Commit without owner OK.

## Left to builder
Card size and layout on the table for multi-game pairs; exact words added.
