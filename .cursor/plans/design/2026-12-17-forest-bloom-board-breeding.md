# Forest_Bloom: breeding as a board rule (FBG-14, draft)

Status: draft, awaiting owner approval. Branch `explore/forest-bloom-word-game`.

## Why
Today only Linden can start a birth (`change: create child`), and its partner must be `flowering` (Linden or Rowan). Seven of nine genomes never enter the gene pool. Owner wants any two trees able to breed, without births flooding a crowded board.

## Current vs target

```mermaid
flowchart LR
  subgraph Current
    L[Linden rule fires every 2] --> F{partner flowering in range 2}
    F -- yes --> B1[breed]
    F -- no --> N1[no child]
  end
  subgraph Target
    S[season end] --> P[pairs of adjacent trees]
    P --> A{both age over own breedAge}
    A -- yes --> C{both cooldown ready}
    C -- yes --> E{empty cell next to a parent}
    E -- yes --> B2[breed, both parents start cooldown]
  end
```

## Rule (owner decided)
- Breeding is a board rule; any tree can breed.
- Two trees breed only if adjacent and both have `age > breedAge` (their own value).
- Rate limit: per-tree cooldown after breeding.

## Approaches considered for the rate limit
| Approach | Trade-off | Pick |
|---|---|---|
| Per-tree cooldown | local, word-tunable; rate still grows linearly with tree count | owner picked |
| Board cap 1 per season | fixed rate, less per-tree identity | rejected |
| Soil cost | ties to economy, hard to tune | rejected |

## New genome words (my proposals, owner may correct)
- `breedAge: N`, default about half of lifespan: Birch 2, Willow 3, Aspen/Linden/Alder 4, Rowan/Fig 5, Oak/Yew 6.
- `breedCooldown: N`, default 3 seasons for all presets.
- Both inherited from a random parent; mutate one step in lists `breedAge [1,2,3,4,5,6]`, `breedCooldown [2,3,4,5]`.

## Builder calls (mine)
- Adjacent = range 1 (same as `reach: range 1`).
- Each tree breeds at most once per season. Pairs resolve oldest pair first (sum of ages), ties by tree order.
- Child placement unchanged: goes through `breedMode` (hand, graft, sprout, grove, bank); sprout/grove need an empty cell next to a parent, else seed lost.
- Linden `create child` = forced breed (owner decided): breeds with a partner even when the partner is not ready (age not over breedAge, or cooldown running). Price: both trees lose 1 lifespan. Flowering filter dropped.
  - My calls: rule keeps `every 2`, reach becomes range 1 (adjacent, same as board rule), pick 1 (oldest partner). Linden itself ignores its own breedAge/cooldown too. Forced breed does not count toward the once-per-season board limit, but both trees still start cooldown. Lifespan loss can kill a tree if age reaches the new lifespan (normal age snag).
- Evaluate at season end, after aging and deaths.

## Non-goals
- No change to the five verbs, scoring, or vitality.
- No new breed modes.

## Effects to expect
- Golden hand-play fixture and FBG-13 sweep assume Linden-only births; they will need deliberate regeneration (design change, not a bug).
- Doc 08 breeding experiment should be rerun under the new rule.
