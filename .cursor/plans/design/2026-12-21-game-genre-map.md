# Game product research: genre map (approach A)

Branch: `research/game-product`. Date: 2026-12-21.

## Intent

Owner wants to understand games well enough. Gap named by owner: does not know the basic genres or the typical game of each. Research sits beside the Logical Space work, not inside it.

## Goals

- Map of about 12 core genres, each with 1–2 typical games.
- One card per genre the owner can read in a few minutes.
- Show how genres mix into hybrids.
- Owner then picks 2–3 genres to study deeper by watching or playing 20–30 minutes of the typical games.

## Non-goals

- No market data, sales or monetization (owner goal is understanding, not selling).
- No Logical Space decomposition of genres (keep tracks separate; no case-study bias).
- No full genre history.

## Anti-goals

- Jargon-heavy cards the owner cannot follow.
- Long lists of games instead of one clear typical example.

## Approaches

| | Approach | Trade-off |
|---|---|---|
| **A (picked)** | Map first, then deep dive with short play sessions | Fast, full picture; risk: paper knowledge, offset by step 4 |
| B | Play 6–8 landmark games first, derive genres | Felt, but slow and may leave gaps |
| C | Genre history from Pong onward | Explains why genres exist; long, older examples |

Owner picked A because it targets the exact gap.

## Flow

```mermaid
flowchart TD
    S1[Step 1: genre list about 12] --> S2[Step 2: one card per genre]
    S2 --> S3[Step 3: hybrid mix diagram]
    S3 --> S4[Step 4: owner picks 2 to 3 genres]
    S4 --> S5[Watch or play typical games 20 to 30 min]
    S5 --> S6[Notes back into cards]
```

## Card template

- Genre name, one-line definition in plain words.
- Typical games: 1–2, with year and platform.
- Core loop: what the player does again and again.
- Feeling: the emotion the genre is built to give.
- Why players love it.
- Common sub-genres.
- Watch link suggestion: what to search to see 5 minutes of play.

## Starting genre list (builder may adjust, say why)

Action, platformer, shooter, fighting, RPG, strategy (real-time and turn-based), simulation and management, puzzle, adventure and narrative, survival and crafting, roguelike, sports and racing.

## Files

```
docs/game-product/README.md
docs/game-product/genre-map/README.md
docs/game-product/genre-map/cards/<genre>.md
docs/game-product/genre-map/Genre-Map.html
```

Language: English for files, simple words; owner reads Vietnamese or English.

## Left to builder

- Exact choice of typical games (prefer well-known, still playable).
- HTML look, following the owner's explainer preferences (clear colours per genre, bright outlines).
