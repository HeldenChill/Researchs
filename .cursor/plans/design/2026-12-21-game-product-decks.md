# Game Product main page: decks

Branch `research/game-product`. Date: 2026-12-21. Owner picked option C.

## Intent

`docs/game-product/index.html` becomes the home of all game product research, not only genres. Each research topic is a deck of cards; picking a deck deals its cards into the hand. New research = new deck or new cards in a deck.

## Approaches considered

| | Approach | Trade-off |
|---|---|---|
| A | Tabs in side panel | Simple, but loses the card feel |
| B | One hand, mixed card types, filter | Crowded hand as research grows |
| **C (picked)** | Home screen of decks; pick deck, cards deal into hand | Keeps card feel; scales by adding decks |

## Flow

```mermaid
flowchart TD
    H[Home: deck piles] -->|pick deck| D[Deal animation into hand]
    D --> P[Play cards by that deck's rule]
    P --> R[Result card plus info panel]
    R -->|Back to decks| H
```

## Decks at start

| Deck | Cards | Play rule |
|---|---|---|
| Genres | Action, Roguelike, Simulation, Strategy | 1 card: typical game. 2 cards: mix game if known (current behaviour) |
| Games | Researched games, now Hades | 1 card: opens game info panel and videos |
| Core words | One card per word (18) | 1 card: meaning, example, where learned |

## Home screen

- Each deck drawn as a fanned pile with its colour, name, card count and progress line (for example "Mixes found 1 of 2", "Words 18").
- Hover: pile lifts, top card tilts (same feel as hand cards). Click: pile flies to hand area, cards deal one by one (100 ms stagger, ease-out), deal sound per card.
- Side panel on home shows overall progress; inside a deck it shows that deck's name, slots and buttons, plus "Back to decks".

## Data shape

One `DECKS` object; each deck has `id`, `name`, `colour`, `cards`, `maxPick`, and a `play(selected)` function returning what to show. Engine code (hand, tilt, tooltip, sound, shake, info panel, videos, word hover) stays shared.

## Non-goals

- No new research content in this change; only re-housing what exists.
- No single JSON word source yet (separate proposal).

## Left to builder

Pile art, exact deal timing, home layout on small screens.
