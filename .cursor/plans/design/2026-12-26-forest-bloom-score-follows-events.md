# Forest_Bloom: points come home the way the news went out

Approved by the owner in chat, 2026-12-26 ("make the scoring adapt to each of event feedback anim", then "yes" to the table below).

**Goal:** one visual language with two directions. The event set chosen under Events also decides how points travel in Merging.

```mermaid
flowchart LR
  A[Events dropdown] --> B[News runs from cause to listener]
  A --> C[Points run back from listener to waker]
  D[Travel dropdown: Same as events] --> C
  D -.->|any other choice| E[One of the nine fixed ways]
```

| Events | Points come home |
|---|---|
| Spark, icon | the number rides a spark along the ground |
| Carry | the number itself runs, then jumps on the head |
| Trail | crumbs stay from the news, the number eats them |
| Root | Grow first, size 4 |
| Steps | tiles light one by one toward the collecting tree |
| Split | numbers meet midway, join, one number goes home |
| Ripple | a ring closes inward and sweeps the numbers along |
| One by one | nearest first, rising notes, closer together when many |
| As before | Grow first |

**Unchanged:** score rule, multipliers, digits, order of the steps, the other four score styles, the study page. Points stay mint.

**Approaches**

1. *Picked:* own way for each set, new entry "Same as events" in the travel dropdown of the game page, chosen at the start.
2. Switch among the nine existing ways: less code, but Carry, Steps, Split and Ripple have no match.
3. Study page first: it does not have events and score together, so nothing could be compared there.

**Known conflict, told to the owner:** Grow first was the decided way. It stays in the dropdown and is what Events: Root shows.

**Build:** times in `PLANS` (`score-tell.js`, pure, tested in `score-study-check.mjs`), drawing in `score-art.js`, wiring in `breach.js`. Seen with `feed-check.mjs`.
