# Balatro UI notes: how information shows up

Date: 2026-12-21. Purpose: borrow how Balatro presents information for the genre card demo, without copying its art or font.

## Findings

| Element | How Balatro does it | Source |
|---|---|---|
| Card tooltip | Hover a card and a small box pops up beside it, attached to the card. It holds the name, the effect text and a rarity tag. | Game observation; itch.io comment on card hover |
| Coloured keywords | Effect text colours its numbers by type: blue for chips, red for mult, and white text on a red box for "X mult". Players read colour first, then words. | Balatro text tool, Lua mod snippet, joker template guide |
| Live status line | Cards that change over a run show their current value in grey text at the bottom of the tooltip. | gameshub feature |
| Rarity tag | Coloured pill under the description: Common, Uncommon, Rare, Legendary. | Game observation |
| Font | m6x11 pixel font by Daniel Linssen (free with credit), often animated with a slight bounce. | fontsinuse, joker template guide |
| Score panel | Fixed side panel: hand name, then chips box × mult box; numbers count up while cards trigger one by one. | Blake Crosley guide, poker-scoring page |
| Juice stack | Each scoring event fires several feedbacks together: card shake, number pop, sound pitch rising, screen shake on big hits. | Blake Crosley guide |
| Run info | Long reference info such as hand list and levels sits in a separate menu, not on the table. | TechRadar review |
| Restraint | Animations are short, saved for high-impact moments; the UI stays readable. | Art direction breakdown |

## What we borrow for the genre demo

1. **Hover tooltip on every card**, attached to it: genre name, one-line meaning, typical game, coloured tag.
2. **Coloured keywords**, one colour job each: genre colour for genres, gold for game names, grey for the live line ("Mixes found: 1 of 2").
3. **Side panel** like the score panel: what was played, then "Genre × Genre = Game" in two coloured boxes.
4. **Step-by-step reveal** on play: each played card shakes in turn, its box fills, then the result pops.
5. **Separate "All genres" menu** for the full list, so the table stays clean.

## Not borrowed

Balatro's card art, joker frames and exact palette. The m6x11 font is free with credit; using it needs a local font file (owner decision).

## Sources

- https://blakecrosley.com/guides/design/balatro
- https://gmtk.substack.com/p/balatros-cursed-design-problem
- https://halabaojia.pages.dev/collection/20260212-balatro-visual-design-analysis
- https://www.gameshub.com/news/features/balatro-roguelike-deckbuilder-2637397
- https://www.techradar.com/gaming/balatro-review
- https://itch.io/post/11409708
- https://ofmonstersandken.itch.io/balatro-text-tool
- https://www.mycompiler.io/view/JU45KrUiYk0
- https://fontsinuse.com/uses/65816/balatro-computer-game
- https://scatterplot-studios.itch.io/balatro-joker-template/devlog/899957/version-5-slight-change
- https://saschb2b.github.io/game-mechanics/games/balatro/poker-scoring
